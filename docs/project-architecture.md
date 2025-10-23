---
alwaysApply: true
description: PDF Splitter 프로젝트 아키텍처 가이드
---

# PDF Splitter 프로젝트 아키텍처

## 프로젝트 개요
PDF Splitter는 Next.js 15 기반의 웹 애플리케이션으로, PDF 파일을 개별 페이지로 분할하여 다운로드할 수 있는 도구입니다. 사용자는 PDF 파일을 업로드하고, 원하는 페이지만 선택하여 다운로드하거나 전체 페이지를 ZIP 파일로 다운로드할 수 있습니다.

## 기술 스택
- **프레임워크**: Next.js 15.5.6 (App Router, Turbopack 지원)
- **언어**: TypeScript 5
- **UI 라이브러리**: Radix UI + Tailwind CSS 4 (shadcn/ui 기반)
- **PDF 처리**: pdf-lib 1.17.1
- **ZIP 압축**: JSZip 3.10.1
- **알림 시스템**: Sonner 2.0.7
- **상태 관리**: React 19.1.0 (useState)
- **아이콘**: Lucide React 0.546.0
- **폰트**: Geist Sans, Geist Mono (next/font/google)
- **테마**: next-themes 0.4.6 (다크 모드 지원)
- **애니메이션**: Framer Motion 12.23.24
- **파티클 효과**: @tsparticles/react 3.0.0

## 프로젝트 구조

### 핵심 디렉토리
```
pdf-splitter/
├── app/                    # Next.js App Router
│   ├── layout.tsx          # 루트 레이아웃 (폰트 설정, 테마 프로바이더, Sonner)
│   ├── page.tsx           # 메인 페이지 (홈 컴포넌트, 테마 토글)
│   ├── globals.css        # 전역 스타일 (다크모드 변수, Tailwind CSS 4)
│   └── favicon.ico        # 파비콘
├── components/            # 재사용 가능한 컴포넌트
│   ├── file-upload.tsx    # 파일 업로드 컴포넌트 (드래그앤드롭, 검증)
│   ├── pdf-processor.tsx  # PDF 처리 및 결과 표시 (진행률, 에러 처리)
│   ├── page-selector.tsx # 페이지 선택 및 다운로드 UI (썸네일 그리드)
│   ├── theme-provider.tsx # 테마 프로바이더 (next-themes)
│   ├── theme-toggle.tsx  # 다크모드 토글 버튼 (Sun/Moon 아이콘)
│   └── ui/               # 기본 UI 컴포넌트 (shadcn/ui)
│       ├── button.tsx     # 버튼 컴포넌트
│       ├── card.tsx       # 카드 컴포넌트
│       ├── checkbox.tsx   # 체크박스 컴포넌트
│       ├── input.tsx      # 입력 컴포넌트
│       ├── progress.tsx   # 진행률 컴포넌트
│       └── sonner.tsx     # Toast 알림 컴포넌트
├── lib/                  # 유틸리티 함수
│   ├── pdf-utils.ts      # PDF 처리 로직 (분할, 다운로드, 검증)
│   └── utils.ts          # 공통 유틸리티 (cn 함수)
├── types/                # TypeScript 타입 정의
│   └── index.ts          # 프로젝트 타입들 (PDFInfo, ProcessingState 등)
├── docs/                 # 프로젝트 문서
│   └── project-architecture.md # 아키텍처 가이드
├── public/               # 정적 자산
│   ├── file.svg          # 파일 아이콘
│   ├── globe.svg         # 글로브 아이콘
│   ├── next.svg          # Next.js 로고
│   ├── vercel.svg        # Vercel 로고
│   └── window.svg        # 윈도우 아이콘
├── components.json       # shadcn/ui 설정
├── eslint.config.mjs     # ESLint 설정
├── next.config.ts        # Next.js 설정 (Turbopack)
├── package.json          # 의존성 및 스크립트
├── postcss.config.mjs    # PostCSS 설정
├── tailwind.config.js    # Tailwind CSS 설정
├── tsconfig.json         # TypeScript 설정
└── README.md             # 프로젝트 설명서
```

## 주요 컴포넌트 아키텍처

