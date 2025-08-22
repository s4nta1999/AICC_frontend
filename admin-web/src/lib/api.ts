const API_BASE_URL = 'http://localhost:8080/api';

export interface DashboardStats {
  totalApplications: number;
  pendingApplications: number;
  approvedApplications: number;
  rejectedApplications: number;
}

export interface Application {
  id: string;
  product_name: string;
  category: string;
  applicant_name: string;
  applicant_email: string;
  applicant_phone: string;
  coverage_amount: number;
  premium_amount: number;
  payment_method: string;
  application_status: string;
  application_date: string;
  review_date?: string;
  reviewer_id?: string;
  review_comments?: string;
  rejection_reason?: string;
  contract_number?: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  premium: number;
  status: string;
  created_at: string;
  brochure_file?: string;
  terms_file?: string;
  description?: string;
  short_description?: string;
  long_description?: string;
  min_age?: number;
  max_age?: number;
  tags?: string[];
}

export interface ProductDocument {
  documenttype: string;
  title: string;
  filepath: string;
  filesize: number;
  versiondate: string;
}

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const response = await fetch(`${API_BASE_URL}/applications/admin/stats`);
  if (!response.ok) {
    throw new Error('대시보드 통계 조회 실패');
  }
  const data = await response.json();
  // API 응답 필드명을 프론트엔드 인터페이스에 맞게 변환
  return {
    totalApplications: data.total_applications,
    pendingApplications: data.pending_applications,
    approvedApplications: data.approved_applications,
    rejectedApplications: data.rejected_applications
  };
}

export async function fetchApplications(limit = 10, offset = 0, status?: string): Promise<Application[]> {
  const params = new URLSearchParams({
    limit: limit.toString(),
    offset: offset.toString(),
  });
  
  if (status) {
    params.append('status', status);
  }
  
  const response = await fetch(`${API_BASE_URL}/applications/admin/list?${params}`);
  if (!response.ok) {
    throw new Error('신청 목록 조회 실패');
  }
  return response.json();
}

export async function fetchProducts(): Promise<Product[]> {
  const response = await fetch(`${API_BASE_URL}/admin/products`);
  if (!response.ok) {
    throw new Error('상품 목록 조회 실패');
  }
  return response.json();
}

export async function fetchProduct(id: string): Promise<Product> {
  const response = await fetch(`${API_BASE_URL}/admin/products/${id}`);
  if (!response.ok) {
    throw new Error('상품 조회 실패');
  }
  return response.json();
}

export async function fetchProductDocuments(productId: string): Promise<ProductDocument[]> {
  const response = await fetch(`${API_BASE_URL}/files/documents/${productId}`);
  if (!response.ok) {
    throw new Error('상품 문서 목록 조회 실패');
  }
  return response.json();
}

export function getPdfUrl(productId: string, documentType: string): string {
  return `${API_BASE_URL}/files/pdf/${productId}/${documentType}`;
}

// PDF 삭제 기능들
export async function deleteProductDocument(productId: string, documentType: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/admin/products/${productId}/documents/${documentType}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('문서 삭제 실패');
  }
}

export async function deleteAllProductDocuments(productId: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/admin/products/${productId}/documents`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('모든 문서 삭제 실패');
  }
}

export async function clearAllPdfData(): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/admin/clear-pdf-data`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('PDF 데이터 삭제 실패');
  }
}

// 상품 삭제
export async function deleteProduct(productId: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/admin/products/${productId}/delete`, {
    method: 'POST',
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || '상품 삭제 실패');
  }
}
