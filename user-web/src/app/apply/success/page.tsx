'use client';

import React from 'react';
import Link from 'next/link';

export default function ApplicationSuccessPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12">
      <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          {/* 성공 아이콘 */}
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-6">
            <svg
              className="h-6 w-6 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>

          {/* 제목 */}
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            청약서 제출 완료!
          </h1>

          {/* 설명 */}
          <p className="text-gray-600 mb-8">
            청약서가 성공적으로 제출되었습니다. 
            <br />
            검토 후 연락드리겠습니다.
          </p>

          {/* 안내사항 */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
            <h3 className="font-medium text-blue-900 mb-2">다음 단계</h3>
            <ul className="text-sm text-blue-800 space-y-1 text-left">
              <li>• 청약서 검토 (1-2일 소요)</li>
              <li>• 승인/거절 결과 안내</li>
              <li>• 승인 시 계약 체결 진행</li>
            </ul>
          </div>

          {/* 버튼들 */}
          <div className="space-y-3">
            <Link
              href="/"
              className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              홈으로 돌아가기
            </Link>
            
            <Link
              href="/products"
              className="w-full inline-flex justify-center items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              다른 상품 보기
            </Link>
          </div>

          {/* 문의 안내 */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-500">
              문의사항이 있으시면{' '}
              <a href="tel:1588-0000" className="text-blue-600 hover:text-blue-500">
                1588-0000
              </a>
              으로 연락주세요.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
