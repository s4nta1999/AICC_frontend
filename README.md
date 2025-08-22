# AICC (AI Insurance Chatbot & Consultation) - Frontend

## 📋 프로젝트 개요

AICC 프론트엔드는 AI 기반 보험 상담 챗봇 시스템의 사용자 인터페이스입니다. 사용자 웹과 관리자 웹으로 구성되어 있으며, Next.js 15와 TypeScript를 기반으로 구축되었습니다.

## 🏗️ 프로젝트 구조

```
front/
├── user-web/          # 사용자 웹 (Port: 3001)
│   ├── src/app/       # Next.js App Router
│   ├── src/lib/       # 유틸리티 및 API
│   └── package.json   # 의존성
└── admin-web/         # 관리자 웹 (Port: 3000)
    ├── src/app/       # Next.js App Router
    ├── src/lib/       # 유틸리티 및 API
    └── package.json   # 의존성
```

## 🚀 주요 기능

### 사용자 웹 (user-web)
- **AI 챗봇 상담**: 전문 에이전트와의 대화형 상담
- **상품 조회**: 카테고리별 보험 상품 탐색
- **상품 상세**: 상품 정보 및 PDF 문서 확인
- **온라인 가입**: 보험 가입 신청서 작성 및 제출
- **신청 내역**: 개인 신청서 상태 조회

### 관리자 웹 (admin-web)
- **상품 관리**: 보험 상품 등록 및 관리
- **PDF 업로드**: 상품 PDF 문서 업로드 및 처리
- **신청서 관리**: 사용자 신청서 승인/거절 처리
- **대시보드**: 시스템 현황 및 통계 확인

## 🛠️ 기술 스택

### Frontend Framework
- **Next.js 15** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **React Hooks**

### 주요 라이브러리
- **React**: UI 컴포넌트
- **Next.js**: SSR, 라우팅, API
- **Tailwind CSS**: 스타일링
- **TypeScript**: 타입 안정성

### 개발 도구
- **ESLint**: 코드 품질
- **Turbopack**: 빠른 개발 서버
- **PostCSS**: CSS 처리

## 📁 상세 구조

### 사용자 웹 (user-web)
```
src/app/
├── page.tsx                    # 메인 페이지
├── chat/                       # AI 챗봇 상담
│   └── page.tsx
├── products/                   # 상품 목록 및 상세
│   ├── page.tsx
│   └── [id]/
│       ├── page.tsx
│       └── apply/
│           └── page.tsx
├── apply/                      # 가입 신청
│   ├── page.tsx
│   └── [productId]/
│       └── page.tsx
├── login/                      # 로그인
│   └── page.tsx
├── register/                   # 회원가입
│   └── page.tsx
└── my-applications/            # 신청 내역
    └── page.tsx
```

### 관리자 웹 (admin-web)
```
src/app/
├── page.tsx                    # 대시보드
├── products/                   # 상품 관리
│   ├── page.tsx
│   ├── new/
│   │   └── page.tsx
│   └── [id]/
│       └── page.tsx
└── applications/               # 신청서 관리
    ├── page.tsx
    └── [id]/
        └── page.tsx
```

## 🚀 설치 및 실행

### 사전 요구사항
- Node.js 18+
- npm 또는 yarn

### 1. 사용자 웹 실행
```bash
cd front/user-web
npm install
npm run dev
# http://localhost:3001
```

### 2. 관리자 웹 실행
```bash
cd front/admin-web
npm install
npm run dev
# http://localhost:3000
```

### 3. 빌드
```bash
# 사용자 웹 빌드
cd front/user-web
npm run build

# 관리자 웹 빌드
cd front/admin-web
npm run build
```

## 🎨 UI/UX 특징

### 디자인 시스템
- **반응형 디자인**: 모바일, 태블릿, 데스크톱 지원
- **다크/라이트 모드**: 사용자 선호도에 따른 테마
- **접근성**: WCAG 2.1 AA 준수

### 사용자 경험
- **직관적인 네비게이션**: 명확한 메뉴 구조
- **실시간 피드백**: 로딩 상태 및 에러 처리
- **접근성**: 키보드 네비게이션 지원

## 🔧 주요 컴포넌트

