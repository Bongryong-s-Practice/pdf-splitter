'use client';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { FileText, Download } from 'lucide-react';
import { PDFInfo, ProcessingState, SplitResult } from '@/types';
import { PageSelector } from './page-selector';

interface PDFProcessorProps {
  pdfInfo: PDFInfo | null;
  processingState: ProcessingState;
  splitResult: SplitResult | null;
  onStartProcessing: () => void;
  onDownloadSelectedPages: (selectedPages: Uint8Array[], selectedIndices: number[]) => void;
  onDownloadAllAsZip: () => void;
}

export function PDFProcessor({
  pdfInfo,
  processingState,
  splitResult,
  onStartProcessing,
  onDownloadSelectedPages,
  onDownloadAllAsZip,
}: PDFProcessorProps) {
  if (!pdfInfo) {
    return null;
  }

  const isProcessing = processingState.status === 'processing';
  const isCompleted = processingState.status === 'completed';
  const hasError = processingState.status === 'error';

  return (
    <Card className="p-4 sm:p-6">
      <div className="space-y-3 sm:space-y-4">
        <div className="flex items-center space-x-2">
          <FileText className="h-4 w-4 sm:h-5 sm:w-5" />
          <h3 className="text-base sm:text-lg font-semibold">PDF 정보</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-xs sm:text-sm">
          <div className="space-y-1">
            <span className="text-muted-foreground">파일명:</span>
            <p className="font-medium truncate">{pdfInfo.name}</p>
          </div>
          <div className="space-y-1">
            <span className="text-muted-foreground">크기:</span>
            <p className="font-medium">{(pdfInfo.size / 1024 / 1024).toFixed(2)} MB</p>
          </div>
          <div className="space-y-1">
            <span className="text-muted-foreground">페이지 수:</span>
            <p className="font-medium">{pdfInfo.pageCount} 페이지</p>
          </div>
          <div className="space-y-1">
            <span className="text-muted-foreground">수정일:</span>
            <p className="font-medium">{pdfInfo.lastModified.toLocaleDateString()}</p>
          </div>
        </div>

        {isProcessing && (
          <div className="space-y-2" role="status" aria-live="polite">
            <div className="flex items-center justify-between text-xs sm:text-sm">
              <span>PDF 분할 진행 중...</span>
              <span aria-label={`진행률 ${processingState.progress}퍼센트`}>{processingState.progress}%</span>
            </div>
            <Progress 
              value={processingState.progress} 
              className="w-full" 
              aria-label={`PDF 분할 진행률: ${processingState.progress}%`}
            />
          </div>
        )}

        {hasError && (
          <div className="p-2 sm:p-3 bg-destructive/10 border border-destructive/20 rounded-lg" role="alert" aria-live="assertive">
            <p className="text-xs sm:text-sm text-destructive">
              {processingState.message || '처리 중 오류가 발생했습니다.'}
            </p>
          </div>
        )}

        {isCompleted && splitResult && (
          <div className="space-y-3 sm:space-y-4">
            <div className="p-2 sm:p-3 bg-green-50 border border-green-200 rounded-lg" role="status" aria-live="polite">
              <p className="text-xs sm:text-sm text-green-700">
                PDF 분할이 완료되었습니다! {pdfInfo.pageCount}개의 페이지가 생성되었습니다.
              </p>
            </div>
            
            <PageSelector
              pages={splitResult.pages}
              fileName={splitResult.fileName}
              onDownloadSelected={onDownloadSelectedPages}
              onDownloadAllAsZip={onDownloadAllAsZip}
            />
          </div>
        )}

        {!isProcessing && !isCompleted && !hasError && (
          <Button 
            onClick={onStartProcessing} 
            className="w-full text-sm sm:text-base"
            aria-label="PDF 분할 프로세스 시작"
          >
            PDF 분할 시작
          </Button>
        )}
      </div>
    </Card>
  );
}