### 1. 메인 페이지 ([app/page.tsx](mdc:pdf-splitter/app/page.tsx))
- **역할**: 애플리케이션의 진입점 및 전체 상태 관리
- **상태 관리**: 
  - `pdfInfo`: 업로드된 PDF 정보 (파일명, 크기, 페이지 수, 수정일)
  - `processingState`: 처리 상태 및 진행률 ('idle' | 'uploading' | 'processing' | 'completed' | 'error')
  - `splitResult`: 분할된 PDF 페이지 데이터 (Uint8Array[] 배열)
  - `originalFile`: 원본 PDF 파일 객체
- **주요 기능**:
  - **Full Page 디자인**: Navbar와 Footer 제거로 전체 화면 활용
  - **모바일 최적화**: 터치 인터랙션과 반응형 디자인에 최적화
  - **단순화된 워크플로우**: 첫 화면에 드래그앤드롭만 표시
  - **자동 처리**: 파일 선택 즉시 PDF 분할 처리 시작
  - **다크모드 지원**: 고정 테마 토글 버튼으로 라이트/다크 모드 전환
  - PDF 메타데이터 로드 및 표시
  - PDF 분할 처리 (배치 처리로 메모리 최적화)
  - 선택적 페이지 다운로드 (개별 PDF 파일)
  - 전체 페이지 ZIP 다운로드
  - Toast 알림 시스템 (성공/에러 메시지)
  - 대용량 파일 처리 시 사용자 안내 (30MB 이상)
  - 반응형 UI (모바일/데스크톱 지원)
  - **새 파일 업로드**: 처리 완료 후 새 파일 업로드 기능
  - **에러 처리**: 구체적인 에러 메시지 (파일 타입, 크기, 손상된 파일)
  - **메모리 최적화**: 배치 처리로 대용량 파일 지원

### 2. 파일 업로드 컴포넌트 ([components/file-upload.tsx](mdc:pdf-splitter/components/file-upload.tsx))
- **역할**: PDF 파일 업로드 및 검증 (첫 화면 최적화)
- **상태 관리**:
  - `isDragOver`: 드래그 상태 관리
  - `selectedFile`: 선택된 파일 정보
  - `error`: 에러 메시지 상태
- **기능**:
  - **대형 업로드 영역**: 더 큰 드래그앤드롭 영역과 시각적 피드백
  - 드래그 앤 드롭 지원 (키보드 접근성 포함)
  - 파일 타입 및 크기 검증 (최대 50MB)
  - PDF 정보 추출 및 전달 (loadPDFInfo 함수 사용)
  - 실시간 에러 처리 및 사용자 피드백
  - 선택된 파일 정보 표시 (파일명, 크기)
  - 파일 제거 기능
  - **향상된 UI**: 더 큰 아이콘, 개선된 레이아웃
  - 반응형 UI (모바일/데스크톱)
  - 접근성 지원 (ARIA 라벨, 키보드 네비게이션)
  - **에러 분류**: 파일 타입, 크기, 빈 파일 등 구체적 에러 메시지
  - **파일 검증**: validatePDFFile 함수로 사전 검증

### 3. PDF 처리 컴포넌트 ([components/pdf-processor.tsx](mdc:pdf-splitter/components/pdf-processor.tsx))
- **역할**: PDF 처리 상태 관리 및 결과 표시 (단계별 UI)
- **Props**:
  - `pdfInfo`: PDF 메타데이터 정보
  - `processingState`: 처리 상태 및 진행률
  - `splitResult`: 분할된 페이지 데이터
  - `onDownloadSelectedPages`: 선택된 페이지 다운로드 콜백
  - `onDownloadAllAsZip`: 전체 ZIP 다운로드 콜백
  - `onReset`: 새 파일 업로드 콜백
- **기능**:
  - **처리 중 UI**: 진행률 표시 및 상태 메시지 (중앙 정렬)
  - **에러 상태 UI**: 에러 메시지 및 다시 시도 버튼
  - **완료 상태 UI**: 분할 완료 정보 및 썸네일 그리드 표시
  - PDF 메타데이터 표시 (파일명, 크기, 페이지 수, 수정일)
  - 실시간 처리 진행률 표시 (Progress 컴포넌트)
  - 완료 후 페이지 선택 UI 제공 (PageSelector 컴포넌트 통합)
  - **새 파일 업로드**: "새 파일" 버튼으로 초기화
  - 반응형 그리드 레이아웃 (모바일/데스크톱)
  - 접근성 지원 (ARIA 라벨, 상태 알림)
  - **상태별 UI**: 처리 중, 에러, 완료 상태에 따른 다른 UI 제공
  - **진행률 표시**: 실시간 진행률 업데이트 및 시각적 피드백