### 공통 컴포넌트
- **Header**: 네비게이션 및 사용자 메뉴
- **Footer**: 링크 및 정보
- **Loading**: 로딩 스피너
- **ErrorBoundary**: 에러 처리

### 사용자 웹 컴포넌트
- **ChatInterface**: AI 챗봇 대화 인터페이스
- **ProductCard**: 상품 정보 카드
- **ApplicationForm**: 가입 신청서 폼
- **ProductDetail**: 상품 상세 정보

### 관리자 웹 컴포넌트
- **Dashboard**: 통계 및 현황 대시보드
- **ProductManager**: 상품 등록/수정
- **ApplicationManager**: 신청서 관리
- **FileUpload**: PDF 파일 업로드

## 🔌 API 연동

### 백엔드 API
- **Java Backend**: `http://localhost:8080/api`
- **Python RAG API**: `http://localhost:8003`

### 주요 API 엔드포인트
```typescript
// 상품 관련
GET /api/user/products          // 상품 목록
GET /api/user/products/{id}     // 상품 상세

// 신청서 관련
POST /api/user/applications     // 신청서 제출
GET /api/user/applications      // 신청 내역

// 챗봇 관련
POST /rag/specialized-agents-query  // AI 질의
GET /rag/conversation-cards         // 대화 카드

// 관리자 관련
GET /api/admin/applications     // 신청서 관리
POST /api/admin/products        // 상품 등록
```

## 🎯 주요 페이지

### 사용자 웹
1. **메인 페이지**: 상품 소개 및 챗봇 시작
2. **챗봇 상담**: AI와의 대화형 상담
3. **상품 목록**: 카테고리별 상품 탐색
4. **상품 상세**: 상품 정보 및 가입 신청
5. **가입 신청**: 온라인 신청서 작성
6. **신청 내역**: 개인 신청서 상태 확인

### 관리자 웹
1. **대시보드**: 시스템 현황 및 통계
2. **상품 관리**: 상품 등록 및 PDF 업로드
3. **신청서 관리**: 사용자 신청서 처리
4. **상품 상세**: 상품 정보 수정

## 🔒 보안

### 인증 및 권한
- **JWT 토큰**: 사용자 인증
- **세션 관리**: 안전한 세션 처리
- **권한 분리**: 사용자/관리자 권한 구분

### 데이터 보호
- **입력 검증**: 클라이언트/서버 양쪽 검증
- **XSS 방지**: 안전한 데이터 렌더링
- **CSRF 보호**: 토큰 기반 보호

## 📱 반응형 디자인

### 브레이크포인트
- **Mobile**: 320px - 768px
- **Tablet**: 768px - 1024px
- **Desktop**: 1024px+

### 모바일 최적화
- **터치 친화적**: 터치 타겟 크기 최적화
- **성능 최적화**: 이미지 최적화 및 지연 로딩
- **오프라인 지원**: PWA 기능 준비

## 🚀 성능 최적화

### 로딩 최적화
- **코드 스플리팅**: 페이지별 번들 분리
- **이미지 최적화**: Next.js Image 컴포넌트
- **캐싱**: 브라우저 캐싱 전략

### SEO 최적화
- **메타 태그**: 동적 메타 태그 생성
- **구조화 데이터**: JSON-LD 스키마
- **사이트맵**: 자동 사이트맵 생성

## 🧪 테스트

### 테스트 환경
- **Unit Test**: Jest + React Testing Library
- **E2E Test**: Playwright
- **Type Check**: TypeScript 컴파일러

### 테스트 실행
```bash
# 단위 테스트
npm run test

# E2E 테스트
npm run test:e2e

# 타입 체크
npm run type-check
```

## 📦 배포

### 빌드 최적화
- **Tree Shaking**: 사용하지 않는 코드 제거
- **Minification**: 코드 압축
- **Bundle Analysis**: 번들 크기 분석

### 배포 환경
- **Development**: `npm run dev`
- **Production**: `npm run build && npm start`
- **Docker**: 컨테이너화 지원

## 🤝 기여

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 라이선스

이 프로젝트는 MIT 라이선스 하에 배포됩니다.

## 📞 문의

프로젝트에 대한 문의사항이 있으시면 이슈를 생성해주세요.
