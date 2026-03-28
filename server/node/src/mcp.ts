import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ErrorCode,
  McpError,
} from '@modelcontextprotocol/sdk/types.js';
import { AudioDownloader } from './services/downloader';
import { Transcriber } from './services/transcriber';
import { Summarizer } from './services/summarizer';
import { MindmapGenerator } from './services/mindmap';
import { Bili2MindPipeline } from './services/pipeline';
import { logger } from './utils/logger';
import { OUTPUT_DIR } from './utils/constants';
import fs from 'fs-extra';
import path from 'path';

const server = new Server(
  {
    name: 'bili-to-mindmap',
    version: '0.1.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

const downloader = new AudioDownloader();
const transcriber = new Transcriber();
const summarizer = new Summarizer();
const mindmapGenerator = new MindmapGenerator();
const pipeline = new Bili2MindPipeline();

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'process_bilibili_video',
        description: '【推荐】全自动处理B站视频：下载->转写->总结->导图。支持断点续传，智能跳过已完成步骤。',
        inputSchema: {
          type: 'object',
          properties: {
            url: { type: 'string', description: 'B站视频链接' },
          },
          required: ['url'],
        },
      },
      {
        name: 'download_audio',
        description: '从B站视频链接下载音频（MP3格式）。优化了下载参数，支持自动重试。',
        inputSchema: {
          type: 'object',
          properties: {
            url: { type: 'string', description: 'B站视频链接' },
          },
          required: ['url'],
        },
      },
      {
        name: 'transcribe_audio',
        description: '将音频文件转写为结构化Markdown文本（带时间戳）。',
        inputSchema: {
          type: 'object',
          properties: {
            audio_path: { type: 'string', description: '音频文件路径' },
            model_size: {
              type: 'string',
              description: 'Whisper模型大小 (tiny/base/small/medium/large)',
              default: 'base',
            },
          },
          required: ['audio_path'],
        },
      },
      {
        name: 'summarize_content',
        description: '使用 LLM (DeepSeek/Ollama) 总结文本内容并生成思维导图结构。',
        inputSchema: {
          type: 'object',
          properties: {
            text: { type: 'string', description: '需要总结的文本内容' },
          },
          required: ['text'],
        },
      },
      {
        name: 'generate_mindmap',
        description: '将Markdown文本转换为思维导图图片（PNG格式）。支持自动识别层级结构。',
        inputSchema: {
          type: 'object',
          properties: {
            text: { type: 'string', description: 'Markdown格式的文本内容' },
            output_path: { type: 'string', description: '输出图片路径（可选）' },
          },
          required: ['text'],
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'process_bilibili_video':
        return await handleProcessVideo(args as any);
      case 'download_audio':
        return await handleDownloadAudio(args as any);
      case 'transcribe_audio':
        return await handleTranscribeAudio(args as any);
      case 'summarize_content':
        return await handleSummarizeContent(args as any);
      case 'generate_mindmap':
        return await handleGenerateMindmap(args as any);
      default:
        throw new McpError(ErrorCode.MethodNotFound, `Unknown tool: ${name}`);
    }
  } catch (error: any) {
    logger.error(`Error handling tool ${name}: ${error.message}`);
    return {
      content: [
        {
          type: 'text',
          text: `Error: ${error.message}`,
        },
      ],
    };
  }
});

async function handleProcessVideo(args: { url: string }) {
  const { url } = args;
  if (!url) {
    throw new McpError(ErrorCode.InvalidParams, 'Missing url');
  }

  const result = await pipeline.run(url);

  if (result.status === 'success' || result.status === 'skipped_all') {
    return {
      content: [
        {
          type: 'text',
          text: `处理成功！\n最终导图：${result.finalPath}\n\n中间文件：\n- 音频：${result.files?.audio}\n- 转写：${result.files?.transcript}\n- 总结：${result.files?.summary}`,
        },
      ],
    };
  } else {
    return {
      content: [
        {
          type: 'text',
          text: `处理失败：${result.error}`,
        },
      ],
    };
  }
}

async function handleDownloadAudio(args: { url: string }) {
  const { url } = args;
  if (!url) {
    throw new McpError(ErrorCode.InvalidParams, 'Missing url');
  }

  const result = await downloader.download(url);

  return {
    content: [
      {
        type: 'text',
        text: `音频下载完成！\n标题：${result.title}\n保存路径：${result.audioPath}`,
      },
    ],
  };
}

async function handleTranscribeAudio(args: { audio_path: string }) {
  const { audio_path } = args;
  if (!audio_path) {
    throw new McpError(ErrorCode.InvalidParams, 'Missing audio_path');
  }

  const audioDir = path.dirname(audio_path);
  const transcriptPath = path.join(audioDir, 'transcript.txt');

  const fullText = await transcriber.transcribe(audio_path);

  await fs.writeFile(transcriptPath, fullText, 'utf-8');

  return {
    content: [
      {
        type: 'text',
        text: `转写完成（已转换为简体中文，去除标点，换行分隔）：\n${fullText.slice(0, 500)}...\n\n完整文件路径：${transcriptPath}`,
      },
    ],
  };
}

async function handleSummarizeContent(args: { text: string }) {
  const { text } = args;
  if (!text) {
    throw new McpError(ErrorCode.InvalidParams, 'Missing text');
  }

  const summary = await summarizer.summarize(text);

  return {
    content: [
      {
        type: 'text',
        text: `总结完成：\n\n${summary}`,
      },
    ],
  };
}

async function handleGenerateMindmap(args: { text: string; output_path?: string }) {
  const { text, output_path } = args;
  if (!text) {
    throw new McpError(ErrorCode.InvalidParams, 'Missing text content');
  }

  let outputPath = output_path;
  if (!outputPath) {
    const timestamp = new Date().toISOString().replace(/[-:T.]/g, '').slice(0, 14);
    const outputDir = path.join(OUTPUT_DIR, `mindmap-${timestamp}`);
    await fs.ensureDir(outputDir);
    outputPath = path.join(outputDir, 'mindmap.png');
  } else {
    await fs.ensureDir(path.dirname(outputPath));
  }

  await mindmapGenerator.generate(text, outputPath);

  return {
    content: [
      {
        type: 'text',
        text: `思维导图图片已生成：${outputPath}`,
      },
    ],
  };
}

export async function runMcpServer() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  logger.info('Bili2Mind MCP Server running on stdio');
}
