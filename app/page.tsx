'use client';

import { useState } from 'react';
import { FileUpload } from '@/components/file-upload';
import { PDFProcessor } from '@/components/pdf-processor';
import { ThemeToggle } from '@/components/theme-toggle';
import { PDFInfo, ProcessingState, SplitResult } from '@/types';
import { loadPDF, splitPDFPages, downloadPage, downloadAllPagesAsZip } from '@/lib/pdf-utils';
import { toast } from 'sonner';

export default function Home() {
  const [pdfInfo, setPdfInfo] = useState<PDFInfo | null>(null);
  const [processingState, setProcessingState] = useState<ProcessingState>({
    status: 'idle',
    progress: 0,
  });
  const [splitResult, setSplitResult] = useState<SplitResult | null>(null);
  const [originalFile, setOriginalFile] = useState<File | null>(null);

  const handleFileSelect = async (file: File) => {
    console.log('파일 선택됨:', file.name);
    setOriginalFile(file);
    
    // 파일 선택 즉시 처리 시작
    try {
      setProcessingState({ status: 'processing', progress: 0 });
      
      // 메모리 사용량 체크
      if (file.size > 30 * 1024 * 1024) { // 30MB 이상
        toast.info('대용량 파일 처리 중입니다. 잠시만 기다려주세요...');
      }
      
      // PDF 로드
      const pdfDoc = await loadPDF(file);
      
      // PDF 분할 (배치 처리로 메모리 최적화)
      const pages = await splitPDFPages(pdfDoc, (progress) => {
        setProcessingState(prev => ({ ...prev, progress }));
      });
      
      // 결과 저장
      setSplitResult({
        pages,
        fileName: file.name
      });
      
      setProcessingState({ status: 'completed', progress: 100 });
      toast.success(`PDF 분할이 완료되었습니다! ${pages.length}개의 페이지가 생성되었습니다.`);
    } catch (error) {
      console.error('PDF 분할 중 오류:', error);
      const errorMessage = error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.';
      setProcessingState({
        status: 'error',
        progress: 0,
        message: errorMessage
      });
      toast.error(errorMessage);
    }
  };

  const handlePDFInfoLoad = (info: PDFInfo) => {
    setPdfInfo(info);
  };

  const handleDownloadSelectedPages = (selectedPages: Uint8Array[], selectedIndices: number[]) => {
    try {
      selectedPages.forEach((pageBytes, index) => {
        const originalIndex = selectedIndices[index];
        downloadPage(pageBytes, splitResult!.fileName, originalIndex + 1);
      });
    } catch (error) {
      console.error('선택된 페이지 다운로드 중 오류:', error);
      toast.error('페이지 다운로드 중 오류가 발생했습니다.');
    }
  };

  const handleDownloadAllAsZip = async () => {
    if (!splitResult) return;
    
    try {
      await downloadAllPagesAsZip(splitResult.pages, splitResult.fileName);
      toast.success('ZIP 파일이 다운로드되었습니다.');
    } catch (error) {
      console.error('ZIP 다운로드 중 오류:', error);
      const errorMessage = 'ZIP 파일 생성 중 오류가 발생했습니다.';
      setProcessingState({
        status: 'error',
        progress: 0,
        message: errorMessage
      });
      toast.error(errorMessage);
    }
  };

  const handleReset = () => {
    setPdfInfo(null);
    setProcessingState({ status: 'idle', progress: 0 });
    setSplitResult(null);
    setOriginalFile(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 to-indigo-200 dark:from-gray-900 dark:to-gray-800 flex flex-col">
      {/* 테마 토글 버튼 - 고정 위치 */}
      <div className="fixed top-4 right-4 z-50">
        <div className="bg-background/80 backdrop-blur-sm rounded-lg border border-border/50 p-1">
          <ThemeToggle />
        </div>
      </div>

      {/* 메인 컨텐츠 - 전체 화면 활용 */}
      <div className="flex-1 flex flex-col justify-center px-4 py-8 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto w-full">
          {/* 메인 컨텐츠 영역 */}
          <div className="space-y-6 sm:space-y-8" role="main">
            {!pdfInfo && processingState.status === 'idle' && (
              <FileUpload
                onFileSelect={handleFileSelect}
                onPDFInfoLoad={handlePDFInfoLoad}
                disabled={processingState.status === 'processing'}
              />
            )}

            <PDFProcessor
              pdfInfo={pdfInfo}
              processingState={processingState}
              splitResult={splitResult}
              onDownloadSelectedPages={handleDownloadSelectedPages}
              onDownloadAllAsZip={handleDownloadAllAsZip}
              onReset={handleReset}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
