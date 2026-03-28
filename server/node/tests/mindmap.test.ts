import { MindmapGenerator } from '../src/services/mindmap';

jest.mock('playwright', () => ({
  chromium: {
    launch: jest.fn().mockResolvedValue({
      newContext: jest.fn().mockResolvedValue({
        newPage: jest.fn().mockResolvedValue({
          setContent: jest.fn().mockResolvedValue(undefined),
          waitForTimeout: jest.fn().mockResolvedValue(undefined),
          $: jest.fn().mockResolvedValue({
            screenshot: jest.fn().mockResolvedValue(undefined),
          }),
          close: jest.fn().mockResolvedValue(undefined),
        }),
      }),
      close: jest.fn().mockResolvedValue(undefined),
    }),
  },
}));

jest.mock('fs-extra', () => ({
  readFile: jest.fn().mockResolvedValue('mock js content'),
  pathExists: jest.fn().mockResolvedValue(true),
}));

jest.mock('../src/utils/browser', () => ({
  BrowserManager: {
    getInstance: jest.fn().mockReturnValue({
      getBrowser: jest.fn().mockResolvedValue({}),
      getContext: jest.fn().mockResolvedValue({
        newPage: jest.fn().mockResolvedValue({
          setContent: jest.fn().mockResolvedValue(undefined),
          waitForTimeout: jest.fn().mockResolvedValue(undefined),
          $: jest.fn().mockResolvedValue({
            screenshot: jest.fn().mockResolvedValue(undefined),
          }),
          close: jest.fn().mockResolvedValue(undefined),
        }),
      }),
      close: jest.fn().mockResolvedValue(undefined),
      isReuseBrowser: jest.fn().mockReturnValue(false),
    }),
  },
}));

describe('MindmapGenerator', () => {
  let generator: MindmapGenerator;

  beforeEach(() => {
    generator = new MindmapGenerator();
  });

  it('should be defined', () => {
    expect(generator).toBeDefined();
  });

  it('should have generate method', () => {
    expect(typeof generator.generate).toBe('function');
  });

  it('should have generateFromFile method', () => {
    expect(typeof generator.generateFromFile).toBe('function');
  });
});
