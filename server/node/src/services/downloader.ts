import path from 'path';
import fs from 'fs-extra';
import YtDlpWrap from 'yt-dlp-exec';
import { OUTPUT_DIR } from '../utils/constants';
import { logger } from '../utils/logger';

export class AudioDownloader {
  private ytDlp: typeof YtDlpWrap;

  constructor() {
    this.ytDlp = YtDlpWrap;
  }

  private sanitizeFilename(title: string): string {
    return title.replace(/[\\/*?:"<>|]/g, '');
  }

  private async findExistingDownload(safeTitle: string): Promise<any | null> {
    if (!fs.existsSync(OUTPUT_DIR)) {
      return null;
    }

    const targetDir = path.join(OUTPUT_DIR, safeTitle);
    if (!fs.existsSync(targetDir)) {
      return null;
    }

    const files = await fs.readdir(targetDir);
    const audioFiles = files.filter(f => f.startsWith('01_audio') && f.endsWith('.mp3'));

    if (audioFiles.length === 0) {
      return null;
    }

    // Sort by modification time (newest first)
    const audioCandidates = await Promise.all(
      audioFiles.map(async file => {
        const filePath = path.join(targetDir, file);
        const stats = await fs.stat(filePath);
        return { file, mtime: stats.mtime, path: filePath };
      })
    );

    audioCandidates.sort((a, b) => b.mtime.getTime() - a.mtime.getTime());
    const audioPath = audioCandidates[0].path;

    logger.info(`Found existing download: ${audioPath}`);
    return {
      audioPath,
      title: safeTitle,
      outputDir: targetDir,
    };
  }

  public async download(url: string): Promise<{ audioPath: string; title: string; outputDir: string }> {
    logger.info(`Starting download for: ${url}`);

    try {
      // 1. Fetch video info (without downloading)
      logger.info(`Fetching video info for: ${url}`);
      // Use dump-single-json to get metadata
      const info = await this.ytDlp(url, {
        dumpSingleJson: true,
        noPlaylist: true,
      });

      const title = info.title || 'video';
      let safeTitle = this.sanitizeFilename(title);

      if (safeTitle.length > 50) {
        safeTitle = safeTitle.substring(0, 50);
      }

      // Check for existing download
      const existing = await this.findExistingDownload(safeTitle);
      if (existing) {
        logger.info(`Video already downloaded: ${existing.audioPath}`);
        return {
          audioPath: existing.audioPath,
          title,
          outputDir: existing.outputDir,
        };
      }

      logger.info('New video detected, starting download...');

      const outputSubdirName = safeTitle;
      const outputDir = path.join(OUTPUT_DIR, outputSubdirName);
      await fs.ensureDir(outputDir);

      // 2. Download audio
      const outputTemplate = path.join(outputDir, '01_audio.%(ext)s');

      await this.ytDlp(url, {
        format: 'bestaudio/best',
        extractAudio: true,
        audioFormat: 'mp3',
        audioQuality: 0, // Best quality
        output: outputTemplate,
        noPlaylist: true,
      });

      const audioPath = path.join(outputDir, '01_audio.mp3');

      if (!fs.existsSync(audioPath)) {
        throw new Error(`Audio file not found at expected path: ${audioPath}`);
      }

      return {
        audioPath,
        title,
        outputDir,
      };
    } catch (error) {
      logger.error(`Download failed: ${error}`);
      throw error;
    }
  }
}