### 4. 페이지 선택 컴포넌트 ([components/page-selector.tsx](mdc:pdf-splitter/components/page-selector.tsx))
- **역할**: 분할된 페이지 썸네일 그리드 및 다운로드 관리
- **상태 관리**:
  - `selectedPages`: 선택된 페이지 인덱스 Set
- **Props**:
  - `pages`: 분할된 페이지 데이터 (Uint8Array[])
  - `fileName`: 원본 파일명
  - `onDownloadSelected`: 선택된 페이지 다운로드 콜백
  - `onDownloadAllAsZip`: 전체 ZIP 다운로드 콜백
- **기능**:
  - **썸네일 그리드**: 분할된 모든 페이지를 반응형 그리드로 표시 (2-8열)
  - **개별 다운로드**: 호버 시 개별 페이지 다운로드 버튼 표시
  - 개별 페이지 선택 (체크박스 + 클릭)
  - 전체 선택/해제 기능 (부분 선택 상태 표시)
  - 선택된 페이지만 개별 PDF로 다운로드
  - 전체 페이지 ZIP 다운로드
  - **선택 상태 표시**: 선택된 개수/전체 개수 실시간 표시
  - **향상된 UI**: 더 큰 썸네일, 개선된 레이아웃
  - **다크모드 지원**: 다크모드에서 적절한 색상과 대비 유지
  - 키보드 접근성 지원 (Enter, Space 키)
  - 반응형 UI (모바일/데스크톱)
  - Toast 알림 (성공/에러 메시지)
  - **부분 선택 상태**: 전체 선택/부분 선택/선택 해제 상태 구분
  - **즉시 다운로드**: 개별 페이지 호버 시 즉시 다운로드 가능

### 5. 테마 관리 컴포넌트
- **ThemeProvider ([components/theme-provider.tsx](mdc:pdf-splitter/components/theme-provider.tsx))**:
  - next-themes를 사용한 테마 프로바이더 래퍼
  - 시스템 테마 자동 감지 및 테마 전환 관리
  - 클래스 기반 테마 전환 지원

- **ThemeToggle ([components/theme-toggle.tsx](mdc:pdf-splitter/components/theme-toggle.tsx))**:
  - 라이트/다크 모드 토글 버튼
  - Sun/Moon 아이콘으로 현재 테마 상태 표시
  - 접근성 지원 (ARIA 라벨, 키보드 네비게이션)
  - hydration 에러 방지를 위한 마운트 상태 관리
  - **고정 위치**: 우측 상단 고정 위치로 항상 접근 가능
  - **시각적 피드백**: 현재 테마에 따른 아이콘 변경

### 6. PDF 유틸리티 ([lib/pdf-utils.ts](mdc:pdf-splitter/lib/pdf-utils.ts))
- **역할**: PDF 처리 핵심 로직 및 메모리 최적화
- **주요 함수**:
  - `loadPDFInfo(file: File)`: PDF 메타데이터 추출 (파일명, 크기, 페이지 수, 수정일)
  - `validatePDFFile(file: File)`: 파일 유효성 검사 (타입, 크기, 빈 파일 체크)
  - `loadPDF(file: File)`: PDF 문서 로드 (에러 처리 포함)
  - `splitPDFPages(pdfDoc, onProgress?)`: PDF를 개별 페이지로 분할 (배치 처리, 메모리 최적화)
  - `downloadPage(pageBytes, fileName, pageNumber)`: 개별 페이지 다운로드
  - `downloadAllPagesAsZip(pages, fileName)`: 모든 페이지를 ZIP으로 다운로드 (압축 최적화)
- **최적화 기능**:
  - 배치 처리로 메모리 사용량 최적화 (10페이지씩 처리)
  - 가비지 컬렉션 유도 (setTimeout 사용)
  - 압축 레벨 최적화 (DEFLATE level 6)
  - 에러 처리 (메모리 부족, 타임아웃, 손상된 파일)
  - 진행률 콜백 지원
  - **에러 분류**: 손상된 PDF, 암호화된 PDF, 메모리 부족 등 구체적 에러 처리
  - **메모리 관리**: 배치 처리로 대용량 파일 지원 (최대 50MB)
  - **압축 최적화**: ZIP 파일 생성 시 DEFLATE level 6으로 속도와 크기 균형

