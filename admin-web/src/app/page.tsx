'use client';

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchDashboardStats, fetchApplications, DashboardStats, Application } from "../lib/api";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Pie } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function ApplicationListPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [clearingData, setClearingData] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [statsData, applicationsData] = await Promise.all([
        fetchDashboardStats(),
        fetchApplications()
      ]);
      setStats(statsData);
      setApplications(applicationsData);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : '데이터 로드 실패');
    } finally {
      setLoading(false);
    }
  };

  const clearAllData = async () => {
    if (!confirm('정말로 모든 데이터를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.')) {
      return;
    }

    try {
      setClearingData(true);
      const response = await fetch('http://localhost:8080/api/admin/clear-all-data', {
        method: 'DELETE',
      });
      
      if (response.ok) {
        alert('모든 데이터가 성공적으로 삭제되었습니다.');
        loadDashboardData(); // 데이터 새로고침
      } else {
        const errorData = await response.json();
        alert('데이터 삭제 실패: ' + errorData.error);
      }
    } catch (err) {
      alert('데이터 삭제 중 오류가 발생했습니다: ' + err);
    } finally {
      setClearingData(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusMap = {
      'PENDING': { text: '심사 대기', className: 'bg-yellow-100 text-yellow-800' },
      'APPROVED': { text: '승인 완료', className: 'bg-green-100 text-green-800' },
      'REJECTED': { text: '거절', className: 'bg-red-100 text-red-800' },
      'CANCELLED': { text: '취소', className: 'bg-gray-100 text-gray-800' }
    };
    
    const statusInfo = statusMap[status as keyof typeof statusMap] || { text: status, className: 'bg-gray-100 text-gray-800' };
    
    return (
      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${statusInfo.className}`}>
        {statusInfo.text}
      </span>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ko-KR');
  };

  const formatPremium = (premium: number) => {
    return new Intl.NumberFormat('ko-KR').format(premium) + '원';
  };

  if (loading) {
  return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">데이터를 불러오는 중...</p>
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
            onClick={loadDashboardData}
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
      {/* 데스크톱 최적화 헤더 */}
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <div className="bg-white bg-opacity-20 p-2 rounded-lg">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z"/>
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-bold">AICC 관리자</h1>
                <p className="text-blue-100 text-sm">보험 상품 및 신청 관리</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right text-sm">
                <div className="text-blue-100">관리자</div>
                <div className="text-white font-medium">admin@aicc.com</div>
              </div>
              <button
                onClick={clearAllData}
                disabled={clearingData}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {clearingData ? '🗑️ 삭제 중...' : '🗑️ 데이터 삭제'}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 데스크톱 레이아웃 */}
      <div className="max-w-6xl mx-auto p-6">
        <div className="grid grid-cols-12 gap-6">
          {/* 사이드바 */}
          <div className="col-span-3">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
              <h3 className="font-semibold text-gray-900 mb-4">📊 빠른 메뉴</h3>
              <nav className="space-y-2">
                <Link href="/products" className="flex items-center p-2 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors">
                  <span className="mr-3">📋</span>
                  상품 목록
                </Link>
                <Link href="/products/new" className="flex items-center p-2 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors">
                  <span className="mr-3">➕</span>
                  상품 등록
                </Link>
                <Link href="/applications" className="flex items-center p-2 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors">
                  <span className="mr-3">📄</span>
                  신청 관리
                </Link>
              </nav>
            </div>

            {/* 상품 관리 정보 카드 */}
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 border border-blue-200">
              <div className="flex items-center mb-3">
                <span className="text-2xl mr-2">🏥</span>
                <h3 className="font-semibold text-blue-900">상품 관리</h3>
              </div>
              <p className="text-blue-800 text-sm leading-relaxed">
                보험 상품을 등록하고 PDF 문서를 업로드하여 AI 상담 시스템에서 활용할 수 있습니다.
              </p>
              <div className="mt-3 flex space-x-2">
                <Link
                  href="/products"
                  className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                >
                  관리하기
                </Link>
                <Link
                  href="/products/new"
                  className="bg-white text-blue-600 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors border border-blue-200"
                >
                  + 등록
                </Link>
              </div>
            </div>
          </div>

          {/* 메인 콘텐츠 */}
          <div className="col-span-9">
            {/* 통계 카드 */}
            <div className="grid grid-cols-4 gap-4 mb-6">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-yellow-600">{stats?.pendingApplications || 0}</div>
                    <div className="text-sm text-gray-600">심사 대기</div>
                  </div>
                  <div className="bg-yellow-100 p-2 rounded-lg">
                    <span className="text-yellow-600 text-xl">⏳</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-green-600">{stats?.approvedApplications || 0}</div>
                    <div className="text-sm text-gray-600">승인 완료</div>
                  </div>
                  <div className="bg-green-100 p-2 rounded-lg">
                    <span className="text-green-600 text-xl">✅</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-red-600">{stats?.rejectedApplications || 0}</div>
                    <div className="text-sm text-gray-600">거절</div>
                  </div>
                  <div className="bg-red-100 p-2 rounded-lg">
                    <span className="text-red-600 text-xl">❌</span>
                  </div>
                </div>
              </div>

              {/* 파이차트 카드 */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                <div className="text-center">
                  <div className="text-sm text-gray-600 mb-2">신청 현황</div>
                  <div className="w-24 h-24 mx-auto">
                    {stats && (stats.pendingApplications > 0 || stats.approvedApplications > 0 || stats.rejectedApplications > 0) ? (
                      <Pie
                        data={{
                          labels: ['심사 대기', '승인 완료', '거절'],
                          datasets: [
                            {
                              data: [
                                stats.pendingApplications || 0,
                                stats.approvedApplications || 0,
                                stats.rejectedApplications || 0
                              ],
                              backgroundColor: [
                                '#EAB308', // yellow-500
                                '#22C55E', // green-500
                                '#EF4444'  // red-500
                              ],
                              borderWidth: 0,
                            },
                          ],
                        }}
                        options={{
                          responsive: true,
                          maintainAspectRatio: true,
                          plugins: {
                            legend: {
                              display: false,
                            },
                            tooltip: {
                              callbacks: {
                                label: function(context) {
                                  const label = context.label || '';
                                  const value = context.parsed || 0;
                                  const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
                                  const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
                                  return `${label}: ${value}건 (${percentage}%)`;
                                }
                              }
                            }
                          },
                        }}
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full text-gray-400">
                        <span className="text-2xl">📊</span>
                      </div>
                    )}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    총 {stats?.totalApplications || 0}건
                  </div>
                </div>
              </div>
            </div>

            {/* 신청 목록 */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center space-x-2">
                    <span className="text-xl">📋</span>
                    <h3 className="text-lg font-semibold text-gray-900">신청 목록</h3>
                  </div>
                  <div className="flex space-x-3">
                    <select 
                      className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                    >
                      <option value="">전체 상태</option>
                      <option value="PENDING">심사 대기</option>
                      <option value="APPROVED">승인 완료</option>
                      <option value="REJECTED">거절</option>
                      <option value="CANCELLED">취소</option>
                    </select>
                    <button 
                      onClick={loadDashboardData}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm font-medium transition-colors"
                    >
                      🔄 새로고침
                    </button>
                  </div>
                </div>

                <div className="overflow-hidden rounded-lg border border-gray-200">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          신청일
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          고객명
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          상품명
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          상태
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          보험료
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          작업
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {applications.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-6 py-8 text-center">
                            <div className="text-gray-400">
                              <span className="text-4xl block mb-2">📭</span>
                              <div className="text-gray-500">신청 내역이 없습니다.</div>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        applications.map((application) => (
                          <tr key={application.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {formatDate(application.application_date)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {application.applicant_name || 'N/A'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {application.product_name || 'N/A'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              {getStatusBadge(application.application_status)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                              {formatPremium(application.premium_amount || 0)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <Link
                                href={`/applications/${application.id}`}
                                className="bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 transition-colors"
                              >
                                상세보기
                              </Link>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
