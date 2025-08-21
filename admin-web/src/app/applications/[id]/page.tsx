import Link from "next/link";

// 더미 신청 데이터
const dummyApplications = {
  "1": {
    id: "1",
    applicationDate: "2024-08-20",
    status: "심사 대기",
    customerName: "홍길동",
    contact: "010-1234-5678",
    email: "hong@example.com",
    birthDate: "1990-01-01",
    productName: "실비보험 플러스",
    category: "건강보험",
    premium: "월 45,000원",
    coverage: "기본 보장 + 수술비 보장",
    checklist: [
      { name: "보험약관 동의", checked: true },
      { name: "개인정보처리방침 동의", checked: true },
      { name: "고지의무 이행", checked: true }
    ],
    files: [
      { name: "신분증_사본.pdf", type: "신분증" },
      { name: "건강검진결과서.pdf", type: "건강검진" }
    ],
    chatLogs: [
      {
        customer: "실비보험의 보장 범위는 어떻게 되나요?",
        ai: "실비보험의 주요 보장 범위는 입원치료비, 통원치료비, 수술비 등입니다.",
        source: "실비보험 플러스 약관 제3조"
      }
    ]
  },
  "2": {
    id: "2",
    applicationDate: "2024-08-19",
    status: "승인 완료",
    customerName: "김철수",
    contact: "010-2345-6789",
    email: "kim@example.com",
    birthDate: "1985-05-15",
    productName: "종신보험 스탠다드",
    category: "생명보험",
    premium: "월 80,000원",
    coverage: "기본 보장",
    checklist: [
      { name: "보험약관 동의", checked: true },
      { name: "개인정보처리방침 동의", checked: true },
      { name: "고지의무 이행", checked: true }
    ],
    files: [
      { name: "신분증_사본.pdf", type: "신분증" }
    ],
    chatLogs: [
      {
        customer: "종신보험의 특징은 무엇인가요?",
        ai: "종신보험은 사망 시까지 보장이 지속되는 보험으로, 평생 보장을 원하는 분들에게 적합합니다.",
        source: "종신보험 스탠다드 약관 제2조"
      }
    ]
  },
  "3": {
    id: "3",
    applicationDate: "2024-08-18",
    status: "거절",
    customerName: "이영희",
    contact: "010-3456-7890",
    email: "lee@example.com",
    birthDate: "1992-12-20",
    productName: "암보험 특약",
    category: "특약",
    premium: "월 35,000원",
    coverage: "기본 보장",
    checklist: [
      { name: "보험약관 동의", checked: true },
      { name: "개인정보처리방침 동의", checked: true },
      { name: "고지의무 이행", checked: false }
    ],
    files: [
      { name: "신분증_사본.pdf", type: "신분증" }
    ],
    chatLogs: [
      {
        customer: "암보험의 대기기간은 얼마인가요?",
        ai: "암보험의 대기기간은 일반적으로 90일이며, 이 기간 동안 암 진단 시 보장되지 않습니다.",
        source: "암보험 특약 약관 제5조"
      }
    ]
  }
};

export default function ApplicationDetailPage({ params }: { params: { id: string } }) {
  const application = dummyApplications[params.id as keyof typeof dummyApplications];

  if (!application) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">신청을 찾을 수 없습니다</h1>
          <Link href="/" className="text-blue-600 hover:text-blue-500">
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
            <div className="flex items-center space-x-4">
              <Link href="/" className="text-sm text-blue-600 hover:text-blue-500">← 목록으로</Link>
              <h1 className="text-2xl font-bold text-gray-900">신청 상세 - {application.id}</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">admin@aicc.com</span>
              <button className="text-sm text-blue-600 hover:text-blue-500">로그아웃</button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* 메인 콘텐츠 */}
            <div className="lg:col-span-2 space-y-6">
              {/* 기본 정보 */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">기본 정보</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">신청일</label>
                      <p className="mt-1 text-sm text-gray-900">{application.applicationDate}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">상태</label>
                      <p className="mt-1">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          application.status === "심사 대기" ? "bg-yellow-100 text-yellow-800" :
                          application.status === "승인 완료" ? "bg-green-100 text-green-800" :
                          "bg-red-100 text-red-800"
                        }`}>
                          {application.status}
                        </span>
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">고객명</label>
                      <p className="mt-1 text-sm text-gray-900">{application.customerName}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">연락처</label>
                      <p className="mt-1 text-sm text-gray-900">{application.contact}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">이메일</label>
                      <p className="mt-1 text-sm text-gray-900">{application.email}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">생년월일</label>
                      <p className="mt-1 text-sm text-gray-900">{application.birthDate}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* 상품 정보 */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">상품 정보</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">상품명</label>
                      <p className="mt-1 text-sm text-gray-900">{application.productName}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">카테고리</label>
                      <p className="mt-1 text-sm text-gray-900">{application.category}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">보험료</label>
                      <p className="mt-1 text-sm text-gray-900">{application.premium}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">보장 선택</label>
                      <p className="mt-1 text-sm text-gray-900">{application.coverage}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* 체크리스트 */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">체크리스트</h3>
                  <div className="space-y-3">
                    {application.checklist.map((item, index) => (
                      <div key={index} className="flex items-center">
                        <span className={`flex-shrink-0 h-5 w-5 ${item.checked ? "text-green-500" : "text-red-500"}`}>
                          {item.checked ? "✓" : "✗"}
                        </span>
                        <span className="ml-3 text-sm text-gray-700">{item.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* 첨부 파일 */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">첨부 파일</h3>
                  <div className="space-y-2">
                    {application.files.map((file, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border border-gray-200 rounded-md">
                        <div className="flex items-center">
                          <span className="text-blue-500 mr-3">📄</span>
                          <span className="text-sm text-gray-900">{file.name}</span>
                        </div>
                        <button className="text-sm text-blue-600 hover:text-blue-500">다운로드</button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* AI 상담 기록 */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">AI 상담 기록</h3>
                  <div className="space-y-3">
                    {application.chatLogs.map((log, index) => (
                      <div key={index} className="bg-gray-50 p-3 rounded-md">
                        <p className="text-sm text-gray-600 mb-1">고객: {log.customer}</p>
                        <p className="text-sm text-gray-800">
                          AI: {log.ai}
                          <span className="text-xs text-blue-600 block mt-1">출처: {log.source}</span>
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* 사이드바 - 승인/거절 */}
            <div className="lg:col-span-1">
              <div className="bg-white shadow rounded-lg sticky top-6">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">심사 결정</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        결정
                      </label>
                      <select className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                        <option>승인</option>
                        <option>거절</option>
                        <option>보류</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        사유 (선택)
                      </label>
                      <textarea
                        rows={4}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="심사 사유를 입력하세요..."
                      />
                    </div>

                    <div className="pt-4 border-t border-gray-200">
                      <Link 
                        href="/"
                        className="w-full bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 font-medium block text-center"
                      >
                        승인
                      </Link>
                      <Link 
                        href="/"
                        className="w-full bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 font-medium mt-2 block text-center"
                      >
                        거절
                      </Link>
                      <Link 
                        href="/"
                        className="w-full bg-yellow-600 text-white px-4 py-2 rounded-md hover:bg-yellow-700 font-medium mt-2 block text-center"
                      >
                        보류
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
