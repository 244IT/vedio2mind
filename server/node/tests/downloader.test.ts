import { AudioDownloader } from '../src/services/downloader';
import fs from 'fs-extra';
import path from 'path';

jest.mock('yt-dlp-exec', () => ({
  __esModule: true,
  default: jest.fn(),
}));

jest.mock('fs-extra');

describe('AudioDownloader', () => {
  let downloader: AudioDownloader;

  beforeEach(() => {
    downloader = new AudioDownloader();
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(downloader).toBeDefined();
  });

  it('should have download method', () => {
    expect(typeof downloader.download).toBe('function');
  });
});
