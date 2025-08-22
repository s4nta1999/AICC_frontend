'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Application {
  id: string;
  product_id: string;
  product_name: string;
  category: string;
  applicant_name: string;
  applicant_birth_date: string;
  applicant_gender: string;
  applicant_phone: string;
  applicant_email: string;
  applicant_address: string;
  occupation: string;
  annual_income: number;
  insured_name?: string;
  insured_birth_date?: string;
  insured_gender?: string;
  insured_relationship?: string;
  coverage_amount: number;
  premium_amount: number;
  payment_method: string;
  payment_period: string;
  health_info?: any;
  privacy_consent: boolean;
  marketing_consent: boolean;
  terms_consent: boolean;
  application_status: string;
  application_date: string;
  review_date?: string;
  reviewer_id?: string;
  review_comments?: string;
  rejection_reason?: string;
  contract_number?: string;
  contract_start_date?: string;
  contract_end_date?: string;
}

export default function ApplicationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [reviewing, setReviewing] = useState(false);
  const [applicationId, setApplicationId] = useState<string>('');
  const [reviewData, setReviewData] = useState({
    status: '',
    comments: '',
    rejectionReason: '',
    reviewerId: 'admin' // 실제로는 로그인된 사용자 ID를 사용해야 함
  });

  useEffect(() => {
    const initializeParams = async () => {
      const resolvedParams = await params;
      setApplicationId(resolvedParams.id);
    };
    initializeParams();
  }, [params]);

  useEffect(() => {
    if (applicationId) {
      loadApplication();
    }
  }, [applicationId]);

  const loadApplication = async () => {
    if (!applicationId) return;
    
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:8080/api/applications/${applicationId}`);
      if (response.ok) {
        const data = await response.json();
        setApplication(data);
      } else {
        console.error('신청 정보 조회 실패');
      }
    } catch (error) {
      console.error('신청 정보 조회 실패:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async () => {
    if (!reviewData.status) {
      alert('심사 결과를 선택해주세요.');
      return;
    }

    if (reviewData.status === 'REJECTED' && !reviewData.rejectionReason) {
      alert('거절 사유를 입력해주세요.');
      return;
    }

    setReviewing(true);
    try {
      const response = await fetch(`http://localhost:8080/api/applications/${applicationId}/review`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(reviewData)
      });

      const result = await response.json();

      if (result.success) {
        alert(reviewData.status === 'APPROVED' ? '신청이 승인되었습니다.' : '신청이 거절되었습니다.');
        loadApplication(); // 업데이트된 정보 다시 로드
      } else {
        alert('심사 처리 중 오류가 발생했습니다: ' + result.error);
      }
    } catch (error) {
      console.error('심사 처리 실패:', error);
      alert('심사 처리 중 오류가 발생했습니다.');
    } finally {
      setReviewing(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <span className="inline-flex px-3 py-1 text-sm font-semibold rounded-full bg-yellow-100 text-yellow-800">대기중</span>;
      case 'APPROVED':
        return <span className="inline-flex px-3 py-1 text-sm font-semibold rounded-full bg-green-100 text-green-800">승인</span>;
      case 'REJECTED':
        return <span className="inline-flex px-3 py-1 text-sm font-semibold rounded-full bg-red-100 text-red-800">거절</span>;
      case 'CANCELLED':
        return <span className="inline-flex px-3 py-1 text-sm font-semibold rounded-full bg-gray-100 text-gray-800">취소</span>;
      default:
        return <span className="inline-flex px-3 py-1 text-sm font-semibold rounded-full bg-gray-100 text-gray-800">{status}</span>;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('ko-KR').format(amount) + '원';
  };

  const formatBirthDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ko-KR');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">신청 정보를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (!application) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">신청 정보를 찾을 수 없습니다.</p>
          <Link
            href="/applications"
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            목록으로 돌아가기
          </Link>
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
            <div className="flex items-center">
              <Link href="/applications" className="text-blue-600 hover:text-blue-800 mr-4">
                ← 신청 목록
              </Link>
              <h1 className="text-3xl font-bold text-gray-900">신청 상세</h1>
            </div>
            <div className="flex items-center space-x-3">
              {getStatusBadge(application.application_status)}
              <span className="text-sm text-gray-500">
                ID: {application.id.slice(0, 8)}
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 메인 콘텐츠 */}
          <div className="lg:col-span-2 space-y-6">
            {/* 상품 정보 */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">📋 상품 정보</h3>
              </div>
              <div className="px-6 py-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-500">상품명</label>
                    <p className="mt-1 text-sm text-gray-900">{application.product_name}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">카테고리</label>
                    <p className="mt-1 text-sm text-gray-900">{application.category}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">보장금액</label>
                    <p className="mt-1 text-sm text-gray-900 font-medium text-blue-600">
                      {formatAmount(application.coverage_amount)}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">월 보험료</label>
                    <p className="mt-1 text-sm text-gray-900 font-medium text-blue-600">
                      {formatAmount(application.premium_amount)}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">납입방법</label>
                    <p className="mt-1 text-sm text-gray-900">{application.payment_method}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">납입주기</label>
                    <p className="mt-1 text-sm text-gray-900">{application.payment_period}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* 신청자 정보 */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">👤 신청자 정보</h3>
              </div>
              <div className="px-6 py-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-500">이름</label>
                    <p className="mt-1 text-sm text-gray-900 font-medium">{application.applicant_name}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">생년월일</label>
                    <p className="mt-1 text-sm text-gray-900">{formatBirthDate(application.applicant_birth_date)}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">성별</label>
                    <p className="mt-1 text-sm text-gray-900">{application.applicant_gender}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">휴대폰</label>
                    <p className="mt-1 text-sm text-gray-900">{application.applicant_phone}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">이메일</label>
                    <p className="mt-1 text-sm text-gray-900">{application.applicant_email}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">직업</label>
                    <p className="mt-1 text-sm text-gray-900">{application.occupation}</p>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-500">주소</label>
                    <p className="mt-1 text-sm text-gray-900">{application.applicant_address}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">연간 소득</label>
                    <p className="mt-1 text-sm text-gray-900">{formatAmount(application.annual_income)}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* 피보험자 정보 (있는 경우) */}
            {application.insured_name && (
              <div className="bg-white shadow rounded-lg">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-medium text-gray-900">🏥 피보험자 정보</h3>
                </div>
                <div className="px-6 py-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-500">이름</label>
                      <p className="mt-1 text-sm text-gray-900 font-medium">{application.insured_name}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500">관계</label>
                      <p className="mt-1 text-sm text-gray-900">{application.insured_relationship}</p>
                    </div>
                    {application.insured_birth_date && (
                      <div>
                        <label className="block text-sm font-medium text-gray-500">생년월일</label>
                        <p className="mt-1 text-sm text-gray-900">{formatBirthDate(application.insured_birth_date)}</p>
                      </div>
                    )}
                    {application.insured_gender && (
                      <div>
                        <label className="block text-sm font-medium text-gray-500">성별</label>
                        <p className="mt-1 text-sm text-gray-900">{application.insured_gender}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 동의사항 */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">✅ 동의사항</h3>
              </div>
              <div className="px-6 py-4">
                <div className="space-y-3">
                  <div className="flex items-center">
                    <div className={`w-4 h-4 rounded-full mr-3 ${application.privacy_consent ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    <span className="text-sm text-gray-900">개인정보 수집 및 이용 동의</span>
                  </div>
                  <div className="flex items-center">
                    <div className={`w-4 h-4 rounded-full mr-3 ${application.terms_consent ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    <span className="text-sm text-gray-900">보험약관 동의</span>
                  </div>
                  <div className="flex items-center">
                    <div className={`w-4 h-4 rounded-full mr-3 ${application.marketing_consent ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                    <span className="text-sm text-gray-900">마케팅 정보 수신 동의 (선택)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 사이드바 */}
          <div className="space-y-6">
            {/* 신청 상태 */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">📊 신청 상태</h3>
              </div>
              <div className="px-6 py-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-500">신청일시</label>
                  <p className="mt-1 text-sm text-gray-900">{formatDate(application.application_date)}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">현재 상태</label>
                  <div className="mt-1">
                    {getStatusBadge(application.application_status)}
                  </div>
                </div>
                {application.review_date && (
                  <div>
                    <label className="block text-sm font-medium text-gray-500">심사일시</label>
                    <p className="mt-1 text-sm text-gray-900">{formatDate(application.review_date)}</p>
                  </div>
                )}
                {application.reviewer_id && (
                  <div>
                    <label className="block text-sm font-medium text-gray-500">심사자</label>
                    <p className="mt-1 text-sm text-gray-900">{application.reviewer_id}</p>
                  </div>
                )}
                {application.contract_number && (
                  <div>
                    <label className="block text-sm font-medium text-gray-500">계약번호</label>
                    <p className="mt-1 text-sm text-gray-900 font-mono">{application.contract_number}</p>
                  </div>
                )}
              </div>
            </div>

            {/* 심사 의견 (있는 경우) */}
            {(application.review_comments || application.rejection_reason) && (
              <div className="bg-white shadow rounded-lg">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-medium text-gray-900">💬 심사 의견</h3>
                </div>
                <div className="px-6 py-4 space-y-4">
                  {application.review_comments && (
                    <div>
                      <label className="block text-sm font-medium text-gray-500">심사 의견</label>
                      <p className="mt-1 text-sm text-gray-900">{application.review_comments}</p>
                    </div>
                  )}
                  {application.rejection_reason && (
                    <div>
                      <label className="block text-sm font-medium text-gray-500">거절 사유</label>
                      <p className="mt-1 text-sm text-red-600">{application.rejection_reason}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 심사 처리 (대기중인 경우만) */}
            {application.application_status === 'PENDING' && (
              <div className="bg-white shadow rounded-lg">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-medium text-gray-900">⚖️ 심사 처리</h3>
                </div>
                <div className="px-6 py-4 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      심사 결과 <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={reviewData.status}
                      onChange={(e) => setReviewData({ ...reviewData, status: e.target.value })}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="" className="text-gray-500">선택해주세요</option>
                      <option value="APPROVED" className="text-gray-900">승인</option>
                      <option value="REJECTED" className="text-gray-900">거절</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      심사 의견
                    </label>
                    <textarea
                      value={reviewData.comments}
                      onChange={(e) => setReviewData({ ...reviewData, comments: e.target.value })}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      rows={3}
                      placeholder="심사 의견을 입력하세요..."
                    />
                  </div>

                  {reviewData.status === 'REJECTED' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        거절 사유 <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        value={reviewData.rejectionReason}
                        onChange={(e) => setReviewData({ ...reviewData, rejectionReason: e.target.value })}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        rows={3}
                        placeholder="거절 사유를 입력하세요..."
                      />
                    </div>
                  )}

                  <button
                    onClick={handleReview}
                    disabled={reviewing || !reviewData.status}
                    className={`w-full py-2 px-4 rounded-md font-medium transition-colors ${
                      reviewing || !reviewData.status
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : reviewData.status === 'APPROVED'
                        ? 'bg-green-600 text-white hover:bg-green-700'
                        : 'bg-red-600 text-white hover:bg-red-700'
                    }`}
                  >
                    {reviewing ? '처리 중...' : reviewData.status === 'APPROVED' ? '승인하기' : reviewData.status === 'REJECTED' ? '거절하기' : '심사 처리'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}