'use client';

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchProducts, Product } from "../lib/api";

export default function ProductListPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const productsData = await fetchProducts();
      setProducts(productsData);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : '상품 목록 로드 실패');
    } finally {
      setLoading(false);
    }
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

  const formatPremium = (premium: number) => {
    return new Intl.NumberFormat('ko-KR').format(premium) + '원';
  };

  const getProductTag = (index: number) => {
    const tags = ['인기', '추천', '신상품', '노후준비', '사고보장'];
    return tags[index % tags.length];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">상품 목록을 불러오는 중...</p>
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
            onClick={loadProducts}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            다시 시도
          </button>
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
            <Link href="/" className="text-2xl font-bold text-gray-900 hover:text-blue-600">
              AICC 보험
            </Link>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">user@example.com</span>
              <Link href="/login" className="text-sm text-blue-600 hover:text-blue-500">
                로그아웃
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <h2 className="text-2xl font-bold text-gray-900 mb-8">추천 상품</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <p className="text-gray-500">등록된 상품이 없습니다.</p>
              </div>
            ) : (
              products.map((product, index) => (
                <div key={product.id} className="bg-white overflow-hidden shadow rounded-lg hover:shadow-lg transition-shadow">
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      {getCategoryBadge(product.category)}
                      <span className="text-sm text-gray-500">{getProductTag(index)}</span>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      {product.name}
                    </h3>
                    <p className="text-gray-600 mb-4 text-sm">
                      {product.short_description || '상품에 대한 자세한 설명을 확인해보세요.'}
                    </p>
                    <div className="flex justify-between items-center">
                      <span className="text-2xl font-bold text-blue-600">
                        월 {formatPremium(product.premium)}
                      </span>
                      <Link 
                        href={`/products/${product.id}`}
                        className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 text-sm"
                      >
                        상세보기
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            )}

            {/* AI 상담 카드 */}
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 overflow-hidden shadow rounded-lg hover:shadow-lg transition-shadow">
              <div className="p-6 text-white">
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-white bg-opacity-20 text-white">
                    AI 상담
                  </span>
                  <span className="text-sm text-white text-opacity-80">24시간</span>
                </div>
                <h3 className="text-lg font-medium mb-2">AI 상담 챗봇</h3>
                <p className="text-white text-opacity-90 mb-4 text-sm">
                  상품에 대한 궁금한 점을 AI에게 물어보세요
                </p>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-white text-opacity-80">무료 상담</span>
                  <Link 
                    href="/chat"
                    className="bg-white text-blue-600 px-4 py-2 rounded-md hover:bg-gray-100 text-sm font-medium"
                  >
                    상담하기
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
