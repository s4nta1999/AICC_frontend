'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Product {
  id: string;
  name: string;
  category: string;
  premium: number;
  short_description: string;
  min_age?: number;
  max_age?: number;
}

interface ApplicationData {
  productId: string;
  applicantName: string;
  applicantBirthDate: string;
  applicantGender: string;
  applicantPhone: string;
  applicantEmail: string;
  applicantAddress: string;
  occupation: string;
  annualIncome: string;
  insuredName?: string;
  insuredBirthDate?: string;
  insuredGender?: string;
  insuredRelationship?: string;
  coverageAmount: string;
  premiumAmount: string;
  paymentMethod: string;
  paymentPeriod: string;
  healthInfo?: {[key: string]: string | number | boolean};
  privacyConsent: boolean;
  marketingConsent: boolean;
  termsConsent: boolean;
}

export default function ApplyPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [productId, setProductId] = useState<string>('');

  const [formData, setFormData] = useState<ApplicationData>({
    productId: '',
    applicantName: '',
    applicantBirthDate: '',
    applicantGender: '남성',
    applicantPhone: '',
    applicantEmail: '',
    applicantAddress: '',
    occupation: '',
    annualIncome: '',
    coverageAmount: '10000000',
    premiumAmount: '25000',
    paymentMethod: '자동이체',
    paymentPeriod: '월납',
    privacyConsent: false,
    marketingConsent: false,
    termsConsent: false
  });

  useEffect(() => {
    // 인증 확인
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    const initializeParams = async () => {
      const resolvedParams = await params;
      setProductId(resolvedParams.id);
      setFormData(prev => ({
        ...prev,
        productId: resolvedParams.id
      }));
    };
    initializeParams();
  }, [params, router]);

  useEffect(() => {
    if (productId) {
      fetchProduct();
    }
  }, [productId]);

  const fetchProduct = async () => {
    if (!productId) return;
    
    try {
      const response = await fetch(`http://localhost:8080/api/admin/products/${productId}`);
      if (response.ok) {
        const productData = await response.json();
        setProduct(productData);
        setFormData(prev => ({
          ...prev,
          premiumAmount: productData.premium?.toString() || '25000'
        }));
      }
    } catch (error) {
      console.error('상품 정보 조회 실패:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof ApplicationData, value: string | number | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      alert('필수 정보를 모두 입력해주세요.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('http://localhost:8080/api/applications/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (result.success) {
        alert('보험 가입 신청이 완료되었습니다!\n신청번호: ' + result.applicationId);
        router.push('/');
      } else {
        alert('신청 처리 중 오류가 발생했습니다: ' + result.error);
      }
    } catch (error) {
      console.error('신청 제출 실패:', error);
      alert('신청 제출 중 오류가 발생했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  const validateForm = () => {
    const requiredFields = [
      'applicantName', 'applicantBirthDate', 'applicantPhone', 'applicantEmail',
      'applicantAddress', 'occupation', 'annualIncome'
    ];
    
    for (const field of requiredFields) {
      if (!formData[field as keyof ApplicationData]) {
        return false;
      }
    }

    return formData.privacyConsent && formData.termsConsent;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">상품 정보를 불러오는 중...</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg text-red-600">상품 정보를 찾을 수 없습니다.</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 고정 헤더 */}
      <div className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-md mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button 
              onClick={() => router.back()}
              className="text-gray-600 hover:text-gray-800"
            >
              ← 뒤로가기
            </button>
            <h1 className="text-lg font-bold text-gray-900">보험 가입 신청</h1>
            <div className="w-8"></div>
          </div>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 py-6">
        {/* 상품 정보 */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <h2 className="font-bold text-lg text-gray-900 mb-2">{product.name}</h2>
          <p className="text-sm text-gray-600 mb-2">{product.short_description}</p>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500">월 보험료</span>
            <span className="font-bold text-blue-600">{product.premium?.toLocaleString()}원</span>
          </div>
        </div>

        {/* 진행 단계 */}
        <div className="flex justify-center mb-6">
          <div className="flex items-center space-x-2">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  currentStep >= step 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-200 text-gray-600'
                }`}>
                  {step}
                </div>
                {step < 3 && (
                  <div className={`w-8 h-0.5 ${
                    currentStep > step ? 'bg-blue-600' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 단계별 폼 */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          {currentStep === 1 && (
            <div>
              <h3 className="font-bold text-lg mb-4">신청자 정보</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    이름 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.applicantName}
                    onChange={(e) => handleInputChange('applicantName', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="홍길동"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    생년월일 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={formData.applicantBirthDate}
                    onChange={(e) => handleInputChange('applicantBirthDate', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    성별 <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.applicantGender}
                    onChange={(e) => handleInputChange('applicantGender', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="남성" className="text-gray-900">남성</option>
                    <option value="여성" className="text-gray-900">여성</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    휴대폰 번호 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    value={formData.applicantPhone}
                    onChange={(e) => handleInputChange('applicantPhone', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="010-1234-5678"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    이메일 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    value={formData.applicantEmail}
                    onChange={(e) => handleInputChange('applicantEmail', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="example@email.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    주소 <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={formData.applicantAddress}
                    onChange={(e) => handleInputChange('applicantAddress', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="서울시 강남구 테헤란로 123"
                    rows={3}
                  />
                </div>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div>
              <h3 className="font-bold text-lg mb-4">가입 정보</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    직업 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.occupation}
                    onChange={(e) => handleInputChange('occupation', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="회사원"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    연간 소득 <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.annualIncome}
                    onChange={(e) => handleInputChange('annualIncome', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="" className="text-gray-500">선택해주세요</option>
                    <option value="30000000" className="text-gray-900">3,000만원 미만</option>
                    <option value="50000000" className="text-gray-900">3,000만원 ~ 5,000만원</option>
                    <option value="70000000" className="text-gray-900">5,000만원 ~ 7,000만원</option>
                    <option value="100000000" className="text-gray-900">7,000만원 ~ 1억원</option>
                    <option value="150000000" className="text-gray-900">1억원 이상</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    보장금액
                  </label>
                  <select
                    value={formData.coverageAmount}
                    onChange={(e) => handleInputChange('coverageAmount', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="10000000" className="text-gray-900">1,000만원</option>
                    <option value="20000000" className="text-gray-900">2,000만원</option>
                    <option value="30000000" className="text-gray-900">3,000만원</option>
                    <option value="50000000" className="text-gray-900">5,000만원</option>
                    <option value="100000000" className="text-gray-900">1억원</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    납입방법
                  </label>
                  <select
                    value={formData.paymentMethod}
                    onChange={(e) => handleInputChange('paymentMethod', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="자동이체" className="text-gray-900">자동이체</option>
                    <option value="카드결제" className="text-gray-900">카드결제</option>
                    <option value="계좌이체" className="text-gray-900">계좌이체</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    납입주기
                  </label>
                  <select
                    value={formData.paymentPeriod}
                    onChange={(e) => handleInputChange('paymentPeriod', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="월납" className="text-gray-900">월납</option>
                    <option value="연납" className="text-gray-900">연납</option>
                    <option value="일시납" className="text-gray-900">일시납</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div>
              <h3 className="font-bold text-lg mb-4">동의사항</h3>
              
              <div className="space-y-4">
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <input
                      type="checkbox"
                      id="privacyConsent"
                      checked={formData.privacyConsent}
                      onChange={(e) => handleInputChange('privacyConsent', e.target.checked)}
                      className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <div className="flex-1">
                      <label htmlFor="privacyConsent" className="text-sm font-medium text-gray-900">
                        개인정보 수집 및 이용 동의 <span className="text-red-500">*</span>
                      </label>
                      <p className="text-xs text-gray-600 mt-1">
                        보험 가입을 위한 개인정보 수집 및 이용에 동의합니다.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <input
                      type="checkbox"
                      id="termsConsent"
                      checked={formData.termsConsent}
                      onChange={(e) => handleInputChange('termsConsent', e.target.checked)}
                      className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <div className="flex-1">
                      <label htmlFor="termsConsent" className="text-sm font-medium text-gray-900">
                        보험약관 동의 <span className="text-red-500">*</span>
                      </label>
                      <p className="text-xs text-gray-600 mt-1">
                        보험약관 및 상품설명서를 확인하고 동의합니다.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <input
                      type="checkbox"
                      id="marketingConsent"
                      checked={formData.marketingConsent}
                      onChange={(e) => handleInputChange('marketingConsent', e.target.checked)}
                      className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <div className="flex-1">
                      <label htmlFor="marketingConsent" className="text-sm font-medium text-gray-900">
                        마케팅 정보 수신 동의 (선택)
                      </label>
                      <p className="text-xs text-gray-600 mt-1">
                        새로운 보험상품 및 이벤트 정보를 받아보시겠습니까?
                      </p>
                    </div>
                  </div>
                </div>

                {/* 최종 확인 */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
                  <h4 className="font-medium text-blue-900 mb-2">신청 내용 확인</h4>
                  <div className="text-sm text-blue-800 space-y-1">
                    <p>상품: {product.name}</p>
                    <p>신청자: {formData.applicantName}</p>
                    <p>보장금액: {parseInt(formData.coverageAmount).toLocaleString()}원</p>
                    <p>월 보험료: {formData.premiumAmount ? parseInt(formData.premiumAmount).toLocaleString() : product.premium?.toLocaleString()}원</p>
                    <p>납입방법: {formData.paymentMethod} ({formData.paymentPeriod})</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 하단 버튼 */}
        <div className="flex space-x-3">
          {currentStep > 1 && (
            <button
              onClick={() => setCurrentStep(currentStep - 1)}
              className="flex-1 bg-gray-200 text-gray-700 py-3 px-4 rounded-lg font-medium hover:bg-gray-300 transition-colors"
            >
              이전
            </button>
          )}
          
          {currentStep < 3 ? (
            <button
              onClick={() => setCurrentStep(currentStep + 1)}
              className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              다음
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={submitting || !validateForm()}
              className={`flex-1 py-3 px-4 rounded-lg font-medium transition-colors ${
                submitting || !validateForm()
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {submitting ? '신청 중...' : '가입 신청'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