## 타입 시스템 ([types/index.ts](mdc:pdf-splitter/types/index.ts))

### 핵심 인터페이스
```typescript
interface PDFInfo {
  name: string;           // 파일명
  size: number;           // 파일 크기 (바이트)
  pageCount: number;      // 페이지 수
  lastModified: Date;     // 수정일
}

interface ProcessingState {
  status: 'idle' | 'uploading' | 'processing' | 'completed' | 'error';
  progress: number;       // 진행률 (0-100)
  message?: string;       // 에러 메시지
}

interface SplitResult {
  pages: Uint8Array[];    // 분할된 페이지 데이터 배열
  fileName: string;       // 원본 파일명
}

interface PDFProcessorProps {
  onFileSelect: (file: File) => void;
  onProcessingComplete: (pages: Blob[]) => void;
  processingState: ProcessingState;
}
```

### 타입 시스템 특징
- **타입 안전성**: 모든 컴포넌트와 함수에 TypeScript 타입 적용
- **인터페이스 기반**: 명확한 데이터 구조 정의
- **옵셔널 속성**: 선택적 속성으로 유연성 제공
- **유니온 타입**: 상태 관리에 유니온 타입 활용
- **제네릭 지원**: 재사용 가능한 타입 정의

## 데이터 플로우

1. **파일 업로드**: 사용자가 PDF 파일을 드래그하거나 클릭하여 선택
2. **자동 처리 시작**: 파일 선택 즉시 PDF 분할 처리 자동 시작
3. **파일 검증**: `validatePDFFile()` 함수로 타입, 크기, 빈 파일 체크
4. **정보 추출**: `loadPDFInfo()` 함수로 PDF 메타데이터 로드
5. **PDF 로드**: `loadPDF()` 함수로 PDF 문서 로드
6. **분할 처리**: `splitPDFPages()` 함수로 배치 처리 (10페이지씩)
7. **진행률 표시**: 실시간 진행률 업데이트 (Progress 컴포넌트)
8. **분할 완료**: 모든 페이지가 개별 PDF로 분할됨 (Uint8Array[] 배열)
9. **썸네일 그리드**: PageSelector 컴포넌트로 썸네일 그리드 표시
10. **페이지 선택**: 원하는 페이지들 선택 (체크박스 + 클릭)
11. **다운로드**: 
    - 선택된 페이지만 개별 PDF로 다운로드 (`downloadPage()`)
    - 전체 페이지를 ZIP 파일로 다운로드 (`downloadAllPagesAsZip()`)
    - 개별 페이지 호버 시 즉시 다운로드 가능
12. **새 파일**: "새 파일" 버튼으로 초기화 및 새 파일 업로드

### 데이터 플로우 특징
- **자동화**: 파일 선택 즉시 자동 처리 시작
- **실시간 피드백**: 진행률 표시 및 상태 업데이트
- **에러 처리**: 각 단계별 에러 처리 및 사용자 알림
- **메모리 최적화**: 배치 처리로 메모리 사용량 최적화
- **사용자 경험**: 직관적인 워크플로우와 시각적 피드백

## UI/UX 설계

### 디자인 시스템
- **색상**: 그라데이션 배경 (라이트: blue-50 to indigo-100, 다크: gray-900 to gray-800)
- **Full Page 레이아웃**: 전체 화면을 활용한 몰입형 디자인
- **모바일 최적화**: 터치 친화적 인터페이스와 반응형 그리드
- **다크 모드**: next-themes로 완전 지원
  - 시스템 테마 자동 감지
  - 수동 테마 토글 (라이트/다크 모드)
  - CSS 변수 기반 테마 전환
  - 모든 컴포넌트에 다크모드 스타일 적용
- **반응형**: 모바일 우선 디자인 (sm, md, lg, xl, 2xl 브레이크포인트)
- **접근성**: Radix UI 기반 접근 가능한 컴포넌트 (ARIA 라벨, 키보드 네비게이션)
- **폰트**: Geist Sans, Geist Mono (next/font/google)
- **Tailwind CSS 4**: 최신 Tailwind CSS 4 사용
- **shadcn/ui**: 일관된 UI 컴포넌트 시스템
- **애니메이션**: Framer Motion으로 부드러운 전환 효과

