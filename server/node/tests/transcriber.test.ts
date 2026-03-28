import { Transcriber } from '../src/services/transcriber';

jest.mock('openai', () => ({
  __esModule: true,
  default: jest.fn().mockImplementation(() => ({
    audio: {
      transcriptions: {
        create: jest.fn().mockResolvedValue({
          segments: [
            { start: 0, end: 5, text: 'Hello world' },
            { start: 5, end: 10, text: 'This is a test' },
          ],
        }),
      },
    },
  })),
}));

jest.mock('opencc-js', () => ({
  Converter: jest.fn().mockReturnValue((text: string) => text),
}));

jest.mock('fs-extra', () => ({
  createReadStream: jest.fn().mockReturnValue({}),
}));

describe('Transcriber', () => {
  let transcriber: Transcriber;

  beforeEach(() => {
    process.env.LLM_API_KEY = 'test-key';
    transcriber = new Transcriber();
  });

  it('should be defined', () => {
    expect(transcriber).toBeDefined();
  });

  it('should have transcribe method', () => {
    expect(typeof transcriber.transcribe).toBe('function');
  });
});
