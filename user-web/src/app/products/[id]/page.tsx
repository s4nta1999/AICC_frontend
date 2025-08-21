'use client';

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { fetchProduct, Product, fetchProductDocuments, ProductDocument, getPdfUrl } from "../../../lib/api";

export default function ProductDetailPage() {
  const params = useParams();
  const productId = params.id as string;
  
  const [product, setProduct] = useState<Product | null>(null);
  const [documents, setDocuments] = useState<ProductDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (productId) {
      loadProduct();
      loadDocuments();
    }
  }, [productId]);

  const loadProduct = async () => {
    try {
      setLoading(true);
      const productData = await fetchProduct(productId);
      setProduct(productData);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : '상품 정보 로드 실패');
    } finally {
      setLoading(false);
    }
  };

  const loadDocuments = async () => {
    try {
      const documentsData = await fetchProductDocuments(productId);
      setDocuments(documentsData);
    } catch (err) {
      console.error('문서 로드 실패:', err);
    }
  };

  const formatPremium = (premium: number) => {
    return new Intl.NumberFormat('ko-KR').format(premium) + '원';
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getCategoryBadge = (category: string) => {
    const categoryMap = {
      '건강보험': { className: 'bg-green-100 text-green-800', label: '건강보험' },
      '생명보험': { className: 'bg-blue-100 text-blue-800', label: '생명보험' },
      '연금보험': { className: 'bg-yellow-100 text-yellow-800', label: '연금보험' },
      '상해보험': { className: 'bg-red-100 text-red-800', label: '상해보험' },
      '특약': { className: 'bg-purple-100 text-purple-800', label: '특약' }
    };
    
    const categoryInfo = categoryMap[category as keyof typeof categoryMap] || 
                        { className: 'bg-gray-100 text-gray-800', label: category };
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${categoryInfo.className}`}>
        {categoryInfo.label}
      </span>
    );
  };

  const getDocumentTypeLabel = (documentType: string) => {
    const typeMap = {
      'brochure': { label: '상품설명서', icon: '📋' },
      'terms': { label: '보험약관', icon: '📄' }
    };
    return typeMap[documentType as keyof typeof typeMap] || { label: documentType, icon: '📎' };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">상품 정보를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">오류: {error}</p>
          <button 
            onClick={loadProduct}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            다시 시도
          </button>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500">상품을 찾을 수 없습니다.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 헤더 */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <Link href="/" className="text-sm text-blue-600 hover:text-blue-500">← 상품 목록</Link>
              <h1 className="text-2xl font-bold text-gray-900">{product.name}</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">user@example.com</span>
              <Link href="/login" className="text-sm text-blue-600 hover:text-blue-500">로그아웃</Link>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="bg-white shadow rounded-lg overflow-hidden">
            {/* 상품 헤더 */}
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center space-x-3 mb-2">
                    {getCategoryBadge(product.category)}
                    <span className="text-sm text-gray-500">상품 ID: {product.id}</span>
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">{product.name}</h2>
                  <p className="text-gray-600 mt-2">{product.short_description}</p>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-blue-600">
                    월 {formatPremium(product.premium)}
                  </div>
                  <div className="text-sm text-gray-500 mt-1">월 보험료</div>
                </div>
              </div>
            </div>

            {/* 상품 상세 정보 */}
            <div className="px-6 py-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* 상품 설명 */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">상품 설명</h3>
                  <div className="prose max-w-none">
                    <p className="text-gray-700 leading-relaxed">
                      {product.long_description || product.short_description || '상품에 대한 자세한 설명이 제공되지 않았습니다.'}
                    </p>
                  </div>
                </div>

                {/* 상품 정보 */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">상품 정보</h3>
                  <dl className="space-y-3">
                    <div className="flex justify-between">
                      <dt className="text-sm font-medium text-gray-500">카테고리</dt>
                      <dd className="text-sm text-gray-900">{product.category}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-sm font-medium text-gray-500">월 보험료</dt>
                      <dd className="text-sm text-gray-900">{formatPremium(product.premium)}</dd>
                    </div>
                    {product.min_age && product.max_age && (
                      <div className="flex justify-between">
                        <dt className="text-sm font-medium text-gray-500">가입 연령</dt>
                        <dd className="text-sm text-gray-900">{product.min_age}세 ~ {product.max_age}세</dd>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <dt className="text-sm font-medium text-gray-500">상태</dt>
                      <dd className="text-sm text-gray-900">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          product.status === 'ACTIVE' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {product.status === 'ACTIVE' ? '활성' : '비활성'}
                        </span>
                      </dd>
                    </div>
                    {product.tags && product.tags.length > 0 && (
                      <div className="flex justify-between">
                        <dt className="text-sm font-medium text-gray-500">태그</dt>
                        <dd className="text-sm text-gray-900">
                          <div className="flex flex-wrap gap-1">
                            {product.tags.map((tag, index) => (
                              <span key={index} className="inline-flex px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded-full">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>
              </div>

              {/* PDF 문서 섹션 */}
              {documents.length > 0 && (
                <div className="mt-8 pt-6 border-t border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">관련 문서</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {documents.map((doc, index) => {
                      const typeInfo = getDocumentTypeLabel(doc.documentType);
                      return (
                        <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                          <div className="flex items-start justify-between">
                            <div className="flex items-center space-x-3">
                              <span className="text-2xl">{typeInfo.icon}</span>
                              <div>
                                <h4 className="font-medium text-gray-900">{typeInfo.label}</h4>
                                <p className="text-sm text-gray-500">{doc.title}</p>
                                {doc.fileSize && (
                                  <p className="text-xs text-gray-400">{formatFileSize(doc.fileSize)}</p>
                                )}
                              </div>
                            </div>
                            <a
                              href={getPdfUrl(productId, doc.documentType)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition-colors"
                            >
                              보기
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* 액션 버튼 */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
              <div className="flex justify-between items-center">
                <div className="flex space-x-3">
                  <Link
                    href={`/chat?productId=${product.id}`}
                    className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 text-sm font-medium"
                  >
                    AI 상담하기
                  </Link>
                  <Link
                    href={`/apply?productId=${product.id}`}
                    className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 text-sm font-medium"
                  >
                    신청하기
                  </Link>
                </div>
                <Link
                  href="/"
                  className="text-gray-600 hover:text-gray-900 text-sm"
                >
                  다른 상품 보기
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
