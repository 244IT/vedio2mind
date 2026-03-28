import fs from 'fs-extra';
import path from 'path';
import { AudioDownloader } from './downloader';
import { Transcriber } from './transcriber';
import { Summarizer } from './summarizer';
import { MindmapGenerator } from './mindmap';
import { logger } from '../utils/logger';
import { PerformanceMonitor, timeMonitor } from '../utils/monitor';
import { BrowserManager } from '../utils/browser';
import { ProcessingResult, ProgressCallback } from '../types';

export class Bili2MindPipeline {
  private downloader: AudioDownloader;
  private transcriber: Transcriber;
  private summarizer: Summarizer;
  private mindmapGen: MindmapGenerator;
  private progressCallback?: ProgressCallback;

  constructor(progressCallback?: ProgressCallback) {
    this.downloader = new AudioDownloader();
    this.transcriber = new Transcriber();
    this.summarizer = new Summarizer();
    this.mindmapGen = new MindmapGenerator();
    this.progressCallback = progressCallback;
  }

  private async emitProgress(step: string, status: string, progress: number = 0, message: string = ''): Promise<void> {
    if (this.progressCallback) {
      await this.progressCallback({
        step,
        status,
        progress,
        message,
        timestamp: new Date().toISOString(),
      });
    }
  }

  private async getTargetFile(directory: string, prefix: string, extension: string, currentTs: string): Promise<{ path: string; exists: boolean }> {
    const files = await fs.readdir(directory);
    const candidates = files.filter(f => f.startsWith(prefix) && f.endsWith(extension));
    
    const newFilename = `${prefix}_${currentTs}${extension}`;
    const newPath = path.join(directory, newFilename);

    if (candidates.length > 0) {
      const candidatesWithStats = await Promise.all(
        candidates.map(async f => {
          const p = path.join(directory, f);
          const s = await fs.stat(p);
          return { name: f, path: p, mtime: s.mtime };
        })
      );
      candidatesWithStats.sort((a, b) => b.mtime.getTime() - a.mtime.getTime());
      
      const existingFile = candidatesWithStats[0];

      if (existingFile.name === newFilename) {
        return { path: existingFile.path, exists: true };
      }

      try {
        await fs.rename(existingFile.path, newPath);
        logger.info(`Updated timestamp: ${existingFile.name} -> ${newFilename}`);
        return { path: newPath, exists: true };
      } catch (error) {
        logger.warn(`Failed to rename ${existingFile.name}: ${error}`);
        return { path: existingFile.path, exists: true };
      }
    }

    return { path: newPath, exists: false };
  }

