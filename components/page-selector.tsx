'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Download, CheckSquare, Square } from 'lucide-react';
import { toast } from 'sonner';

interface PageSelectorProps {
  pages: Uint8Array[];
  fileName: string;
  onDownloadSelected: (selectedPages: Uint8Array[], selectedIndices: number[]) => void;
  onDownloadAllAsZip: () => void;
}

export function PageSelector({
  pages,
  fileName,
  onDownloadSelected,
  onDownloadAllAsZip,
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
    <Card className="p-4 sm:p-6">
      <div className="space-y-3 sm:space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0">
          <h3 className="text-base sm:text-lg font-semibold">페이지 선택</h3>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleSelectAll}
              className="flex items-center space-x-1 sm:space-x-2 text-xs sm:text-sm"
            >
              {isAllSelected ? (
                <CheckSquare className="h-3 w-3 sm:h-4 sm:w-4" />
              ) : isPartiallySelected ? (
                <CheckSquare className="h-3 w-3 sm:h-4 sm:w-4" />
              ) : (
                <Square className="h-3 w-3 sm:h-4 sm:w-4" />
              )}
              <span className="hidden sm:inline">
                {isAllSelected ? '전체 해제' : '전체 선택'}
              </span>
              <span className="sm:hidden">
                {isAllSelected ? '해제' : '선택'}
              </span>
            </Button>
          </div>
        </div>

        <div className="text-xs sm:text-sm text-muted-foreground">
          {selectedPages.size}개 페이지 선택됨 (총 {pages.length}개)
        </div>

        {/* 페이지 그리드 */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 sm:gap-3" role="grid" aria-label="PDF 페이지 선택">
          {pages.map((_, index) => (
            <div
              key={index}
              className={`relative border-2 rounded-lg p-2 sm:p-3 cursor-pointer transition-all focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${
                selectedPages.has(index)
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-950'
                  : 'border-gray-200 hover:border-gray-300 dark:border-gray-700'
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
              <div className="flex flex-col items-center space-y-1 sm:space-y-2">
                <Checkbox
                  checked={selectedPages.has(index)}
                  onChange={() => handlePageToggle(index)}
                  className="self-start"
                  aria-label={`페이지 ${index + 1} 선택`}
                />
                <div className="w-full h-12 sm:h-16 lg:h-20 bg-gray-100 dark:bg-gray-800 rounded flex items-center justify-center">
                  <span className="text-xs text-gray-500" aria-hidden="true">페이지 {index + 1}</span>
                </div>
                <span className="text-xs font-medium">페이지 {index + 1}</span>
              </div>
            </div>
          ))}
        </div>

        {/* 다운로드 버튼들 */}
        <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2 pt-3 sm:pt-4 border-t">
          <Button
            onClick={handleDownloadSelected}
            disabled={selectedPages.size === 0}
            className="flex-1 text-xs sm:text-sm"
            aria-label={`선택된 ${selectedPages.size}개 페이지 다운로드`}
          >
            <Download className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" aria-hidden="true" />
            <span className="hidden sm:inline">선택된 페이지 다운로드 ({selectedPages.size}개)</span>
            <span className="sm:hidden">선택 다운로드 ({selectedPages.size}개)</span>
          </Button>
          <Button
            onClick={onDownloadAllAsZip}
            variant="outline"
            className="flex-1 text-xs sm:text-sm"
            aria-label="모든 페이지를 ZIP 파일로 다운로드"
          >
            <Download className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" aria-hidden="true" />
            <span className="hidden sm:inline">전체 ZIP 다운로드</span>
            <span className="sm:hidden">전체 ZIP</span>
          </Button>
        </div>
      </div>
    </Card>
  );
}
