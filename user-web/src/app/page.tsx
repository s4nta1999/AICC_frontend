'use client';


import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchProducts, Product } from "../lib/api";

export default function ProductListPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<{id: string, username: string, email: string} | null>(null);

  useEffect(() => {
    // 로컬 스토리지에서 사용자 정보 확인
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (!token || !userData) {
      // 토큰이 없으면 로그인 페이지로 리다이렉트
      router.push('/login');
      return;
    }
    
    setUser(JSON.parse(userData));
    loadProducts();
  }, [router]);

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

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    alert('로그아웃되었습니다.');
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
      {/* 모바일 최적화 헤더 */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="px-4 py-3">
          <div className="flex justify-between items-center">
            <Link href="/" className="text-lg font-bold text-gray-900 hover:text-blue-600">
              🏥 AICC 보험
            </Link>
            <div className="flex items-center space-x-2">
              <Link href="/chat" className="bg-blue-600 text-white px-3 py-1.5 rounded-full text-sm font-medium">
                💬 AI상담
              </Link>
                          {user ? (
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">안녕하세요, {user.username}님</span>
                <button 
                  onClick={handleLogout}
                  className="text-gray-600 hover:text-red-600 text-sm font-medium"
                >
                  로그아웃
                </button>
              </div>
            ) : (
              <Link 
                href="/login"
                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                로그인
              </Link>
            )}
            </div>
          </div>
        </div>
      </header>

      {/* 모바일 최적화 컨텐츠 */}
      <div className="px-4 py-4">
        {/* 환영 메시지 */}
        <div className="mb-6">
          <h1 className="text-xl font-bold text-gray-900 mb-1">안녕하세요! 👋</h1>
          <p className="text-sm text-gray-600">맞춤 보험 상품을 찾아보세요</p>
        </div>
        
        {/* AI 상담 배너 (모바일 우선) */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl p-4 mb-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold mb-1">🤖 AI 보험 상담</h3>
              <p className="text-xs text-blue-100">24시간 언제든지 무료 상담</p>
            </div>
            <Link 
              href="/chat"
              className="bg-white text-blue-600 px-4 py-2 rounded-lg text-sm font-medium"
            >
              시작하기
            </Link>
          </div>
        </div>

        <h2 className="text-lg font-bold text-gray-900 mb-4">추천 상품</h2>
        
        {/* 모바일 카드 레이아웃 */}
        <div className="space-y-4">
          {products.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">등록된 상품이 없습니다.</p>
            </div>
          ) : (
            products.map((product, index) => (
              <div key={product.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                <div className="flex items-start justify-between mb-3">
                  {getCategoryBadge(product.category)}
                  <span className="text-xs text-orange-500 font-medium bg-orange-50 px-2 py-1 rounded-full">
                    {getProductTag(index)}
                  </span>
                </div>
                
                <h3 className="font-semibold text-gray-900 mb-2 text-base leading-5">
                  {product.name}
                </h3>
                
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {product.short_description || '상품에 대한 자세한 설명을 확인해보세요.'}
                </p>
                
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-lg font-bold text-blue-600">
                      월 {formatPremium(product.premium)}
                    </div>
                    <div className="text-xs text-gray-500">월 보험료</div>
                  </div>
                  <div className="flex space-x-2">
                    <Link 
                      href={`/chat?productId=${product.id}`}
                      className="bg-gray-100 text-gray-700 px-3 py-2 rounded-lg text-sm font-medium"
                    >
                      💬 상담
                    </Link>
                    <Link 
                      href={`/products/${product.id}`}
                      className="bg-blue-600 text-white px-3 py-2 rounded-lg text-sm font-medium"
                    >
                      자세히
                    </Link>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}