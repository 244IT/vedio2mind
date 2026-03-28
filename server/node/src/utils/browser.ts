import { chromium, Browser, BrowserContext } from 'playwright';
import { logger } from './logger';
import { performanceConfig } from '../config';

export class BrowserManager {
  private static instance: BrowserManager | null = null;
  private browser: Browser | null = null;
  private context: BrowserContext | null = null;
  private lock: Promise<void> = Promise.resolve();

  private constructor() {}

  static getInstance(): BrowserManager {
    if (!BrowserManager.instance) {
      BrowserManager.instance = new BrowserManager();
    }
    return BrowserManager.instance;
  }

  private async withLock<T>(fn: () => Promise<T>): Promise<T> {
    const currentLock = this.lock;
    let releaseLock: () => void;
    this.lock = new Promise((resolve) => {
      releaseLock = resolve;
    });
    await currentLock;
    try {
      return await fn();
    } finally {
      releaseLock!();
    }
  }

  async getBrowser(): Promise<Browser> {
    return this.withLock(async () => {
      if (!this.browser || !this.browser.isConnected()) {
        logger.info('Launching new browser instance...');
        try {
          this.browser = await chromium.launch({
            args: ['--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage'],
          });
          logger.info('Browser instance launched successfully');
        } catch (e) {
          logger.warn(`Default Chromium launch failed: ${e}`);
          try {
            this.browser = await chromium.launch({ channel: 'msedge' });
          } catch (e2) {
            logger.warn(`Edge launch failed: ${e2}`);
            try {
              this.browser = await chromium.launch({ channel: 'chrome' });
            } catch (e3) {
              logger.error('All browser launch attempts failed.');
              throw e3;
            }
          }
        }
      }
      return this.browser!;
    });
  }

  async getContext(): Promise<BrowserContext> {
    const browser = await this.getBrowser();
    if (!this.context) {
      this.context = await browser.newContext({
        deviceScaleFactor: 3.0,
        viewport: { width: 1920, height: 1080 },
      });
    }
    return this.context;
  }

  async close(): Promise<void> {
    return this.withLock(async () => {
      if (this.context) {
        try {
          await this.context.close();
        } catch (e) {
          logger.warn(`Error closing context: ${e}`);
        } finally {
          this.context = null;
        }
      }
      if (this.browser) {
        try {
          await this.browser.close();
        } catch (e) {
          logger.warn(`Error closing browser: ${e}`);
        } finally {
          this.browser = null;
          logger.info('Browser instance closed');
        }
      }
    });
  }

  isReuseBrowser(): boolean {
    return performanceConfig.reuseBrowser;
  }

  getTimeout(): number {
    return performanceConfig.browserTimeout;
  }
}
