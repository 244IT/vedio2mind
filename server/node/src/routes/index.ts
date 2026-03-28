import express, { Request, Response } from 'express';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { Bili2MindPipeline } from '../services/pipeline';
import { OUTPUT_DIR } from '../utils/constants';
import { logger } from '../utils/logger';
import { ProgressData, SSEEvent } from '../types';

const router = express.Router();

const convertPathToUrl = (filePath: string): string => {
  try {
    const relativePath = path.relative(OUTPUT_DIR, filePath);
    if (relativePath.startsWith('..') || path.isAbsolute(relativePath)) {
      return filePath;
    }
    return `/files/${relativePath.replace(/\\/g, '/')}`;
  } catch (e) {
    return filePath;
  }
};

router.post('/process-video', async (req: Request, res: Response) => {
  const { url } = req.body;

  if (!url) {
    res.status(400).json({ detail: 'URL is required' });
    return;
  }

  logger.info(`收到处理请求啦: ${url} ✨`);

  const pipeline = new Bili2MindPipeline();

  try {
    const result = await pipeline.run(url);

    if (result.status === 'error') {
      res.status(500).json({ detail: result.error || '未知错误' });
      return;
    }

    const responseData: any = {
      status: result.status || 'success',
      message: '处理完成啦！🎉',
      data: {
        files: {},
      },
    };

    if (result.files) {
      for (const [key, filePath] of Object.entries(result.files)) {
        responseData.data.files[key] = convertPathToUrl(filePath as string);
      }
    }

    if (result.finalPath) {
      responseData.data.finalPath = convertPathToUrl(result.finalPath);
    }

    res.json(responseData);
  } catch (error) {
    logger.error(`哎呀，出错了: ${error} 😭`);
    res.status(500).json({ detail: String(error) });
  }
});

router.post('/process-video-stream', async (req: Request, res: Response) => {
  const { url } = req.body;

  if (!url) {
    res.status(400).json({ detail: 'URL is required' });
    return;
  }

  const taskId = uuidv4();
  logger.info(`收到流式处理请求: ${url}, task_id: ${taskId} ✨`);

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');

  const sendEvent = (event: SSEEvent) => {
    res.write(`data: ${JSON.stringify(event)}\n\n`);
  };

  const sendHeartbeat = () => {
    res.write(': heartbeat\n\n');
  };

  sendEvent({ type: 'connected', taskId });

  const progressQueue: ProgressData[] = [];
  let pipelineDone = false;

  const progressCallback = async (data: ProgressData) => {
    data.taskId = taskId;
    progressQueue.push(data);
  };

  const pipeline = new Bili2MindPipeline(progressCallback);

  const pipelinePromise = pipeline.run(url);

  const heartbeatInterval = setInterval(() => {
    if (!pipelineDone) {
      sendHeartbeat();
    }
  }, 500);

  const checkQueue = async () => {
    while (!pipelineDone || progressQueue.length > 0) {
      if (progressQueue.length > 0) {
        const data = progressQueue.shift()!;
        sendEvent({
          type: 'progress',
          taskId: data.taskId,
          step: data.step,
          status: data.status,
          progress: data.progress,
          message: data.message,
          timestamp: data.timestamp,
        });
      }
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
  };

  try {
    await Promise.all([pipelinePromise, checkQueue()]);
    const result = await pipelinePromise;

    const finalEvent: SSEEvent = {
      type: 'completed',
      taskId,
      status: result.status || 'success',
      message: '处理完成啦！🎉',
      data: {
        files: {},
      },
    };

    if (result.files) {
      for (const [key, filePath] of Object.entries(result.files)) {
        finalEvent.data!.files![key] = convertPathToUrl(filePath as string);
      }
    }

    if (result.finalPath) {
      finalEvent.data!.finalPath = convertPathToUrl(result.finalPath);
    }

    if (result.status === 'error') {
      finalEvent.type = 'error';
      finalEvent.error = result.error || '未知错误';
    }

    sendEvent(finalEvent);
  } catch (error: any) {
    logger.error(`流式处理出错: ${error} 😭`);
    sendEvent({
      type: 'error',
      taskId,
      error: error.message || String(error),
    });
  } finally {
    clearInterval(heartbeatInterval);
    pipelineDone = true;
    res.end();
  }
});

router.get('/progress/:taskId', async (req: Request, res: Response) => {
  const { taskId } = req.params;

  res.status(404).json({
    detail: 'Task progress polling is not supported. Use SSE stream instead.',
  });
});

router.post('/process-image', async (req: Request, res: Response) => {
  const { url } = req.body;

  if (!url) {
    res.status(400).json({ detail: 'URL is required' });
    return;
  }

  logger.info(`收到图片处理请求啦: ${url} ✨`);

  await new Promise((resolve) => setTimeout(resolve, 1000));

  res.json({
    status: 'success',
    message: '图片处理完成啦！🎉',
    data: {
      imageInfo: {
        url,
        width: 1920,
        height: 1080,
        format: 'JPEG',
      },
      analysis: '这是一张非常棒的图片！(这是后端返回的模拟数据)',
      tags: ['AI', 'Image', 'Test', 'Bili2Mind'],
    },
  });
});

export const apiRouter = router;
