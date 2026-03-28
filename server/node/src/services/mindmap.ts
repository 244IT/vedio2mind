import { Browser, BrowserContext, chromium } from 'playwright';
import fs from 'fs-extra';
import path from 'path';
import { logger } from '../utils/logger';
import { BrowserManager } from '../utils/browser';
import { timeMonitor } from '../utils/monitor';
import { PROJECT_ROOT } from '../utils/constants';

export class MindmapGenerator {
  private staticDir: string;
  private browserManager: BrowserManager;

  constructor() {
    this.staticDir = path.join(PROJECT_ROOT, 'static', 'js');
    this.browserManager = BrowserManager.getInstance();
  }

  public async generateFromFile(mdPath: string, outputPath?: string): Promise<void> {
    const text = await fs.readFile(mdPath, 'utf-8');
    await this.generate(text, outputPath);
  }

  @timeMonitor('Generate Mindmap')
  public async generate(text: string, outputPath?: string): Promise<void> {
    if (this.browserManager.isReuseBrowser()) {
      await this.renderPngReuseBrowser(text, outputPath || '');
    } else {
      await this.renderPngNewBrowser(text, outputPath || '');
    }
  }

  private async renderPngReuseBrowser(text: string, outputPath: string): Promise<void> {
    let browser: Browser | null = null;
    let context: BrowserContext | null = null;
    let page: any = null;

    try {
      browser = await this.browserManager.getBrowser();
      context = await this.browserManager.getContext();
      page = await context.newPage();

      await this.renderMindmap(page, text, outputPath);
      logger.info(`Mindmap generated (reused browser): ${outputPath}`);
    } catch (error) {
      logger.error(`Error generating mindmap (reuse browser): ${error}`);
      throw error;
    } finally {
      if (page) {
        await page.close().catch(() => {});
      }
    }
  }

  private async renderPngNewBrowser(text: string, outputPath: string): Promise<void> {
    let browser: Browser | null = null;

    try {
      browser = await this.launchBrowser();
      const context = await browser.newContext({
        viewport: { width: 1920, height: 1080 },
      });
      const page = await context.newPage();

      await this.renderMindmap(page, text, outputPath);
      logger.info(`Mindmap generated (new browser): ${outputPath}`);
    } catch (error) {
      logger.error(`Error generating mindmap (new browser): ${error}`);
      throw error;
    } finally {
      if (browser) {
        await browser.close().catch(() => {});
      }
    }
  }

  private async launchBrowser(): Promise<Browser> {
    const channels = ['chromium', 'msedge', 'chrome', undefined];

    for (const channel of channels) {
      try {
        if (channel === 'chromium') {
          return await chromium.launch();
        } else {
          return await chromium.launch({ channel });
        }
      } catch (error) {
        logger.warn(`Failed to launch browser with channel ${channel}: ${error}`);
      }
    }

    throw new Error('Failed to launch any browser');
  }

  private async renderMindmap(page: any, text: string, outputPath: string): Promise<void> {
    const d3Js = await fs.readFile(path.join(this.staticDir, 'd3.min.js'), 'utf-8');
    const markmapLib = await fs.readFile(
      path.join(this.staticDir, 'markmap-lib-0.14.0-browser.js'),
      'utf-8'
    );
    const markmapView = await fs.readFile(
      path.join(this.staticDir, 'markmap-view-0.14.0.js'),
      'utf-8'
    );

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body { margin: 0; padding: 20px; }
          #mindmap { width: 100%; height: 100vh; }
        </style>
      </head>
      <body>
        <svg id="mindmap"></svg>
        <script>${d3Js}</script>
        <script>${markmapLib}</script>
        <script>${markmapView}</script>
        <script>
          const { Transformer, Markmap } = markmap;
          const transformer = new Transformer();
          const { root } = transformer.transform(\`${text.replace(/`/g, '\\`')}\`);
          const mm = Markmap.create('#mindmap', null, root);
          
          setTimeout(() => {
            mm.fit();
          }, 500);
        </script>
      </body>
      </html>
    `;

    await page.setContent(htmlContent, { waitUntil: 'networkidle' });

    await page.waitForTimeout(2000);

    const svgElement = await page.$('#mindmap');
    if (!svgElement) {
      throw new Error('SVG element not found');
    }

    await svgElement.screenshot({
      path: outputPath,
      type: 'png',
    });
  }
}
