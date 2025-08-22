'use client';

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { fetchProduct, Product, fetchProductDocuments, ProductDocument, getPdfUrl } from "../../../lib/api";

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params.id as string;
  
  const [product, setProduct] = useState<Product | null>(null);
  const [documents, setDocuments] = useState<ProductDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // 인증 확인
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    if (productId) {
      loadProduct();
      loadDocuments();
    }
  }, [productId, router]);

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
      {/* 모바일 최적화 상단 고정 AI 상담 배너 */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white py-2 px-4 shadow-lg sticky top-0 z-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-lg">🤖</span>
            <div>
              <div className="text-sm font-semibold">AI 상담</div>
              <div className="text-xs text-blue-200">궁금한 점을 물어보세요</div>
            </div>
          </div>
          <Link
            href={`/chat?productId=${product.id}`}
            className="bg-white text-blue-600 px-3 py-1.5 rounded-lg text-sm font-medium"
          >
            상담하기
          </Link>
        </div>
      </div>

      {/* 모바일 최적화 헤더 */}
      <header className="bg-white shadow-sm">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center text-blue-600">
              <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span className="text-sm font-medium">목록</span>
            </Link>
            <h1 className="text-base font-bold text-gray-900 truncate flex-1 mx-4 text-center">
              {product.name}
            </h1>
            <button className="text-gray-600 p-1">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zM12 13a1 1 0 110-2 1 1 0 010 2zM12 20a1 1 0 110-2 1 1 0 010 2z" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* 모바일 최적화 콘텐츠 */}
      <div className="px-4 py-4">
        {/* 상품 헤더 카드 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-4">
          <div className="flex items-start justify-between mb-3">
            {getCategoryBadge(product.category)}
            <span className="text-xs text-gray-400">ID: {product.id.slice(0, 8)}</span>
          </div>
          
          <h2 className="text-lg font-bold text-gray-900 mb-2 leading-6">{product.name}</h2>
          <p className="text-gray-600 text-sm mb-4">{product.short_description}</p>
          
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xl font-bold text-blue-600">
                월 {formatPremium(product.premium)}
              </div>
              <div className="text-xs text-gray-500">월 보험료</div>
            </div>
            <div className="flex space-x-2">
              <Link
                href={`/chat?productId=${product.id}`}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium"
              >
                💬 상담하기
              </Link>
              <Link
                href={`/products/${product.id}/apply`}
                className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium"
              >
                가입하기
              </Link>
            </div>
          </div>
        </div>

        {/* 상품 설명 카드 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-4">
          <h3 className="text-base font-semibold text-gray-900 mb-3">📋 상품 설명</h3>
          <p className="text-gray-700 text-sm leading-relaxed">
            {product.long_description || product.short_description || '상품에 대한 자세한 설명이 제공되지 않았습니다.'}
          </p>
        </div>

        {/* 상품 정보 카드 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-4">
          <h3 className="text-base font-semibold text-gray-900 mb-3">ℹ️ 상품 정보</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b border-gray-50">
              <span className="text-sm text-gray-500">카테고리</span>
              <span className="text-sm font-medium text-gray-900">{product.category}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-50">
              <span className="text-sm text-gray-500">월 보험료</span>
              <span className="text-sm font-medium text-blue-600">{formatPremium(product.premium)}</span>
            </div>
            {product.min_age && product.max_age && (
              <div className="flex justify-between items-center py-2 border-b border-gray-50">
                <span className="text-sm text-gray-500">가입 연령</span>
                <span className="text-sm font-medium text-gray-900">{product.min_age}세 ~ {product.max_age}세</span>
              </div>
            )}
            <div className="flex justify-between items-center py-2">
              <span className="text-sm text-gray-500">상태</span>
              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                product.status === 'ACTIVE' 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
              }`}>
                {product.status === 'ACTIVE' ? '✅ 활성' : '❌ 비활성'}
              </span>
            </div>
            {product.tags && product.tags.length > 0 && (
              <div className="pt-2">
                <span className="text-sm text-gray-500 block mb-2">태그</span>
                <div className="flex flex-wrap gap-1">
                  {product.tags.map((tag, index) => (
                    <span key={index} className="inline-flex px-2 py-1 text-xs font-medium bg-blue-50 text-blue-700 rounded-full">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* PDF 문서 섹션 */}
        {documents.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-4">
            <h3 className="text-base font-semibold text-gray-900 mb-3">📄 관련 문서</h3>
            <div className="space-y-3">
              {documents.map((doc, index) => {
                const typeInfo = getDocumentTypeLabel(doc.documentType);
                return (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <span className="text-lg">{typeInfo.icon}</span>
                      <div>
                        <h4 className="text-sm font-medium text-gray-900">{typeInfo.label}</h4>
                        <p className="text-xs text-gray-500">{doc.title}</p>
                        {doc.fileSize && (
                          <p className="text-xs text-gray-400">{formatFileSize(doc.fileSize)}</p>
                        )}
                      </div>
                    </div>
                    <a
                      href={getPdfUrl(productId, doc.documentType)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium"
                    >
                      보기
                    </a>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 하단 고정 액션 버튼 */}
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 z-30">
          <div className="flex space-x-3">
            <Link
              href={`/chat?productId=${product.id}`}
              className="flex-1 bg-blue-600 text-white py-3 rounded-lg text-center text-sm font-medium"
            >
              💬 AI 상담하기
            </Link>
            <Link
              href={`/products/${product.id}/apply`}
              className="flex-1 bg-green-600 text-white py-3 rounded-lg text-center text-sm font-medium"
            >
              📝 가입하기
            </Link>
          </div>
          <div className="text-center mt-2">
            <Link
              href="/"
              className="text-gray-500 text-xs"
            >
              다른 상품 보기
            </Link>
          </div>
        </div>

        {/* 하단 여백 (고정 버튼 공간 확보) */}
        <div className="h-24"></div>
      </div>
    </div>
  );
}