### 사용자 경험
- **Full Page 디자인**: Navbar와 Footer 제거로 전체 화면 활용
- **모바일 최적화**: 터치 인터랙션과 반응형 디자인에 최적화
- **단순화된 워크플로우**: 첫 화면에 드래그앤드롭만 표시
- **자동 처리**: 파일 선택 즉시 자동으로 PDF 분할 시작
- **직관적인 인터페이스**: 드래그 앤 드롭 + 클릭 업로드
- **테마 전환**: 우측 상단 고정 테마 토글 버튼으로 라이트/다크 모드 전환
- **실시간 피드백**: 진행률 표시, Toast 알림, 상태 메시지
- **썸네일 그리드**: 분할된 페이지를 시각적으로 표시
- **개별 다운로드**: 호버 시 개별 페이지 다운로드 버튼
- **에러 처리**: 명확한 에러 메시지 (파일 타입, 크기, 손상된 파일)
- **페이지 선택**: 반응형 그리드 레이아웃 (2-8열)
- **선택적 다운로드**: 개별 PDF 또는 ZIP 파일
- **전체 선택/해제**: 부분 선택 상태 표시
- **새 파일 업로드**: 처리 완료 후 새 파일 업로드 가능
- **대용량 파일 지원**: 30MB 이상 파일 처리 시 안내 메시지
- **접근성**: ARIA 라벨, 키보드 네비게이션, 스크린 리더 지원
- **성능**: 배치 처리로 메모리 사용량 최적화

## 개발 가이드라인

### 컴포넌트 설계 원칙
1. **단일 책임**: 각 컴포넌트는 하나의 명확한 역할
2. **재사용성**: UI 컴포넌트는 재사용 가능하도록 설계 (shadcn/ui 기반)
3. **타입 안전성**: 모든 props와 상태에 TypeScript 타입 적용
4. **에러 처리**: 사용자 친화적인 에러 메시지 제공
5. **접근성**: ARIA 라벨, 키보드 네비게이션, 스크린 리더 지원
6. **반응형**: 모바일 우선 디자인 (Tailwind CSS 브레이크포인트)
7. **성능**: 메모리 최적화 및 배치 처리
8. **사용자 경험**: 직관적인 인터페이스와 실시간 피드백

### 파일 구조 규칙
- **컴포넌트**: `components/` 디렉토리에 위치
- **유틸리티**: `lib/` 디렉토리에 위치 (pdf-utils.ts, utils.ts)
- **타입 정의**: `types/` 디렉토리에 중앙화
- **UI 컴포넌트**: `components/ui/`에 분리 (shadcn/ui)
- **페이지**: `app/` 디렉토리 (Next.js App Router)
- **정적 자산**: `public/` 디렉토리
- **문서**: `docs/` 디렉토리에 프로젝트 문서
- **설정 파일**: 루트 디렉토리에 설정 파일들

### 상태 관리 패턴
- **로컬 상태**: `useState` 사용 (각 컴포넌트별)
- **전역 상태**: 상위 컴포넌트에서 관리 (page.tsx)
- **상태 전달**: 콜백 함수를 통해 props로 전달
- **에러 상태**: 각 컴포넌트에서 로컬 관리
- **진행률**: 실시간 콜백으로 업데이트
- **타입 안전성**: 모든 상태에 TypeScript 타입 적용
- **에러 처리**: 구체적인 에러 메시지와 상태 관리

## 핵심 기능 구현

### PDF 분할 기능
- **분할 로직**: `splitPDFPages()` 함수로 각 페이지를 독립적인 PDF로 분할
- **배치 처리**: 10페이지씩 처리하여 메모리 사용량 최적화
- **진행률 추적**: 실시간 진행률 콜백으로 사용자 피드백 제공
- **메모리 관리**: 가비지 컬렉션 유도 (setTimeout 사용)
- **에러 처리**: 메모리 부족, 타임아웃, 손상된 파일 처리
- **압축 최적화**: PDF 저장 시 압축 옵션 적용
- **대용량 파일 지원**: 50MB까지 지원 (30MB 이상 시 안내 메시지)

