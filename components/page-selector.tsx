'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Download, CheckSquare, Square, FileText, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';

interface PageSelectorProps {
  pages: Uint8Array[];
  fileName: string;
  onDownloadSelected: (selectedPages: Uint8Array[], selectedIndices: number[]) => void;
  onDownloadAllAsZip: () => void;
  onReset: () => void;
}

export function PageSelector({
  pages,
  fileName,
  onDownloadSelected,
  onDownloadAllAsZip,
  onReset,
}: PageSelectorProps) {
  const [selectedPages, setSelectedPages] = useState<Set<number>>(new Set());

  const handlePageToggle = (pageIndex: number) => {
    const newSelected = new Set(selectedPages);
    if (newSelected.has(pageIndex)) {
      newSelected.delete(pageIndex);
    } else {
      newSelected.add(pageIndex);
    }
    setSelectedPages(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedPages.size === pages.length) {
      setSelectedPages(new Set());
    } else {
      setSelectedPages(new Set(Array.from({ length: pages.length }, (_, i) => i)));
    }
  };

  const handleDownloadSelected = () => {
    if (selectedPages.size === 0) {
      toast.error('다운로드할 페이지를 선택해주세요.');
      return;
    }

    const selectedPagesArray = Array.from(selectedPages).sort();
    const selectedPagesData = selectedPagesArray.map(index => pages[index]);
    
    onDownloadSelected(selectedPagesData, selectedPagesArray);
    
    toast.success(`${selectedPages.size}개의 페이지가 다운로드되었습니다.`);
  };

  const isAllSelected = selectedPages.size === pages.length;
  const isPartiallySelected = selectedPages.size > 0 && selectedPages.size < pages.length;

  return (
    <Card className="p-6 sm:p-8 lg:p-12">
      <div className="space-y-6 sm:space-y-8">
        {/* 헤더 */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h3 className="text-xl sm:text-2xl lg:text-3xl font-semibold">분할된 페이지</h3>
            <p className="text-base sm:text-lg lg:text-xl text-muted-foreground mt-2">
              원하는 페이지를 선택하여 개별 다운로드하거나 전체를 ZIP으로 다운로드하세요
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="lg"
              onClick={handleSelectAll}
              className="flex items-center space-x-2"
            >
              {isAllSelected ? (
                <CheckSquare className="h-5 w-5" />
              ) : isPartiallySelected ? (
                <CheckSquare className="h-5 w-5" />
              ) : (
                <Square className="h-5 w-5" />
              )}
              <span>
                {isAllSelected ? '전체 해제' : '전체 선택'}
              </span>
            </Button>
          </div>
        </div>

        {/* 선택 상태 표시 */}
        <div className="flex items-center justify-between p-4 sm:p-6 bg-muted rounded-lg">
          <span className="text-base sm:text-lg lg:text-xl font-medium">
            {selectedPages.size}개 페이지 선택됨 (총 {pages.length}개)
          </span>
        </div>

        {/* 페이지 썸네일 그리드 */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8 gap-4 sm:gap-6" role="grid" aria-label="PDF 페이지 선택">
          {pages.map((_, index) => (
            <div
              key={index}
              className={`group relative border-2 rounded-xl p-4 sm:p-6 cursor-pointer transition-all hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-primary focus:ring-offset-4 ${
                selectedPages.has(index)
                  ? 'border-primary bg-primary/5 shadow-lg scale-105'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 hover:scale-105'
              }`}
              onClick={() => handlePageToggle(index)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handlePageToggle(index);
                }
              }}
              tabIndex={0}
              role="gridcell"
              aria-label={`페이지 ${index + 1}, ${selectedPages.has(index) ? '선택됨' : '선택되지 않음'}`}
              aria-selected={selectedPages.has(index)}
            >
              <div className="flex flex-col items-center space-y-2">
                {/* 체크박스 */}
                <div className="absolute top-2 left-2">
                  <Checkbox
                    checked={selectedPages.has(index)}
                    onChange={() => handlePageToggle(index)}
                    className="bg-white/90"
                    aria-label={`페이지 ${index + 1} 선택`}
                  />
                </div>

                {/* 썸네일 영역 */}
                <div className="w-full h-24 sm:h-28 lg:h-32 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center border border-gray-200 dark:border-gray-700">
                  <FileText className="h-10 w-10 sm:h-12 sm:w-12 lg:h-14 lg:w-14 text-gray-400 dark:text-gray-500" aria-hidden="true" />
                </div>

                {/* 페이지 번호 */}
                <div className="text-center">
                  <span className="text-sm sm:text-base lg:text-lg font-medium">페이지 {index + 1}</span>
                </div>

                {/* 다운로드 버튼 (호버 시 표시) */}
                <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    size="lg"
                    variant="outline"
                    className="h-10 px-4 text-sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      const selectedPagesArray = [index];
                      const selectedPagesData = [pages[index]];
                      onDownloadSelected(selectedPagesData, selectedPagesArray);
                      toast.success(`페이지 ${index + 1}이 다운로드되었습니다.`);
                    }}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    다운로드
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 다운로드 버튼들 */}
        <div className="space-y-4 pt-6 border-t">
          <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
            <Button
              onClick={handleDownloadSelected}
              disabled={selectedPages.size === 0}
              size="lg"
              className="flex-1 h-12 sm:h-14"
              aria-label={`선택된 ${selectedPages.size}개 페이지 다운로드`}
            >
              <Download className="h-5 w-5 mr-2" />
              선택된 페이지 다운로드 ({selectedPages.size}개)
            </Button>
            <Button
              onClick={onDownloadAllAsZip}
              variant="outline"
              size="lg"
              className="flex-1 h-12 sm:h-14"
              aria-label="모든 페이지를 ZIP 파일로 다운로드"
            >
              <Download className="h-5 w-5 mr-2" />
              전체 ZIP 다운로드
            </Button>
          </div>
          
          {/* 새 파일 분할 버튼 */}
          <div className="flex justify-center">
            <Button
              onClick={onReset}
              variant="default"
              size="lg"
              className="bg-primary hover:bg-primary/90 px-8"
            >
              <RotateCcw className="h-5 w-5 mr-2" />
              새 PDF 파일 분할하기
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
