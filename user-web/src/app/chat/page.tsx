'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';

interface ChatMessage {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  sources?: Source[];
  confidence?: number;
  // 전문 에이전트 시스템 필드들
  selected_agent?: string;
  quality_score?: number;
  enhancement_applied?: boolean;
  execution_trace?: ExecutionStep[];
  agent_type?: string;
  workflow_steps?: number;
}

interface ExecutionStep {
  step: string;
  timestamp: string;
  [key: string]: string | number | boolean;
}

interface Source {
  document_index: number;
  document_name: string;
  search_type: string;
  vector_score?: number;
  vector_score_raw?: number;
  bm25_score?: number;
  page_info: string;
  section: string;
  doc_type: string;
  doc_type_raw?: string;
  text_preview: string;
}

interface Product {
  id: string;
  name: string;
  category_name: string;
}

interface ConversationCard {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  keywords?: string[];
}

interface ConversationCards {
  help_types: ConversationCard[];
  insurance_types: ConversationCard[];
  sample_questions: {
    [key: string]: string[];
  };
}

function ChatPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const productId = searchParams.get('productId');
  
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState<string | null>(null);

  // 전문 에이전트 시스템만 사용 (토글 제거)
  const [suggestedQuestions, setSuggestedQuestions] = useState<{
    product_recommendation?: string[];
    product_details?: string[];
    coverage_benefits?: string[];
    terms_explanation?: string[];
  } | null>(null);
  const [sessionId, setSessionId] = useState<string>('');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // 인증 확인
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    // 세션 ID 생성 (브라우저 세션 기반)
    const generateSessionId = () => {
      const existing = sessionStorage.getItem('aicc-session-id');
      if (existing) {
        return existing;
      }
      const newSessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      sessionStorage.setItem('aicc-session-id', newSessionId);
      return newSessionId;
    };
    
    const currentSessionId = generateSessionId();
    setSessionId(currentSessionId);
    
    // 상품 정보 로드
    if (productId) {
      loadProduct();
      // 상품이 선택된 경우 컨텍스트 자동 설정 (sessionId 전달)
      updateProductContext(productId, currentSessionId);
    }
    
    // 후보 질문 로드
    loadSuggestedQuestions();
    
    // 초기 환영 메시지 (상품별로 맞춤화)
    const welcomeMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'assistant',
      content: productId 
        ? '안녕하세요! 선택하신 보험 상품에 대해 상담해 드리겠습니다. 궁금한 점을 물어보세요!'
        : '안녕하세요! 보험 상담 AI입니다. 무엇을 도와드릴까요?',
      timestamp: new Date()
    };
    
    setMessages([welcomeMessage]);
  }, [productId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadProduct = async () => {
    try {
      const response = await fetch(`http://localhost:8080/api/user/products/${productId}`);
      if (response.ok) {
        const productData = await response.json();
        setProduct(productData);
      }
    } catch (error) {
      console.error('상품 정보 로드 실패:', error);
    }
  };

  const loadSuggestedQuestions = async () => {
    try {
      const response = await fetch('http://localhost:8003/rag/suggested-questions');
      if (response.ok) {
        const questionsData = await response.json();
        setSuggestedQuestions(questionsData.suggested_questions);
      }
    } catch (error) {
      console.error('후보 질문 로드 실패:', error);
    }
  };

  const updateProductContext = async (productId: string, sessionId: string) => {
    try {
      // 상품 정보를 먼저 가져온 후 컨텍스트 설정
      const productResponse = await fetch(`http://localhost:8080/api/user/products/${productId}`);
      if (productResponse.ok) {
        const productData = await productResponse.json();
        
        // Python API에 컨텍스트 업데이트 요청
        const contextResponse = await fetch(`http://localhost:8003/context/update?session_id=${sessionId}&product_id=${productId}&product_name=${encodeURIComponent(productData.name)}`, {
          method: 'POST',
        });
        
        if (contextResponse.ok) {
          console.log(`상품 컨텍스트 설정 완료: ${productData.name}`);
        }
      }
    } catch (error) {
      console.error('상품 컨텍스트 설정 실패:', error);
    }
  };



  const addMessage = (type: 'user' | 'assistant', content: string, sources?: Source[]) => {
    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      type,
      content,
      timestamp: new Date(),
      sources
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const sendMessage = async (message?: string) => {
    const messageToSend = message || inputMessage.trim();
    if (!messageToSend || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: messageToSend,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);
    setError(null);

    try {
      // 전문 에이전트 시스템 사용
      const apiEndpoint = 'http://localhost:8003/rag/specialized-agents-query';

      const response = await fetch(apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: messageToSend,
          product_id: productId || null,
          session_id: sessionId
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      // LangGraph 워크플로우는 success 필드가 있고, 다른 API는 answer 필드로 판단
      if (data.success || data.answer) {
        const assistantMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          type: 'assistant',
          content: data.answer || '죄송합니다. 답변을 생성할 수 없습니다.',
          timestamp: new Date(),
          sources: data.sources || [],
          // 전문 에이전트 시스템 데이터
          selected_agent: data.selected_agent,
          confidence: data.confidence,
          quality_score: data.quality_score,
          enhancement_applied: data.enhancement_applied,
          execution_trace: data.execution_trace,
          agent_type: data.agent_type,
          workflow_steps: data.workflow_steps
        };

        setMessages(prev => [...prev, assistantMessage]);
      } else {
        throw new Error(data.error || 'RAG 질의 실패');
      }
    } catch (error) {
      console.error('메시지 전송 실패:', error);
      setError('메시지 전송 중 오류가 발생했습니다. 다시 시도해주세요.');
      
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: '죄송합니다. 일시적인 오류가 발생했습니다. 잠시 후 다시 시도해주세요.',
        timestamp: new Date()
      };

      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };



  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* 모바일 최적화 헤더 */}
      <div className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <Link 
              href={productId ? `/products/${productId}` : '/'}
              className="flex items-center text-blue-600"
            >
              <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span className="text-sm font-medium">뒤로</span>
            </Link>
            
            <div className="flex-1 text-center">
              <h1 className="text-base font-bold text-gray-900">
                🤖 AI 보험 상담
              </h1>
              {product && (
                <p className="text-xs text-gray-600 truncate">
                  {product.name}
                </p>
              )}
            </div>

            {/* 세션 ID 표시 */}
            <div className="text-xs text-gray-500">
              🤖 AI 전문상담
            </div>
          </div>
        </div>
      </div>

      {/* 모바일 최적화 채팅 영역 */}
      <div className="flex-1 flex flex-col">
        <div className="flex-1 flex flex-col">
          


          {/* 메시지 목록 */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg px-4 py-3 ${
                    message.type === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  {/* 메시지 내용 */}
                  <div className="whitespace-pre-wrap">{message.content}</div>
                  
                  {/* 전문 에이전트 워크플로우 정보 */}
                  {message.type === 'assistant' && (message.quality_score !== undefined || message.agent_type || message.selected_agent) && (
                    <div className="mt-3 pt-3 border-t border-green-200">
                      <div className="text-xs text-green-700 mb-2">
                        <span className="font-medium">🤖 전문 에이전트 정보</span>
                      </div>
                      <div className="space-y-2">
                        {/* 에이전트 타입 */}
                        {(message.agent_type || message.selected_agent) && (
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-gray-600">선택된 에이전트:</span>
                            <span className="bg-green-100 text-green-800 px-2 py-1 rounded">
                              {message.selected_agent === 'product_recommendation' ? '🎯 상품추천 에이전트' : 
                               message.selected_agent === 'product_details' ? '📋 상품설명 에이전트' : 
                               message.selected_agent === 'terms_explanation' ? '⚖️ 약관 에이전트' :
                               message.agent_type === 'product' ? '상품 에이전트' : 
                               message.agent_type === 'terms' ? '약관 에이전트' : 
                               message.agent_type === 'combined' ? '통합 에이전트' : 
                               (message.agent_type || message.selected_agent)}
                            </span>
                          </div>
                        )}
                        
                        {/* 품질 점수 */}
                        {message.quality_score !== undefined && (
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-gray-600">품질 점수:</span>
                            <div className="flex items-center space-x-2">
                              <div className="w-16 bg-gray-200 rounded-full h-2">
                                <div 
                                  className="bg-green-600 h-2 rounded-full" 
                                  style={{width: `${message.quality_score * 100}%`}}
                                ></div>
                              </div>
                              <span className="text-green-600 font-medium">
                                {(message.quality_score * 100).toFixed(0)}%
                              </span>
                            </div>
                          </div>
                        )}
                        
                        {/* 개선 적용 여부 */}
                        {message.enhancement_applied && (
                          <div className="text-xs text-green-600">
                            ✨ 답변이 자동으로 개선되었습니다
                          </div>
                        )}
                        
                        {/* 워크플로우 단계 수 */}
                        {message.workflow_steps && (
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-gray-600">실행 단계:</span>
                            <span className="text-blue-600">{message.workflow_steps}단계</span>
                          </div>
                        )}
                        
                        {/* 신뢰도 */}
                        {message.confidence !== undefined && (
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-gray-600">신뢰도:</span>
                            <span className="text-blue-600">{(message.confidence * 100).toFixed(0)}%</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                  
                  {/* 출처 정보 (AI 응답만) - 개선된 버전 */}
                  {message.type === 'assistant' && message.sources && message.sources.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <div className="text-xs text-gray-600 mb-2">
                        <span className="font-medium">📚 참고 자료 ({message.sources.length}개)</span>
                      </div>
                      <div className="space-y-2">
                        {message.sources.map((source, index) => (
                          <div key={index} className="text-xs text-gray-700 bg-white rounded p-2 border border-gray-100">
                            {/* 문서명과 페이지 정보 */}
                            <div className="flex items-center justify-between mb-1">
                              <span className="font-medium text-gray-900">
                                {source.document_name || '문서'}
                              </span>
                              <span className="text-blue-600 font-medium">{source.page_info}</span>
                            </div>
                            
                            {/* 문서 타입과 검색 방법 */}
                            <div className="flex items-center justify-between mb-1">
                              <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">
                                {source.doc_type || '기타'}
                              </span>
                              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                                {source.search_type === 'vector' ? '벡터검색' : 'BM25검색'}
                              </span>
                            </div>
                            
                            {/* 유사도 점수 (정규화된 벡터 점수) */}
                            {source.vector_score !== undefined && source.vector_score !== null && (
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-gray-600">유사도:</span>
                                <div className="flex items-center space-x-2">
                                  <div className="w-16 bg-gray-200 rounded-full h-2">
                                    <div 
                                      className="bg-blue-600 h-2 rounded-full" 
                                      style={{width: `${source.vector_score * 100}%`}}
                                    ></div>
                                  </div>
                                  <span className="text-blue-600 font-medium">
                                    {(source.vector_score * 100).toFixed(0)}%
                                  </span>
                                </div>
                              </div>
                            )}
                            
                            {/* 원본 점수 (디버깅용) */}
                            <div className="flex space-x-3 text-xs text-gray-500">
                              {source.vector_score_raw !== undefined && source.vector_score_raw !== null && (
                                <span>원본벡터: {source.vector_score_raw}</span>
                              )}
                              {source.bm25_score !== undefined && source.bm25_score !== null && (
                                <span>BM25: {source.bm25_score}</span>
                              )}
                            </div>
                            
                            {/* 텍스트 미리보기 */}
                            {source.text_preview && (
                              <div className="mt-2 text-xs text-gray-600 italic bg-gray-50 p-2 rounded">
                                &quot;{source.text_preview}&quot;
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* 타임스탬프 */}
                  <div
                    className={`text-xs mt-2 ${
                      message.type === 'user' ? 'text-blue-100' : 'text-gray-500'
                    }`}
                  >
                    {message.timestamp.toLocaleTimeString()}
                  </div>
                </div>
              </div>
            ))}
            
            {/* 로딩 표시 */}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 rounded-lg px-4 py-3 max-w-[80%]">
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                    <span className="text-gray-600">답변을 생성하고 있습니다...</span>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* 에러 메시지 */}
          {error && (
            <div className="px-4 py-2 bg-red-50 border-t border-red-200">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* 후보 질문 버튼들 */}
          {suggestedQuestions && (
            <div className="bg-gray-50 border-t p-3">
              <div className="mb-2">
                <span className="text-xs font-medium text-gray-600">💡 추천 질문</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {/* 상품추천 질문들 */}
                {suggestedQuestions.product_recommendation?.slice(0, 2).map((question: string, index: number) => (
                  <button
                    key={`rec-${index}`}
                    onClick={() => {
                      setInputMessage(question);
                      sendMessage(question);
                    }}
                    className="bg-blue-100 text-blue-800 px-3 py-1.5 rounded-full text-xs hover:bg-blue-200 transition-colors"
                  >
                    {question}
                  </button>
                ))}
                
                {/* 상품상세 질문들 */}
                {suggestedQuestions.product_details?.slice(0, 2).map((question: string, index: number) => (
                  <button
                    key={`det-${index}`}
                    onClick={() => {
                      setInputMessage(question);
                      sendMessage(question);
                    }}
                    className="bg-green-100 text-green-800 px-3 py-1.5 rounded-full text-xs hover:bg-green-200 transition-colors"
                  >
                    {question}
                  </button>
                ))}
                
                {/* 약관 질문들 */}
                {suggestedQuestions.terms_explanation?.slice(0, 1).map((question: string, index: number) => (
                  <button
                    key={`terms-${index}`}
                    onClick={() => {
                      setInputMessage(question);
                      sendMessage(question);
                    }}
                    className="bg-purple-100 text-purple-800 px-3 py-1.5 rounded-full text-xs hover:bg-purple-200 transition-colors"
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 모바일 최적화 입력 영역 */}
          <div className="bg-white border-t p-4 sticky bottom-0">
            <div className="flex space-x-2">
              <input
                ref={inputRef}
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="궁금한 점을 물어보세요..."
                className="flex-1 border border-gray-300 rounded-full px-4 py-3 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                disabled={isLoading}
              />
              <button
                onClick={() => sendMessage()}
                disabled={!inputMessage.trim() || isLoading}
                className="bg-blue-600 text-white p-3 rounded-full hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isLoading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">로딩 중...</p>
      </div>
    </div>}>
      <ChatPageContent />
    </Suspense>
  );
}