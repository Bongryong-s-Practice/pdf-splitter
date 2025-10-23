'use client';

import { useState } from 'react';
import { FileUpload } from '@/components/file-upload';
import { PDFProcessor } from '@/components/pdf-processor';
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

  const handleFileSelect = (file: File) => {
    console.log('파일 선택됨:', file.name);
    setOriginalFile(file);
  };

  const handlePDFInfoLoad = (info: PDFInfo) => {
    setPdfInfo(info);
    setProcessingState({ status: 'idle', progress: 0 });
    setSplitResult(null);
  };

  const handleStartProcessing = async () => {
    if (!originalFile) return;

    try {
      setProcessingState({ status: 'processing', progress: 0 });
      
      // 메모리 사용량 체크
      if (originalFile.size > 30 * 1024 * 1024) { // 30MB 이상
        toast.info('대용량 파일 처리 중입니다. 잠시만 기다려주세요...');
      }
      
      // PDF 로드
      const pdfDoc = await loadPDF(originalFile);
      
      // PDF 분할 (배치 처리로 메모리 최적화)
      const pages = await splitPDFPages(pdfDoc, (progress) => {
        setProcessingState(prev => ({ ...prev, progress }));
      });
      
      // 결과 저장
      setSplitResult({
        pages,
        fileName: originalFile.name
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-4 sm:py-6 lg:py-8">
        <div className="max-w-4xl mx-auto">
          {/* 헤더 */}
          <header className="text-center mb-6 sm:mb-8">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-2 sm:mb-4">
              PDF 분할기
            </h1>
            <p className="text-sm sm:text-base lg:text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto px-4">
              PDF 파일을 개별 페이지로 분할하여 다운로드하세요. 
              간단하고 빠르게 PDF를 관리할 수 있습니다.
            </p>
            
            {/* 사용법 안내 */}
            <section className="mt-4 p-3 sm:p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg max-w-3xl mx-auto" aria-labelledby="usage-guide">
              <h2 id="usage-guide" className="text-sm sm:text-base font-semibold text-blue-900 dark:text-blue-100 mb-2">
                사용법 안내
              </h2>
              <ul className="text-xs sm:text-sm text-blue-800 dark:text-blue-200 space-y-1" role="list">
                <li>• PDF 파일을 드래그하거나 클릭하여 업로드하세요</li>
                <li>• 파일 크기는 최대 50MB까지 지원됩니다</li>
                <li>• 암호화된 PDF는 지원하지 않습니다</li>
                <li>• 분할 후 원하는 페이지만 선택하여 다운로드할 수 있습니다</li>
              </ul>
            </section>
          </header>

          {/* 메인 컨텐츠 */}
          <main className="space-y-4 sm:space-y-6" role="main">
            <FileUpload
              onFileSelect={handleFileSelect}
              onPDFInfoLoad={handlePDFInfoLoad}
              disabled={processingState.status === 'processing'}
            />

            <PDFProcessor
              pdfInfo={pdfInfo}
              processingState={processingState}
              splitResult={splitResult}
              onStartProcessing={handleStartProcessing}
              onDownloadSelectedPages={handleDownloadSelectedPages}
              onDownloadAllAsZip={handleDownloadAllAsZip}
            />
          </main>

          {/* 푸터 */}
          <footer className="mt-8 sm:mt-12 text-center text-xs sm:text-sm text-gray-500 dark:text-gray-400 px-4">
            <p>PDF 분할기 - 간편하고 안전한 PDF 관리 도구</p>
          </footer>
        </div>
      </div>
    </div>
  );
}
