'use client';

import Link from "next/link";
import { useState } from "react";

export default function ProductRegistrationPage() {
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    shortDescription: '',
    longDescription: '',
    expectedMonthlyPremium: '',
    minAge: '',
    maxAge: '',
    tags: '',
    isActive: true
  });

  const [files, setFiles] = useState({
    brochure: null as File | null,
    terms: null as File | null
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, files } = e.target;
    if (files && files[0]) {
      setFiles(prev => ({
        ...prev,
        [name]: files[0]
      }));
    }
  };

  const processPdfFile = async (file: File, productId: string, documentType: string) => {
    console.log('Processing PDF:', {
      fileName: file.name,
      fileType: file.type,
      fileSize: file.size,
      productId,
      documentType
    });
    
    // 파일 유효성 검사
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      throw new Error('PDF 파일만 업로드 가능합니다.');
    }
    
    if (file.size === 0) {
      throw new Error('파일이 비어있습니다.');
    }
    
    if (file.size > 50 * 1024 * 1024) { // 50MB 제한
      throw new Error('파일 크기는 50MB를 초과할 수 없습니다.');
    }
    
    const formData = new FormData();
    formData.append('file', file, file.name);
    formData.append('productId', productId);
    formData.append('documentType', documentType);

    try {
      const response = await fetch('http://localhost:8080/api/pdf/process', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`HTTP ${response.status} 오류:`, errorText);
        throw new Error(`HTTP ${response.status}: ${response.statusText} - ${errorText}`);
      }

      const result = await response.json();
      
      if (result.success) {
        console.log(`${documentType} 처리 완료:`, result);
        return result;
      } else {
        throw new Error(result.error || 'PDF 처리 실패');
      }
    } catch (error) {
      console.error(`${documentType} 처리 오류:`, error);
      console.error('PDF 처리 전체 오류 객체:', error);
      throw error;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 파일 유효성 검사
    if (!files.brochure || !files.terms) {
      alert('상품 설명서와 상품 약관 PDF를 모두 첨부해주세요.');
      return;
    }

    // 파일 형식 검사
    if (files.brochure.type !== 'application/pdf' || files.terms.type !== 'application/pdf') {
      alert('PDF 파일만 첨부 가능합니다.');
      return;
    }

    // 파일 크기 검사 (10MB 제한)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (files.brochure.size > maxSize || files.terms.size > maxSize) {
      alert('파일 크기는 10MB 이하여야 합니다.');
      return;
    }

    setIsProcessing(true);
    setProcessingStatus('상품 정보 저장 중...');

    try {
      // 1. 상품 정보와 PDF 파일들을 함께 등록
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);
      formDataToSend.append('category', formData.category);
      formDataToSend.append('expectedMonthlyPremium', formData.expectedMonthlyPremium);
      formDataToSend.append('shortDescription', formData.shortDescription);
      formDataToSend.append('longDescription', formData.longDescription);
      formDataToSend.append('minAge', formData.minAge);
      formDataToSend.append('maxAge', formData.maxAge);
      formDataToSend.append('tags', formData.tags);
      formDataToSend.append('brochureFile', files.brochure);
      formDataToSend.append('termsFile', files.terms);

      const response = await fetch('http://localhost:8080/api/products/register', {
        method: 'POST',
        body: formDataToSend,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${response.statusText}\n응답: ${errorText}`);
      }

      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.error || '상품 등록 실패');
      }

      const productId = result.productId;
      setProcessingStatus('PDF 처리 중...');

      // 2. PDF 파일들을 Elasticsearch에 청킹하여 저장
      const brochureResult = await processPdfFile(files.brochure, productId, 'brochure');
      const termsResult = await processPdfFile(files.terms, productId, 'terms');

      setProcessingStatus('처리 완료!');
      
      alert(`상품이 성공적으로 등록되었습니다!\n\n상품 ID: ${productId}\n\n상품 설명서와 약관이 데이터베이스와 Elasticsearch에 저장되었습니다.`);
      
      // 폼 초기화
      setFormData({
        name: '',
        category: '',
        shortDescription: '',
        longDescription: '',
        expectedMonthlyPremium: '',
        minAge: '',
        maxAge: '',
        tags: '',
        isActive: true
      });
      setFiles({
        brochure: null,
        terms: null
      });

    } catch (error) {
      console.error('상품 등록 실패:', error);
      
      // 더 자세한 오류 정보 표시
      let errorMessage = '상품 등록 중 오류가 발생했습니다.';
      if (error instanceof Error) {
        errorMessage += '\n\n오류 내용: ' + error.message;
      }
      
      // Response 오류 정보 추가
      if (error.response) {
        errorMessage += '\n\nHTTP 상태: ' + error.response.status;
        if (error.response.data) {
          errorMessage += '\n응답 내용: ' + JSON.stringify(error.response.data);
        }
      }
      
      alert(errorMessage);
      console.error('전체 오류 객체:', error);
    } finally {
      setIsProcessing(false);
      setProcessingStatus('');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 헤더 */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <Link href="/" className="text-sm text-blue-600 hover:text-blue-500">← 목록으로</Link>
              <h1 className="text-2xl font-bold text-gray-900">상품 등록</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">admin@aicc.com</span>
              <Link href="/login" className="text-sm text-blue-600 hover:text-blue-500">로그아웃</Link>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="bg-white shadow rounded-lg overflow-hidden">
            {/* 처리 상태 표시 */}
            {isProcessing && (
              <div className="bg-blue-50 border-b border-blue-200 px-6 py-4">
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-3"></div>
                  <span className="text-sm text-blue-800">{processingStatus}</span>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* 기본 정보 */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">기본 정보</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      상품명 *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      disabled={isProcessing}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-500"
                      placeholder="예: 실비보험 플러스"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      카테고리 *
                    </label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      required
                      disabled={isProcessing}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-500"
                    >
                      <option value="">카테고리 선택</option>
                      <option value="자동차보험">자동차보험</option>
                      <option value="건강보험">건강보험</option>
                      <option value="임산부보험">임산부보험</option>
                      <option value="어린이보험">어린이보험</option>
                      <option value="펫보험">펫보험</option>
                      <option value="암보험">암보험</option>
                      <option value="화재보험">화재보험</option>
                      <option value="연금보험">연금보험</option>
                      <option value="실손의료비보험">실손의료비보험</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      예상 월 보험료 (원)
                    </label>
                    <input
                      type="number"
                      name="expectedMonthlyPremium"
                      value={formData.expectedMonthlyPremium}
                      onChange={handleInputChange}
                      disabled={isProcessing}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-500"
                      placeholder="45000"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      태그 (쉼표로 구분)
                    </label>
                    <input
                      type="text"
                      name="tags"
                      value={formData.tags}
                      onChange={handleInputChange}
                      disabled={isProcessing}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-500"
                      placeholder="인기, 추천, 신상품"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      최소 가입 연령
                    </label>
                    <input
                      type="number"
                      name="minAge"
                      value={formData.minAge}
                      onChange={handleInputChange}
                      disabled={isProcessing}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-500"
                      placeholder="20"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      최대 가입 연령
                    </label>
                    <input
                      type="number"
                      name="maxAge"
                      value={formData.maxAge}
                      onChange={handleInputChange}
                      disabled={isProcessing}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-500"
                      placeholder="65"
                    />
                  </div>
                </div>
              </div>

              {/* 상품 설명 */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">상품 설명</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      간단 설명
                    </label>
                    <textarea
                      name="shortDescription"
                      value={formData.shortDescription}
                      onChange={handleInputChange}
                      rows={3}
                      disabled={isProcessing}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-500"
                      placeholder="상품의 핵심 특징을 간단히 설명하세요"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      상세 설명
                    </label>
                    <textarea
                      name="longDescription"
                      value={formData.longDescription}
                      onChange={handleInputChange}
                      rows={5}
                      disabled={isProcessing}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-500"
                      placeholder="상품에 대한 자세한 설명을 입력하세요"
                    />
                  </div>
                </div>
              </div>

              {/* PDF 파일 첨부 */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">PDF 파일 첨부</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      상품 설명서 (PDF) *
                    </label>
                    <input
                      type="file"
                      name="brochure"
                      accept=".pdf"
                      onChange={handleFileChange}
                      required
                      disabled={isProcessing}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-500"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      상품 설명서 PDF 파일을 첨부하세요. (최대 10MB) - Upstage Document Parse API로 청킹됩니다.
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      상품 약관 (PDF) *
                    </label>
                    <input
                      type="file"
                      name="terms"
                      accept=".pdf"
                      onChange={handleFileChange}
                      required
                      disabled={isProcessing}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-500"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      상품 약관 PDF 파일을 첨부하세요. (최대 10MB) - Upstage Document Parse API로 청킹됩니다.
                    </p>
                  </div>
                </div>
              </div>

              {/* 상품 상태 */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">상품 상태</h3>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    name="isActive"
                    checked={formData.isActive}
                    onChange={handleInputChange}
                    disabled={isProcessing}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded disabled:bg-gray-100"
                  />
                  <label className="ml-3 text-sm text-gray-700">
                    상품 활성화 (등록 즉시 판매 가능)
                  </label>
                </div>
              </div>

              {/* 등록 버튼 */}
              <div className="pt-6 border-t border-gray-200">
                <div className="flex justify-end space-x-4">
                  <Link
                    href="/"
                    className="bg-gray-300 text-gray-700 px-6 py-3 rounded-md hover:bg-gray-400 font-medium disabled:opacity-50"
                  >
                    취소
                  </Link>
                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isProcessing ? '처리 중...' : '상품 등록'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
