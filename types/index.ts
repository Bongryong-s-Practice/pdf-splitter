export interface PDFInfo {
  name: string;
  size: number;
  pageCount: number;
  lastModified: Date;
}

export interface ProcessingState {
  status: 'idle' | 'uploading' | 'processing' | 'completed' | 'error';
  progress: number;
  message?: string;
}

export interface PDFProcessorProps {
  onFileSelect: (file: File) => void;
  onProcessingComplete: (pages: Blob[]) => void;
  processingState: ProcessingState;
}

export interface SplitResult {
  pages: Uint8Array[];
  fileName: string;
}