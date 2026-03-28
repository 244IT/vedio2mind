export interface VideoInfo {
  id: string;
  title: string;
  url: string;
  duration: number;
  description: string;
  uploader: string;
  upload_date: string;
  thumbnail: string;
}

export interface TranscriptionSegment {
  id: number;
  start: number;
  end: number;
  text: string;
}

export interface TranscriptionResult {
  segments: TranscriptionSegment[];
  text: string;
  language: string;
}

export interface MindMapData {
  root: MindMapNode;
}

export interface MindMapNode {
  id: string;
  topic: string;
  children?: MindMapNode[];
}

export interface ProcessingResult {
  videoInfo: VideoInfo;
  transcription: TranscriptionResult;
  summary: string;
  mindmapPath: string;
  files: {
    audio: string;
    transcript: string;
    summary: string;
    mindmap: string;
  };
}

export interface VideoRequest {
  url: string;
}

export interface ImageRequest {
  url: string;
}

export interface ProgressData {
  step: string;
  status: string;
  progress: number;
  message: string;
  timestamp: string;
  taskId?: string;
}

export type ProgressCallback = (data: ProgressData) => Promise<void> | void;

export interface SSEEvent {
  type: 'connected' | 'progress' | 'completed' | 'error';
  taskId?: string;
  step?: string;
  status?: string;
  progress?: number;
  message?: string;
  timestamp?: string;
  data?: {
    files?: Record<string, string>;
    finalPath?: string;
  };
  error?: string;
}
