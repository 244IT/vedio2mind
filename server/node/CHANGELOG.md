# Changelog

All notable changes to this project will be documented in this file.

## [1.0.0] - 2026-02-22

### Refactor
- **Migration**: Fully refactored from Python to Node.js + TypeScript.
- **Architecture**:
  - `src/downloader/downloader.py` -> `src/services/downloader.ts`
  - `src/transcriber/transcriber.py` -> `src/services/transcriber.ts`
  - `src/llm/summarizer.py` -> `src/services/summarizer.ts`
  - `src/mindmap/generator.py` -> `src/services/mindmap.ts`
  - `src/workflow/pipeline.py` -> `src/services/pipeline.ts`
  - `src/server/api_server.py` -> `src/server.ts` & `src/routes/index.ts`
  - `src/utils/logger.py` -> `src/utils/logger.ts`
  - `src/config.py` -> `src/config/index.ts`

### Features
- **Downloader**: Uses `yt-dlp-exec` wrapper instead of direct `subprocess` calls or python `yt-dlp` library. Logic and behavior preserved.
- **Transcriber**: Switched from local `faster-whisper` (Python) to OpenAI Whisper API (`whisper-1` model) for better Node.js ecosystem integration and performance. Output format and processing (Traditional -> Simplified Chinese via `opencc-js`) preserved.
- **Summarizer**: Uses `openai` Node.js SDK. Functional parity with Python `AsyncOpenAI`.
- **Mindmap**: Uses `playwright` (Node.js) to render Markmap. Uses high DPI screenshot for better quality.
- **CLI**: Implemented using `yargs` to match `run.py` CLI behavior.
- **Server**: Implemented using `Express` to replace `FastAPI`. API endpoints and response structure match exactly (`/api/process-video`).

### Improvements
- **Type Safety**: Full TypeScript implementation with interfaces for all data structures.
- **Async/Await**: Used modern async/await patterns throughout.
- **Logging**: Switched to `winston` for robust logging.
- **Testing**: Added Jest test suite covering core services.

### Configuration
- Uses `.env` file for configuration (compatible with original).
- Added `package.json` scripts for `start`, `dev`, `build`, `test`.