### 페이지 선택 시스템
- **썸네일 그리드**: 2-8열 그리드로 모든 페이지를 썸네일로 표시 (모바일/데스크톱)
- **개별 다운로드**: 호버 시 개별 페이지 다운로드 버튼 표시
- **체크박스 선택**: 개별 페이지 선택/해제 (클릭 + 키보드)
- **전체 선택**: 한 번에 모든 페이지 선택/해제 (부분 선택 상태 표시)
- **선택 상태 관리**: Set 자료구조로 효율적인 선택 상태 관리
- **선택 상태 표시**: 선택된 개수/전체 개수 실시간 표시
- **향상된 UI**: 더 큰 썸네일, 개선된 레이아웃
- **접근성**: ARIA 라벨, 키보드 네비게이션 지원
- **부분 선택 상태**: 전체 선택/부분 선택/선택 해제 상태 구분
- **즉시 다운로드**: 개별 페이지 호버 시 즉시 다운로드 가능

### 다운로드 시스템
- **개별 다운로드**: 선택된 페이지만 개별 PDF로 다운로드 (`downloadPage()`)
- **즉시 다운로드**: 호버 시 개별 페이지 즉시 다운로드 가능
- **ZIP 다운로드**: 모든 페이지를 ZIP 파일로 압축 (`downloadAllPagesAsZip()`)
- **파일명 생성**: 원본 파일명 + 페이지 번호로 자동 파일명 생성
- **압축 최적화**: DEFLATE level 6으로 속도와 크기 균형
- **배치 처리**: 20페이지씩 ZIP에 추가하여 메모리 최적화
- **에러 처리**: 다운로드 실패 시 사용자 알림
- **메모리 관리**: ZIP 생성 시 메모리 사용량 최적화

### 알림 시스템
- **Toast 알림**: Sonner 라이브러리로 사용자 피드백 제공
- **성공/에러 메시지**: 각 작업의 결과를 명확히 알림
- **진행률 표시**: 실시간 처리 상태 업데이트
- **대용량 파일 안내**: 30MB 이상 파일 처리 시 안내 메시지
- **에러 분류**: 파일 타입, 크기, 손상, 메모리 부족 등 구체적 에러 메시지
- **접근성**: 스크린 리더를 위한 알림 지원
- **시각적 피드백**: 성공, 에러, 정보 등 다양한 알림 타입

### 다크모드 시스템
- **테마 관리**: next-themes를 사용한 테마 상태 관리
  - 시스템 테마 자동 감지 (`defaultTheme="system"`)
  - 수동 테마 토글 (라이트/다크 모드)
  - 테마 설정 지속성 (브라우저 로컬 스토리지)
- **CSS 변수**: 다크모드 전용 CSS 변수 정의
  - `--background`, `--foreground`, `--card`, `--border` 등
  - 라이트/다크 모드별 색상 값 설정
- **컴포넌트 스타일링**: 모든 컴포넌트에 다크모드 스타일 적용
  - 그라데이션 배경 (라이트: blue-50 to indigo-100, 다크: gray-900 to gray-800)
  - 텍스트 색상 (라이트: gray-900, 다크: white)
  - 카드 배경 및 테두리 색상
  - 호버 상태 및 포커스 상태 스타일
- **접근성**: 다크모드에서도 적절한 색상 대비 유지
- **테마 토글**: 직관적인 Sun/Moon 아이콘으로 현재 테마 상태 표시
- **Tailwind CSS 4**: 최신 Tailwind CSS 4의 다크모드 지원
- **시각적 피드백**: 테마 전환 시 부드러운 애니메이션

### Full Page 디자인 시스템
- **레이아웃**: 전체 화면을 활용한 몰입형 디자인
  - Navbar와 Footer 제거로 콘텐츠에 집중
  - 중앙 정렬된 레이아웃으로 균형감 있는 UI
  - 더 큰 컨테이너 (max-w-6xl)로 넓은 화면 활용
- **모바일 최적화**: 터치 친화적 인터페이스
  - 뷰포트 설정으로 모바일 확대/축소 제어
  - 더 큰 터치 영역과 버튼 크기
  - 향상된 시각적 피드백과 애니메이션
- **반응형 그리드**: 화면 크기별 최적화
  - 모바일: 2열, 태블릿: 3-4열, 데스크톱: 최대 8열
  - 더 큰 패딩과 간격으로 여백감 향상
  - 확장된 브레이크포인트 (2xl 포함)
- **테마 토글**: 고정 위치에 백드롭 블러 효과
  - 우측 상단 고정 위치로 항상 접근 가능
  - 반투명 배경과 테두리로 가시성 향상
- **성능**: Turbopack을 사용한 빠른 개발 및 빌드
- **접근성**: 전체 화면에서도 접근성 유지
