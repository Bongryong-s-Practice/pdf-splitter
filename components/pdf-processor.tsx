'use client';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { FileText, Download, RotateCcw } from 'lucide-react';
import { PDFInfo, ProcessingState, SplitResult } from '@/types';
import { PageSelector } from './page-selector';

interface PDFProcessorProps {
  pdfInfo: PDFInfo | null;
  processingState: ProcessingState;
  splitResult: SplitResult | null;
  onDownloadSelectedPages: (selectedPages: Uint8Array[], selectedIndices: number[]) => void;
  onDownloadAllAsZip: () => void;
  onReset: () => void;
}

export function PDFProcessor({
  pdfInfo,
  processingState,
  splitResult,
  onDownloadSelectedPages,
  onDownloadAllAsZip,
  onReset,
}: PDFProcessorProps) {
  const isProcessing = processingState.status === 'processing';
  const isCompleted = processingState.status === 'completed';
  const hasError = processingState.status === 'error';

  // 처리 중일 때만 진행률 표시
  if (isProcessing) {
    return (
      <Card className="p-8 sm:p-12 lg:p-16">
        <div className="space-y-8 text-center">
          <div className="flex items-center justify-center space-x-4">
            <FileText className="h-8 w-8 sm:h-10 sm:w-10 lg:h-12 lg:w-12" />
            <h3 className="text-2xl sm:text-3xl lg:text-4xl font-semibold">PDF 분할 중...</h3>
          </div>
          
          <div className="space-y-6" role="status" aria-live="polite">
            <div className="flex items-center justify-between text-lg sm:text-xl">
              <span>진행률</span>
              <span aria-label={`진행률 ${processingState.progress}퍼센트`} className="font-bold text-2xl">
                {processingState.progress}%
              </span>
            </div>
            <Progress 
              value={processingState.progress} 
              className="w-full h-4 lg:h-6" 
              aria-label={`PDF 분할 진행률: ${processingState.progress}%`}
            />
            <p className="text-base sm:text-lg lg:text-xl text-muted-foreground">
              PDF 파일을 개별 페이지로 분할하고 있습니다...
            </p>
          </div>
        </div>
      </Card>
    );
  }

  // 에러 상태
  if (hasError) {
    return (
      <Card className="p-8 sm:p-12 lg:p-16">
        <div className="space-y-8 text-center">
          <div className="p-6 bg-destructive/10 border border-destructive/20 rounded-lg" role="alert" aria-live="assertive">
            <p className="text-lg sm:text-xl lg:text-2xl text-destructive">
              {processingState.message || '처리 중 오류가 발생했습니다.'}
            </p>
          </div>
          <Button onClick={onReset} variant="outline" size="lg" className="w-full">
            <RotateCcw className="h-5 w-5 mr-2" />
            다시 시도
          </Button>
        </div>
      </Card>
    );
  }

  // 완료 상태 - 썸네일 그리드 표시
  if (isCompleted && splitResult) {
    return (
      <div className="space-y-6 sm:space-y-8">
        <Card className="p-6 sm:p-8 lg:p-12">
          <div className="space-y-6 sm:space-y-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <FileText className="h-6 w-6 sm:h-8 sm:w-8" />
                <h3 className="text-xl sm:text-2xl lg:text-3xl font-semibold">분할 완료</h3>
              </div>
              <Button onClick={onReset} variant="default" size="lg" className="bg-primary hover:bg-primary/90">
                <RotateCcw className="h-5 w-5 mr-2" />
                새 PDF 파일 분할하기
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 text-sm sm:text-base lg:text-lg">
              <div className="space-y-2">
                <span className="text-muted-foreground">파일명:</span>
                <p className="font-medium truncate">{splitResult.fileName}</p>
              </div>
              <div className="space-y-2">
                <span className="text-muted-foreground">생성된 페이지:</span>
                <p className="font-medium">{splitResult.pages.length}개</p>
              </div>
            </div>

            <div className="p-4 sm:p-6 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg" role="status" aria-live="polite">
              <p className="text-base sm:text-lg lg:text-xl text-green-700 dark:text-green-300">
                PDF 분할이 완료되었습니다! {splitResult.pages.length}개의 페이지가 생성되었습니다.
              </p>
            </div>
          </div>
        </Card>
        
        <PageSelector
          pages={splitResult.pages}
          fileName={splitResult.fileName}
          onDownloadSelected={onDownloadSelectedPages}
          onDownloadAllAsZip={onDownloadAllAsZip}
          onReset={onReset}
        />
      </div>
    );
  }

  return null;
}