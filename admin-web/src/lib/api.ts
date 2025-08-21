const API_BASE_URL = 'http://localhost:8080/api';

export interface DashboardStats {
  totalApplications: number;
  pendingApplications: number;
  approvedApplications: number;
  rejectedApplications: number;
}

export interface Application {
  id: string;
  created_at: string;
  status: string;
  premium: number;
  customer_email: string;
  product_name: string;
  product_category: string;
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
}

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const response = await fetch(`${API_BASE_URL}/admin/dashboard`);
  if (!response.ok) {
    throw new Error('대시보드 통계 조회 실패');
  }
  return response.json();
}

export async function fetchApplications(limit = 10, offset = 0, status?: string): Promise<Application[]> {
  const params = new URLSearchParams({
    limit: limit.toString(),
    offset: offset.toString(),
  });
  
  if (status) {
    params.append('status', status);
  }
  
  const response = await fetch(`${API_BASE_URL}/admin/applications?${params}`);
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
