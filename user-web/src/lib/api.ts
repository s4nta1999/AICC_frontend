const API_BASE_URL = 'http://localhost:8080/api';

export interface Product {
  id: string;
  name: string;
  category: string;
  premium: number;
  short_description?: string;
  long_description?: string;
  min_age?: number;
  max_age?: number;
  tags?: string[];
  status: string;
}

export interface Application {
  id: string;
  status: string;
  submitted_at: string;
  created_at: string;
  product_name: string;
  product_category: string;
  premium: number;
}

export interface User {
  id: string;
  email: string;
  name?: string;
  created_at: string;
}

export interface ApplicationSubmit {
  userId: string;
  productId: string;
  checklistItems?: Array<{
    itemName: string;
    isCompleted: boolean;
    notes?: string;
  }>;
}

export interface ProductDocument {
  documentType: string;
  title: string;
  filePath: string;
  fileSize: number;
  versionDate: string;
}

// 상품 목록 조회
export async function fetchProducts(): Promise<Product[]> {
  const response = await fetch(`${API_BASE_URL}/user/products`);
  if (!response.ok) {
    throw new Error('상품 목록 조회 실패');
  }
  return response.json();
}

// 상품 상세 조회
export async function fetchProduct(id: string): Promise<Product> {
  const response = await fetch(`${API_BASE_URL}/user/products/${id}`);
  if (!response.ok) {
    throw new Error('상품 조회 실패');
  }
  return response.json();
}

// 상품 문서 목록 조회
export async function fetchProductDocuments(productId: string): Promise<ProductDocument[]> {
  const response = await fetch(`${API_BASE_URL}/files/documents/${productId}`);
  if (!response.ok) {
    throw new Error('상품 문서 목록 조회 실패');
  }
  return response.json();
}

// PDF 파일 URL 생성
export function getPdfUrl(productId: string, documentType: string): string {
  return `${API_BASE_URL}/files/pdf/${productId}/${documentType}`;
}

// 신청서 제출
export async function submitApplication(application: ApplicationSubmit): Promise<{success: boolean, applicationId: string, message: string}> {
  const response = await fetch(`${API_BASE_URL}/user/applications`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(application),
  });
  
  if (!response.ok) {
    throw new Error('신청서 제출 실패');
  }
  return response.json();
}

// 사용자 신청 내역 조회
export async function fetchUserApplications(userId: string): Promise<Application[]> {
  const response = await fetch(`${API_BASE_URL}/user/applications/${userId}`);
  if (!response.ok) {
    throw new Error('신청 내역 조회 실패');
  }
  return response.json();
}

// 사용자 생성
export async function createUser(email: string, name?: string): Promise<{success: boolean, userId: string, message: string}> {
  const response = await fetch(`${API_BASE_URL}/user/users`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, name }),
  });
  
  if (!response.ok) {
    throw new Error('사용자 생성 실패');
  }
  return response.json();
}

// 이메일로 사용자 조회
export async function getUserByEmail(email: string): Promise<User> {
  const response = await fetch(`${API_BASE_URL}/user/users/${encodeURIComponent(email)}`);
  if (!response.ok) {
    throw new Error('사용자 조회 실패');
  }
  return response.json();
}

// RAG 쿼리
export async function queryRAG(query: string, productId?: string): Promise<{response: string, sources?: unknown[]}> {
  const response = await fetch(`${API_BASE_URL}/rag/query`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query, productId }),
  });
  
  if (!response.ok) {
    throw new Error('RAG 쿼리 실패');
  }
  return response.json();
}
