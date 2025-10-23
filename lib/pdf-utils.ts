import { PDFDocument } from 'pdf-lib';
import { PDFInfo } from '@/types';
import JSZip from 'jszip';

/**
 * PDF 파일을 로드하고 기본 정보를 추출합니다.
 */
export async function loadPDFInfo(file: File): Promise<PDFInfo> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer);
    
    return {
      name: file.name,
      size: file.size,
      pageCount: pdfDoc.getPageCount(),
      lastModified: new Date(file.lastModified),
    };
  } catch (error) {
    if (error instanceof Error) {
      if (error.message.includes('Invalid PDF')) {
        throw new Error('손상된 PDF 파일입니다. 다른 PDF 파일을 시도해주세요.');
      }
      if (error.message.includes('Password')) {
        throw new Error('암호화된 PDF 파일입니다. 암호를 해제한 후 다시 시도해주세요.');
      }
      if (error.message.includes('Corrupted')) {
        throw new Error('손상된 PDF 파일입니다. 파일을 다시 확인해주세요.');
      }
    }
    throw new Error(`PDF 파일을 로드할 수 없습니다. 파일이 올바른 PDF 형식인지 확인해주세요.`);
  }
}

/**
 * PDF 파일이 유효한지 확인합니다.
 */
export function validatePDFFile(file: File): boolean {
  const allowedTypes = ['application/pdf'];
  const maxSize = 50 * 1024 * 1024; // 50MB
  
  if (!allowedTypes.includes(file.type)) {
    throw new Error('PDF 파일만 업로드할 수 있습니다. 다른 형식의 파일은 지원하지 않습니다.');
  }
  
  if (file.size === 0) {
    throw new Error('빈 파일입니다. 올바른 PDF 파일을 선택해주세요.');
  }
  
  if (file.size > maxSize) {
    const fileSizeMB = (file.size / 1024 / 1024).toFixed(2);
    throw new Error(`파일 크기가 너무 큽니다. (${fileSizeMB}MB) 최대 50MB까지 지원합니다.`);
  }
  
  return true;
}

/**
 * PDF 파일을 로드합니다.
 */
export async function loadPDF(file: File): Promise<PDFDocument> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    return await PDFDocument.load(arrayBuffer);
  } catch (error) {
    if (error instanceof Error) {
      if (error.message.includes('Invalid PDF')) {
        throw new Error('손상된 PDF 파일입니다. 다른 PDF 파일을 시도해주세요.');
      }
      if (error.message.includes('Password')) {
        throw new Error('암호화된 PDF 파일입니다. 암호를 해제한 후 다시 시도해주세요.');
      }
      if (error.message.includes('Corrupted')) {
        throw new Error('손상된 PDF 파일입니다. 파일을 다시 확인해주세요.');
      }
    }
    throw new Error(`PDF 파일을 로드할 수 없습니다. 파일이 올바른 PDF 형식인지 확인해주세요.`);
  }
}

/**
 * PDF를 개별 페이지로 분할합니다.
 */
export async function splitPDFPages(
  pdfDoc: PDFDocument,
  onProgress?: (progress: number) => void
): Promise<Uint8Array[]> {
  const pageCount = pdfDoc.getPageCount();
  const pages: Uint8Array[] = [];

  if (pageCount === 0) {
    throw new Error('PDF 파일에 페이지가 없습니다.');
  }

  // 메모리 사용량 모니터링을 위한 배치 처리
  const batchSize = Math.min(10, pageCount); // 한 번에 처리할 페이지 수 제한
  
  for (let i = 0; i < pageCount; i += batchSize) {
    try {
      const batchEnd = Math.min(i + batchSize, pageCount);
      
      // 배치 단위로 페이지 처리
      for (let j = i; j < batchEnd; j++) {
        // 새 PDF 문서 생성
        const newPdf = await PDFDocument.create();
        
        // 원본 PDF에서 해당 페이지만 복사
        const [copiedPage] = await newPdf.copyPages(pdfDoc, [j]);
        newPdf.addPage(copiedPage);
        
        // PDF를 바이트 배열로 변환 (압축 옵션 적용)
        const pdfBytes = await newPdf.save({
          useObjectStreams: false, // 메모리 사용량 최적화
          addDefaultPage: false,
        });
        pages.push(pdfBytes);
        
        // 진행률 업데이트
        const progress = Math.round(((j + 1) / pageCount) * 100);
        onProgress?.(progress);
      }
      
      // 배치 처리 후 가비지 컬렉션 유도
      if (i + batchSize < pageCount) {
        await new Promise(resolve => setTimeout(resolve, 0));
      }
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('Memory') || error.message.includes('Out of memory')) {
          throw new Error('메모리 부족으로 인해 PDF 분할에 실패했습니다. 더 작은 파일을 시도해주세요.');
        }
        if (error.message.includes('Timeout')) {
          throw new Error('처리 시간이 초과되었습니다. 더 작은 파일을 시도해주세요.');
        }
      }
      throw new Error(`페이지 ${i + 1} 분할 중 오류가 발생했습니다. 다시 시도해주세요.`);
    }
  }

  return pages;
}

/**
 * 개별 페이지를 다운로드합니다.
 */
export function downloadPage(
  pageBytes: Uint8Array,
  fileName: string,
  pageNumber: number
): void {
  try {
    const blob = new Blob([pageBytes as BlobPart], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `${fileName.replace('.pdf', '')}_page_${pageNumber}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
  } catch {
    throw new Error('페이지 다운로드에 실패했습니다. 브라우저 설정을 확인해주세요.');
  }
}

/**
 * 모든 페이지를 ZIP 파일로 다운로드합니다.
 */
export async function downloadAllPagesAsZip(
  pages: Uint8Array[],
  fileName: string
): Promise<void> {
  try {
    const zip = new JSZip();
    
    // 배치 단위로 파일 추가하여 메모리 사용량 최적화
    const batchSize = 20;
    for (let i = 0; i < pages.length; i += batchSize) {
      const batchEnd = Math.min(i + batchSize, pages.length);
      
      for (let j = i; j < batchEnd; j++) {
        const pageFileName = `${fileName.replace('.pdf', '')}_page_${j + 1}.pdf`;
        zip.file(pageFileName, pages[j]);
      }
      
      // 배치 처리 후 잠시 대기하여 메모리 압박 완화
      if (i + batchSize < pages.length) {
        await new Promise(resolve => setTimeout(resolve, 10));
      }
    }
    
    // ZIP 파일 생성 시 압축 레벨 최적화
    const zipBlob = await zip.generateAsync({ 
      type: 'blob',
      compression: 'DEFLATE',
      compressionOptions: {
        level: 6 // 압축 레벨 최적화 (1-9, 6이 속도와 크기의 균형점)
      }
    });
    
    const url = URL.createObjectURL(zipBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `${fileName.replace('.pdf', '')}_pages.zip`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
  } catch (error) {
    if (error instanceof Error) {
      if (error.message.includes('Memory') || error.message.includes('Out of memory')) {
        throw new Error('메모리 부족으로 ZIP 파일 생성에 실패했습니다. 더 작은 파일을 시도해주세요.');
      }
      if (error.message.includes('Timeout')) {
        throw new Error('ZIP 파일 생성 시간이 초과되었습니다. 다시 시도해주세요.');
      }
    }
    throw new Error('ZIP 파일 생성에 실패했습니다. 다시 시도해주세요.');
  }
}