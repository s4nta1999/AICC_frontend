'use client';

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { fetchProduct, Product, fetchProductDocuments, ProductDocument, deleteProductDocument, deleteAllProductDocuments, clearAllPdfData } from "../../../lib/api";

const API_BASE_URL = 'http://localhost:8080/api';

export default function ProductDetailPage() {
  const params = useParams();
  const productId = params.id as string;
  
  const [product, setProduct] = useState<Product | null>(null);
  const [documents, setDocuments] = useState<ProductDocument[]>([]);
  const [documentsLoading, setDocumentsLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  // 편집용 상태
  const [editForm, setEditForm] = useState({
    name: '',
    category: '',
    premium: 0,
    short_description: '',
    long_description: '',
    min_age: 0,
    max_age: 100,
    tags: [] as string[],
    status: 'ACTIVE'
  });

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
      
      // 편집 폼 초기화
      setEditForm({
        name: productData.name || '',
        category: productData.category || '',
        premium: productData.premium || 0,
        short_description: productData.short_description || '',
        long_description: productData.long_description || productData.description || '',
        min_age: productData.min_age || 0,
        max_age: productData.max_age || 100,
        tags: productData.tags || [],
        status: productData.status || 'ACTIVE'
      });
      
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : '상품 정보 로드 실패');
    } finally {
      setLoading(false);
    }
  };

  const loadDocuments = async () => {
    try {
      setDocumentsLoading(true);
      const docs = await fetchProductDocuments(productId);
      setDocuments(docs);
    } catch (err) {
      console.error('문서 로드 실패:', err);
    } finally {
      setDocumentsLoading(false);
    }
  };

  const handleDeleteDocument = async (documentType: string) => {
    if (!confirm(`정말로 ${documentType} 문서를 삭제하시겠습니까?`)) {
      return;
    }
    
    try {
      await deleteProductDocument(productId, documentType);
      alert('문서가 성공적으로 삭제되었습니다.');
      await loadDocuments(); // 문서 목록 새로고침
    } catch (err) {
      alert('문서 삭제 실패: ' + err);
    }
  };

  const handleDeleteAllDocuments = async () => {
    if (!confirm('정말로 이 상품의 모든 PDF를 삭제하시겠습니까?')) {
      return;
    }
    
    try {
      await deleteAllProductDocuments(productId);
      alert('모든 PDF가 성공적으로 삭제되었습니다.');
      await loadDocuments(); // 문서 목록 새로고침
    } catch (err) {
      alert('PDF 삭제 실패: ' + err);
    }
  };

  const handleClearAllPdfData = async () => {
    if (!confirm('정말로 모든 상품의 PDF 데이터를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.')) {
      return;
    }
    
    try {
      await clearAllPdfData();
      alert('모든 PDF 데이터가 성공적으로 삭제되었습니다.');
      await loadDocuments(); // 문서 목록 새로고침
    } catch (err) {
      alert('PDF 데이터 삭제 실패: ' + err);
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
      '특약': { className: 'bg-purple-100 text-purple-800', label: '특약' },
      '자동차보험': { className: 'bg-indigo-100 text-indigo-800', label: '자동차보험' },
      '펫보험': { className: 'bg-pink-100 text-pink-800', label: '펫보험' }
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

  const handleSaveProduct = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/admin/products/${productId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editForm),
      });
      
      if (!response.ok) {
        throw new Error('상품 수정 실패');
      }
      
      await loadProduct(); // 상품 정보 다시 로드
      setIsEditing(false);
      alert('상품이 성공적으로 수정되었습니다.');
    } catch (err) {
      setError(err instanceof Error ? err.message : '상품 수정 실패');
    } finally {
      setLoading(false);
    }
  };

  const handlePdfUpload = async (documentType: string, file: File) => {
    try {
      setUploading(true);
      const formData = new FormData();
      formData.append('file', file);
      formData.append('documentType', documentType);
      
      const response = await fetch(`${API_BASE_URL}/products/${productId}/upload-pdf`, {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error('PDF 업로드 실패');
      }
      
      await loadDocuments(); // 문서 목록 다시 로드
      alert('PDF가 성공적으로 업로드되었습니다.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF 업로드 실패');
    } finally {
      setUploading(false);
    }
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
        <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-4 sm:py-6 gap-4">
            <div className="flex items-center space-x-4">
              <Link href="/products" className="text-sm text-blue-600 hover:text-blue-500">← 상품 목록</Link>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 truncate">{product.name}</h1>
            </div>
            <div className="flex items-center space-x-4 text-sm">
              <span className="text-gray-600 hidden sm:inline">admin@aicc.com</span>
              <Link href="/login" className="text-blue-600 hover:text-blue-500">로그아웃</Link>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-full mx-auto py-4 sm:py-6 px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow rounded-lg overflow-hidden">
            {/* 상품 헤더 */}
            <div className="px-4 sm:px-6 py-4 border-b border-gray-200">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-2">
                    {getCategoryBadge(product.category)}
                    <span className="text-xs sm:text-sm text-gray-500 truncate">상품 ID: {product.id}</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-gray-900 break-words">{product.name}</h2>
                  <p className="text-gray-600 mt-2 text-sm sm:text-base break-words">{product.short_description}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-2xl sm:text-3xl font-bold text-blue-600">
                    월 {formatPremium(product.premium || 0)}
                  </div>
                  <div className="text-xs sm:text-sm text-gray-500 mt-1">월 보험료</div>
                </div>
              </div>
            </div>

            {/* 상품 상세 정보 */}
            <div className="px-4 sm:px-6 py-4 sm:py-6">
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 lg:gap-8">
                {/* 상품 설명 */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">상품 설명</h3>
                  {isEditing ? (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">간단 설명</label>
                        <textarea
                          value={editForm.short_description}
                          onChange={(e) => setEditForm({...editForm, short_description: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          rows={3}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">상세 설명</label>
                        <textarea
                          value={editForm.long_description}
                          onChange={(e) => setEditForm({...editForm, long_description: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          rows={6}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="prose max-w-none">
                      <p className="text-gray-700 leading-relaxed">
                        {product.long_description || product.short_description || '상품에 대한 자세한 설명이 제공되지 않았습니다.'}
                      </p>
                    </div>
                  )}
                </div>

                {/* 상품 정보 */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">상품 정보</h3>
                  {isEditing ? (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">상품명</label>
                        <input
                          type="text"
                          value={editForm.name}
                          onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">카테고리</label>
                        <input
                          type="text"
                          value={editForm.category}
                          onChange={(e) => setEditForm({...editForm, category: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">월 보험료 (원)</label>
                        <input
                          type="number"
                          value={editForm.premium}
                          onChange={(e) => setEditForm({...editForm, premium: Number(e.target.value)})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">최소 연령</label>
                          <input
                            type="number"
                            value={editForm.min_age}
                            onChange={(e) => setEditForm({...editForm, min_age: Number(e.target.value)})}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">최대 연령</label>
                          <input
                            type="number"
                            value={editForm.max_age}
                            onChange={(e) => setEditForm({...editForm, max_age: Number(e.target.value)})}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">상태</label>
                        <select
                          value={editForm.status}
                          onChange={(e) => setEditForm({...editForm, status: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="ACTIVE">활성</option>
                          <option value="INACTIVE">비활성</option>
                        </select>
                      </div>
                    </div>
                  ) : (
                    <dl className="space-y-3">
                      <div className="flex justify-between">
                        <dt className="text-sm font-medium text-gray-500">카테고리</dt>
                        <dd className="text-sm text-gray-900">{product.category}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-sm font-medium text-gray-500">월 보험료</dt>
                        <dd className="text-sm text-gray-900">{formatPremium(product.premium || 0)}</dd>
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
                  )}
                </div>
              </div>

              {/* PDF 문서 섹션 */}
              {documents.length > 0 && (
                <div className="mt-6 lg:mt-8 pt-6 border-t border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">관련 문서</h3>
                  <div className="grid grid-cols-1 gap-4">
                    {documents.map((doc, index) => {
                      const typeInfo = getDocumentTypeLabel(doc.documenttype);
                      return (
                        <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                          <div className="flex flex-col sm:flex-row items-start justify-between gap-3">
                            <div className="flex items-center space-x-3 min-w-0 flex-1">
                              <span className="text-2xl flex-shrink-0">{typeInfo.icon}</span>
                              <div className="min-w-0 flex-1">
                                <h4 className="font-medium text-gray-900 truncate">{typeInfo.label}</h4>
                                <p className="text-sm text-gray-500 truncate">{doc.title}</p>
                                {doc.filesize && (
                                  <p className="text-xs text-gray-400">{formatFileSize(doc.filesize)}</p>
                                )}
                              </div>
                            </div>
                            <div className="flex space-x-2 flex-shrink-0">
                              <a
                                href={`/api/files/pdf/${productId}/${doc.documenttype}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition-colors"
                              >
                                보기
                              </a>
                              <button
                                onClick={() => handleDeleteDocument(doc.documenttype)}
                                className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 transition-colors"
                              >
                                삭제
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-4 flex flex-col sm:flex-row justify-end gap-2">
                    <button
                      onClick={handleDeleteAllDocuments}
                      className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 text-sm font-medium"
                      disabled={documents.length === 0}
                    >
                      모든 PDF 삭제
                    </button>
                    <button
                      onClick={handleClearAllPdfData}
                      className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 text-sm font-medium"
                      disabled={documents.length === 0}
                    >
                      모든 PDF 데이터 삭제
                    </button>
                  </div>
                </div>
              )}

              {/* PDF 업로드 섹션 */}
              <div className="mt-8 pt-6 border-t border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">PDF 문서 업로드</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="border border-gray-200 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 mb-2">📋 상품설명서</h4>
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handlePdfUpload('brochure', file);
                      }}
                      className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                    {uploading && <p className="mt-2 text-sm text-blue-600">업로드 중...</p>}
                  </div>
                  <div className="border border-gray-200 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 mb-2">📄 보험약관</h4>
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handlePdfUpload('terms', file);
                      }}
                      className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                    {uploading && <p className="mt-2 text-sm text-blue-600">업로드 중...</p>}
                  </div>
                </div>
              </div>
            </div>

            {/* 액션 버튼 */}
            <div className="px-4 sm:px-6 py-4 bg-gray-50 border-t border-gray-200">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3 w-full sm:w-auto">
                  {isEditing ? (
                    <>
                      <button
                        onClick={handleSaveProduct}
                        disabled={loading}
                        className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 text-sm font-medium disabled:opacity-50 w-full sm:w-auto"
                      >
                        {loading ? '저장 중...' : '저장'}
                      </button>
                      <button
                        onClick={() => setIsEditing(false)}
                        className="bg-gray-600 text-white px-6 py-2 rounded-md hover:bg-gray-700 text-sm font-medium w-full sm:w-auto"
                      >
                        취소
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => setIsEditing(true)}
                        className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 text-sm font-medium w-full sm:w-auto"
                      >
                        상품 수정
                      </button>
                      <button className="bg-red-600 text-white px-6 py-2 rounded-md hover:bg-red-700 text-sm font-medium w-full sm:w-auto">
                        상품 삭제
                      </button>
                    </>
                  )}
                </div>
                <Link
                  href="/products"
                  className="text-gray-600 hover:text-gray-900 text-sm w-full sm:w-auto text-center sm:text-right"
                >
                  상품 목록으로
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