  @timeMonitor('Pipeline Run')
  public async run(videoUrl: string): Promise<Partial<ProcessingResult> & { status?: string; error?: string; finalPath?: string }> {
    PerformanceMonitor.startMonitoring();
    
    const result: any = {};
    const currentTs = new Date().toISOString().replace(/[-:T.]/g, '').slice(0, 14);

    logger.info('-'.repeat(50));
    logger.info(`Step 1: Downloading audio from ${videoUrl}...`);

    try {
      await this.emitProgress('download', 'processing', 0, '开始下载视频音频...');

      const downloadResult = await this.downloader.download(videoUrl);
      result.download = downloadResult;
      logger.info('Download result:');
      logger.info(`音频下载完成！\n标题：${downloadResult.title}\n保存路径：${downloadResult.audioPath}`);

      await this.emitProgress('download', 'completed', 100, `下载完成: ${downloadResult.title}`);

      const outputDir = downloadResult.outputDir;
      result.outputDir = outputDir;

      const audioCheck = await this.getTargetFile(outputDir, '01_audio', '.mp3', currentTs);
      const audioPath = audioCheck.path;
      
      const transcriptCheck = await this.getTargetFile(outputDir, '02_transcript', '.md', currentTs);
      const summaryCheck = await this.getTargetFile(outputDir, '03_summary', '.md', currentTs);
      const mindmapCheck = await this.getTargetFile(outputDir, '04_mindmap', '.png', currentTs);

      result.files = {
        audio: audioPath,
        transcript: transcriptCheck.path,
        summary: summaryCheck.path,
        mindmap: mindmapCheck.path,
      };

      if (mindmapCheck.exists) {
        logger.info('-'.repeat(50));
        logger.info('Mindmap result already exists (renamed with new timestamp):');
        logger.info(`思维导图图片已存在：${mindmapCheck.path}`);
        result.status = 'skipped_all';
        result.finalPath = mindmapCheck.path;

        await this.emitProgress('download', 'completed', 100, '文件已存在');
        await this.emitProgress('transcribe', 'completed', 100, '跳过转写');
        await this.emitProgress('summarize', 'completed', 100, '跳过总结');
        await this.emitProgress('mindmap', 'completed', 100, '跳过生成');

        return result;
      }

      logger.info('-'.repeat(50));
      let transcriptContent = '';

      if (transcriptCheck.exists) {
        await this.emitProgress('transcribe', 'processing', 50, '发现已有转写结果...');
        logger.info(`Step 2: Transcript already exists at ${transcriptCheck.path}. Skipping transcription...`);
        try {
          const rawContent = await fs.readFile(transcriptCheck.path, 'utf-8');
          const lines = rawContent.split('\n');
          if (lines.length > 0 && lines[0].startsWith('# Transcript:')) {
            transcriptContent = lines.slice(2).join('\n');
          } else {
            transcriptContent = rawContent;
          }
          logger.info(`Loaded transcript length: ${transcriptContent.length} chars`);
        } catch (error) {
          logger.error(`Error reading existing transcript: ${error}. Will re-transcribe.`);
        }
        await this.emitProgress('transcribe', 'completed', 100, '加载已有转写结果');
      }

      if (!transcriptContent) {
        await this.emitProgress('transcribe', 'processing', 0, '开始转写音频...');
        logger.info('Step 2: Transcribing audio...');

        transcriptContent = await this.transcriber.transcribe(audioPath);
        logger.info(`Extracted transcript length: ${transcriptContent.length} chars`);

        await this.emitProgress('transcribe', 'processing', 80, '保存转写结果...');

        await fs.writeFile(transcriptCheck.path, `# Transcript: ${downloadResult.title}\n\n${transcriptContent}`, 'utf-8');
        logger.info(`Transcript saved to: ${transcriptCheck.path}`);

        await this.emitProgress('transcribe', 'completed', 100, '转写完成');
      }

      logger.info('-'.repeat(50));
      logger.info('Step 3: Generating mindmap...');

      let summaryContent = '';
      let targetMdPath = summaryCheck.path;

      if (summaryCheck.exists) {
        await this.emitProgress('summarize', 'processing', 50, '发现已有总结结果...');
        logger.info(`Step 3.2: Summary already exists at ${summaryCheck.path}. Skipping summarization...`);
        targetMdPath = summaryCheck.path;
        summaryContent = 'loaded_from_file';
        await this.emitProgress('summarize', 'completed', 100, '加载已有总结结果');
      }

      if (!summaryContent) {
        await this.emitProgress('summarize', 'processing', 0, '开始 AI 总结分析...');
        logger.info('-'.repeat(30));
        logger.info('Step 3.2: Summarizing with LLM...');

        try {
          summaryContent = await this.summarizer.summarize(transcriptContent);

          await this.emitProgress('summarize', 'processing', 80, '保存总结结果...');

          await fs.writeFile(summaryCheck.path, summaryContent, 'utf-8');
          logger.info(`Summary mindmap saved to: ${summaryCheck.path}`);
          targetMdPath = summaryCheck.path;

          await this.emitProgress('summarize', 'completed', 100, '总结完成');
        } catch (error) {
          logger.error(`Summarization failed: ${error}. Falling back to raw transcript.`);
          targetMdPath = transcriptCheck.path;
          await this.emitProgress('summarize', 'error', 0, `总结失败: ${error}`);
        }
      }

      await this.emitProgress('mindmap', 'processing', 0, '开始生成思维导图...');
      await this.mindmapGen.generateFromFile(targetMdPath, mindmapCheck.path);

      await this.emitProgress('mindmap', 'completed', 100, '思维导图生成完成');

      logger.info('Mindmap result:');
      logger.info(`思维导图图片已生成：${mindmapCheck.path}`);

      result.status = 'success';
      result.finalPath = mindmapCheck.path;
      return result;

    } catch (error) {
      logger.error(`Pipeline failed: ${error}`);
      result.status = 'error';
      result.error = String(error);

      await this.emitProgress('error', 'error', 0, `处理失败: ${error}`);

      return result;
    } finally {
      PerformanceMonitor.stopMonitoring();
      const report = PerformanceMonitor.generateReport();
      logger.info('\n' + report);
      await BrowserManager.getInstance().close();
    }
  }
}
