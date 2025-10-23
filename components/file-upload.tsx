'use client';

import { useCallback, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Upload, FileText, X } from 'lucide-react';
import { validatePDFFile } from '@/lib/pdf-utils';
import { PDFInfo } from '@/types';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  onPDFInfoLoad: (info: PDFInfo) => void;
  disabled?: boolean;
}

export function FileUpload({ onFileSelect, onPDFInfoLoad, disabled }: FileUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = useCallback(async (file: File) => {
    try {
      setError(null);
      validatePDFFile(file);
      
      // PDF 정보 로드
      const { loadPDFInfo } = await import('@/lib/pdf-utils');
      const pdfInfo = await loadPDFInfo(file);
      
      setSelectedFile(file);
      onFileSelect(file);
      onPDFInfoLoad(pdfInfo);
    } catch (err) {
      setError(err instanceof Error ? err.message : '파일 처리 중 오류가 발생했습니다.');
    }
  }, [onFileSelect, onPDFInfoLoad]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  }, [handleFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleFileInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  }, [handleFileSelect]);

  const clearFile = useCallback(() => {
    setSelectedFile(null);
    setError(null);
  }, []);

  return (
    <Card className="p-8 sm:p-12 lg:p-16 xl:p-20 bg-background/70 backdrop-blur-sm">
      <div className="space-y-8 sm:space-y-12">
        <div className="text-center">
          <h3 className="text-2xl sm:text-3xl lg:text-4xl font-semibold mb-4 sm:mb-6">PDF 파일 업로드</h3>
          <p className="text-lg sm:text-xl text-muted-foreground px-2">
            PDF 파일을 드래그하여 놓거나 클릭하여 선택하세요
          </p>
        </div>

        <div
          className={`
            border-2 border-dashed rounded-2xl p-12 sm:p-16 lg:p-20 xl:p-24 text-center transition-all duration-300
            ${isDragOver ? 'border-primary bg-primary/5 scale-105 shadow-lg' : 'border-muted-foreground/25'}
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-primary hover:bg-primary/5 hover:shadow-md focus:outline-none focus:ring-4 focus:ring-primary focus:ring-offset-4'}
          `}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => !disabled && document.getElementById('file-input')?.click()}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
              e.preventDefault();
              document.getElementById('file-input')?.click();
            }
          }}
          tabIndex={disabled ? -1 : 0}
          role="button"
          aria-label="PDF 파일 업로드 영역"
          aria-describedby="upload-instructions"
        >
          <Input
            id="file-input"
            type="file"
            accept=".pdf"
            onChange={handleFileInputChange}
            className="hidden"
            disabled={disabled}
          />
          
          <div className="flex flex-col items-center space-y-6 sm:space-y-8">
            <div className="p-6 sm:p-8 bg-primary/10 rounded-full">
              <Upload className="h-12 w-12 sm:h-16 sm:w-16 lg:h-20 lg:w-20 text-primary" aria-hidden="true" />
            </div>
            <div className="space-y-3 sm:space-y-4">
              <p id="upload-instructions" className="text-xl sm:text-2xl lg:text-3xl font-medium">
                클릭하여 파일 선택 또는 드래그하여 놓기
              </p>
              <p className="text-base sm:text-lg text-muted-foreground">
                PDF 파일만 지원 (최대 50MB)
              </p>
            </div>
          </div>
        </div>

        {selectedFile && (
          <div className="flex items-center justify-between p-4 bg-muted rounded-lg" role="region" aria-label="선택된 파일">
            <div className="flex items-center space-x-3 min-w-0 flex-1">
              <FileText className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <span className="text-sm sm:text-base font-medium truncate block" aria-label={`파일명: ${selectedFile.name}`}>
                  {selectedFile.name}
                </span>
                <span className="text-xs text-muted-foreground" aria-label={`파일 크기: ${(selectedFile.size / 1024 / 1024).toFixed(2)} 메가바이트`}>
                  {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                </span>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFile}
              disabled={disabled}
              className="flex-shrink-0 ml-3"
              aria-label="파일 제거"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        )}

        {error && (
          <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg" role="alert" aria-live="polite">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}
      </div>
    </Card>
  );
}