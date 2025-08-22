'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import SignatureCanvas from 'react-signature-canvas';

interface ApplicationForm {
  id?: string;
  applicationId?: string;
  applicantName: string;
  applicantBirthDate: string;
  applicantGender: 'MALE' | 'FEMALE' | 'OTHER';
  applicantPhone: string;
  applicantEmail: string;
  applicantAddress: string;
  applicantPostalCode: string;
  occupation: string;
  companyName: string;
  annualIncome: number;
  heightCm: number;
  weightKg: number;
  hasMedicalHistory: boolean;
  medicalHistoryDetails: string;
  insuranceAmount: number;
  premiumPaymentMethod: 'MONTHLY' | 'QUARTERLY' | 'YEARLY';
  beneficiaryName: string;
  beneficiaryRelationship: string;
  digitalSignatureData?: string;
  isCompleted?: boolean;
}

interface Agreement {
  id: string;
  agreementType: string;
  agreementContent: string;
  isAgreed: boolean;
}

interface Product {
  id: string;
  name: string;
  shortDescription: string;
  expectedMonthlyPremium: number;
}

export default function ApplicationFormPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params.productId as string;
  
  const [product, setProduct] = useState<Product | null>(null);
  const [applicationId, setApplicationId] = useState<string>('');
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<ApplicationForm>({
    applicantName: '',
    applicantBirthDate: '',
    applicantGender: 'MALE',
    applicantPhone: '',
    applicantEmail: '',
    applicantAddress: '',
    applicantPostalCode: '',
    occupation: '',
    companyName: '',
    annualIncome: 0,
    heightCm: 0,
    weightKg: 0,
    hasMedicalHistory: false,
    medicalHistoryDetails: '',
    insuranceAmount: 0,
    premiumPaymentMethod: 'MONTHLY',
    beneficiaryName: '',
    beneficiaryRelationship: ''
  });
  
  const [agreements, setAgreements] = useState<Agreement[]>([]);
  const [signaturePad, setSignaturePad] = useState<SignatureCanvas | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // 상품 정보 로드
  useEffect(() => {
    if (productId) {
      fetchProduct();
    }
  }, [productId]);

  // 청약서 초기화
  useEffect(() => {
    if (productId && !applicationId) {
      initializeApplication();
    }
  }, [productId, applicationId]);

  const fetchProduct = async () => {
    try {
      const response = await fetch(`http://localhost:8080/api/products/${productId}`);
      if (response.ok) {
        const productData = await response.json();
        setProduct(productData);
        setFormData(prev => ({
          ...prev,
          insuranceAmount: productData.expectedMonthlyPremium * 12 * 20 // 예시 보험금액
        }));
      }
    } catch (error) {
      console.error('상품 정보 로드 실패:', error);
      setError('상품 정보를 불러올 수 없습니다.');
    }
  };

  const initializeApplication = async () => {
    try {
      // 1. 청약 생성
      const applicationResponse = await fetch('http://localhost:8080/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId })
      });
      
      if (applicationResponse.ok) {
        const application = await applicationResponse.json();
        setApplicationId(application.id);
        
        // 2. 청약서 생성
        const formResponse = await fetch(`http://localhost:8080/api/application-forms/${application.id}`, {
          method: 'POST'
        });
        
        if (formResponse.ok) {
          // 3. 동의 항목 로드
          const agreementsResponse = await fetch(`http://localhost:8080/api/application-forms/${application.id}/agreements`);
          if (agreementsResponse.ok) {
            const agreementsData = await agreementsResponse.json();
            setAgreements(agreementsData);
          }
        }
      }
    } catch (error) {
      console.error('청약서 초기화 실패:', error);
      setError('청약서를 초기화할 수 없습니다.');
    }
  };

  const handleInputChange = (field: keyof ApplicationForm, value: string | number | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAgreementChange = async (agreementType: string, isAgreed: boolean) => {
    try {
      const response = await fetch(`http://localhost:8080/api/application-forms/${applicationId}/agreements/${agreementType}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isAgreed })
      });
      
      if (response.ok) {
        setAgreements(prev => 
          prev.map(agreement => 
            agreement.agreementType === agreementType 
              ? { ...agreement, isAgreed } 
              : agreement
          )
        );
      }
    } catch (error) {
      console.error('동의 항목 업데이트 실패:', error);
    }
  };

  const saveSignature = async () => {
    if (signaturePad && !signaturePad.isEmpty()) {
      try {
        const signatureData = signaturePad.toDataURL();
        const response = await fetch(`http://localhost:8080/api/application-forms/${applicationId}/signature`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ signatureData })
        });
        
        if (response.ok) {
          setFormData(prev => ({ ...prev, digitalSignatureData: signatureData }));
          return true;
        }
      } catch (error) {
        console.error('서명 저장 실패:', error);
        setError('서명을 저장할 수 없습니다.');
      }
    } else {
      setError('서명을 입력해주세요.');
    }
    return false;
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError('');

    try {
      // 1. 청약서 정보 업데이트
      const formResponse = await fetch(`http://localhost:8080/api/application-forms/${applicationId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!formResponse.ok) {
        throw new Error('청약서 정보 저장 실패');
      }

      // 2. 서명 저장
      const signatureSaved = await saveSignature();
      if (!signatureSaved) {
        return;
      }

      // 3. 청약서 완료 처리
      const completeResponse = await fetch(`http://localhost:8080/api/application-forms/${applicationId}/complete`, {
        method: 'POST'
      });

      if (completeResponse.ok) {
        alert('청약서가 성공적으로 제출되었습니다!');
        router.push('/apply/success');
      } else {
        throw new Error('청약서 완료 처리 실패');
      }
    } catch (error) {
      console.error('청약서 제출 실패:', error);
      setError('청약서 제출에 실패했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextStep = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const renderStep1 = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold">기본 정보</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">이름 *</label>
          <input
            type="text"
            value={formData.applicantName}
            onChange={(e) => handleInputChange('applicantName', e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700">생년월일 *</label>
          <input
            type="date"
            value={formData.applicantBirthDate}
            onChange={(e) => handleInputChange('applicantBirthDate', e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700">성별</label>
          <select
            value={formData.applicantGender}
            onChange={(e) => handleInputChange('applicantGender', e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          >
            <option value="MALE">남성</option>
            <option value="FEMALE">여성</option>
            <option value="OTHER">기타</option>
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700">연락처 *</label>
          <input
            type="tel"
            value={formData.applicantPhone}
            onChange={(e) => handleInputChange('applicantPhone', e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700">이메일</label>
          <input
            type="email"
            value={formData.applicantEmail}
            onChange={(e) => handleInputChange('applicantEmail', e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700">우편번호</label>
          <input
            type="text"
            value={formData.applicantPostalCode}
            onChange={(e) => handleInputChange('applicantPostalCode', e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700">주소 *</label>
        <input
          type="text"
          value={formData.applicantAddress}
          onChange={(e) => handleInputChange('applicantAddress', e.target.value)}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          required
        />
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold">직업 및 소득 정보</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">직업</label>
          <input
            type="text"
            value={formData.occupation}
            onChange={(e) => handleInputChange('occupation', e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700">회사명</label>
          <input
            type="text"
            value={formData.companyName}
            onChange={(e) => handleInputChange('companyName', e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700">연간 소득 (만원)</label>
          <input
            type="number"
            value={formData.annualIncome}
            onChange={(e) => handleInputChange('annualIncome', parseInt(e.target.value) || 0)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>
      </div>
      
      <h3 className="text-lg font-semibold">건강 상태</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">키 (cm)</label>
          <input
            type="number"
            value={formData.heightCm}
            onChange={(e) => handleInputChange('heightCm', parseInt(e.target.value) || 0)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700">몸무게 (kg)</label>
          <input
            type="number"
            step="0.1"
            value={formData.weightKg}
            onChange={(e) => handleInputChange('weightKg', parseFloat(e.target.value) || 0)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>
      </div>
      
      <div>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={formData.hasMedicalHistory}
            onChange={(e) => handleInputChange('hasMedicalHistory', e.target.checked)}
            className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
          <span className="ml-2 text-sm text-gray-700">과거 병력이 있음</span>
        </label>
      </div>
      
      {formData.hasMedicalHistory && (
        <div>
          <label className="block text-sm font-medium text-gray-700">병력 상세</label>
          <textarea
            value={formData.medicalHistoryDetails}
            onChange={(e) => handleInputChange('medicalHistoryDetails', e.target.value)}
            rows={3}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>
      )}
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold">보험 정보</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">보험금액 (만원) *</label>
          <input
            type="number"
            value={formData.insuranceAmount}
            onChange={(e) => handleInputChange('insuranceAmount', parseInt(e.target.value) || 0)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700">보험료 납입 방법</label>
          <select
            value={formData.premiumPaymentMethod}
            onChange={(e) => handleInputChange('premiumPaymentMethod', e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          >
            <option value="MONTHLY">월납</option>
            <option value="QUARTERLY">분기납</option>
            <option value="YEARLY">년납</option>
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700">수익자명</label>
          <input
            type="text"
            value={formData.beneficiaryName}
            onChange={(e) => handleInputChange('beneficiaryName', e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700">수익자와의 관계</label>
          <input
            type="text"
            value={formData.beneficiaryRelationship}
            onChange={(e) => handleInputChange('beneficiaryRelationship', e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>
      </div>
      
      <h3 className="text-lg font-semibold">동의 항목</h3>
      
      <div className="space-y-4">
        {agreements.map((agreement) => (
          <div key={agreement.id} className="border rounded-lg p-4">
            <label className="flex items-start">
              <input
                type="checkbox"
                checked={agreement.isAgreed}
                onChange={(e) => handleAgreementChange(agreement.agreementType, e.target.checked)}
                className="mt-1 rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-700">{agreement.agreementContent}</span>
            </label>
          </div>
        ))}
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold">전자서명</h3>
      
      <div className="border rounded-lg p-4">
        <div className="mb-4">
          <p className="text-sm text-gray-600 mb-2">
            아래 서명란에 서명해주세요. 이 서명은 전자서명법에 따라 법적 효력이 있습니다.
          </p>
        </div>
        
        <div className="border-2 border-gray-300 rounded-lg">
          <SignatureCanvas
            ref={(ref) => setSignaturePad(ref)}
            canvasProps={{
              className: 'w-full h-64'
            }}
            backgroundColor="white"
          />
        </div>
        
        <div className="mt-4 flex space-x-2">
          <button
            type="button"
            onClick={() => signaturePad?.clear()}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200"
          >
            지우기
          </button>
        </div>
      </div>
      
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-medium text-blue-900 mb-2">제출 전 확인사항</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• 모든 필수 정보가 정확히 입력되었는지 확인해주세요.</li>
          <li>• 모든 필수 동의 항목에 동의했는지 확인해주세요.</li>
          <li>• 전자서명이 완료되었는지 확인해주세요.</li>
          <li>• 제출 후에는 수정이 불가능합니다.</li>
        </ul>
      </div>
    </div>
  );

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">상품 정보를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-lg p-6">
          {/* 헤더 */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">청약서 작성</h1>
            <p className="text-gray-600">상품: {product.name}</p>
          </div>

          {/* 진행 단계 */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              {[1, 2, 3, 4].map((step) => (
                <div key={step} className="flex items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    currentStep >= step 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-200 text-gray-600'
                  }`}>
                    {step}
                  </div>
                  {step < 4 && (
                    <div className={`w-16 h-1 mx-2 ${
                      currentStep > step ? 'bg-blue-600' : 'bg-gray-200'
                    }`} />
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-2 text-sm text-gray-600">
              <span>기본정보</span>
              <span>직업/건강</span>
              <span>보험정보</span>
              <span>서명</span>
            </div>
          </div>

          {/* 에러 메시지 */}
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          )}

          {/* 폼 내용 */}
          <div className="mb-8">
            {currentStep === 1 && renderStep1()}
            {currentStep === 2 && renderStep2()}
            {currentStep === 3 && renderStep3()}
            {currentStep === 4 && renderStep4()}
          </div>

          {/* 버튼 */}
          <div className="flex justify-between">
            <button
              type="button"
              onClick={prevStep}
              disabled={currentStep === 1}
              className="px-6 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              이전
            </button>
            
            <div className="flex space-x-2">
              {currentStep < 4 ? (
                <button
                  type="button"
                  onClick={nextStep}
                  className="px-6 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700"
                >
                  다음
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="px-6 py-2 text-sm font-medium text-white bg-green-600 border border-transparent rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? '제출 중...' : '청약서 제출'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
