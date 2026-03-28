import { Summarizer } from '../src/services/summarizer';

jest.mock('openai', () => ({
  __esModule: true,
  default: jest.fn().mockImplementation(() => ({
    chat: {
      completions: {
        create: jest.fn().mockResolvedValue({
          choices: [
            {
              message: {
                content: '# Test Summary\n## Section 1\n- Point 1',
              },
            },
          ],
        }),
      },
    },
  })),
}));

describe('Summarizer', () => {
  let summarizer: Summarizer;

  beforeEach(() => {
    process.env.LLM_API_KEY = 'test-key';
    process.env.LLM_PROVIDER = 'deepseek';
    process.env.LLM_MODEL = 'deepseek-chat';
    summarizer = new Summarizer();
  });

  it('should be defined', () => {
    expect(summarizer).toBeDefined();
  });

  it('should have summarize method', () => {
    expect(typeof summarizer.summarize).toBe('function');
  });

  it('should have getSupportedProviders static method', () => {
    expect(typeof Summarizer.getSupportedProviders).toBe('function');
    const providers = Summarizer.getSupportedProviders();
    expect(providers).toContain('deepseek');
    expect(providers).toContain('ollama');
    expect(providers).toContain('openai');
  });
});
