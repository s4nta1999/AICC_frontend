'use client';

import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

interface ChatMessage {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  sources?: Source[];
  confidence?: number;
}

interface Source {
  document_index: number;
  document_name: string;
  search_type: string;
  vector_score?: number;
  bm25_score?: number;
  page_info: string;
  section: string;
  doc_type: string;
  text_preview: string;
}

interface Product {
  id: string;
  name: string;
  category_name: string;
}

export default function ChatPage() {
  const searchParams = useSearchParams();
  const productId = searchParams.get('productId');
  
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // 상품 정보 로드
    if (productId) {
      loadProduct();
    }
    
    // 초기 환영 메시지
    const welcomeMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'assistant',
      content: '안녕하세요! 보험 상품에 대해 궁금한 점이 있으시면 언제든 물어보세요. 등록된 모든 상품의 약관과 설명서를 바탕으로 정확한 답변을 드리겠습니다.',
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

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: inputMessage.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:8080/api/rag/query', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: userMessage.content,
          productId: null  // 모든 상품 통합 검색
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        const assistantMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          type: 'assistant',
          content: data.answer || '죄송합니다. 답변을 생성할 수 없습니다.',
          timestamp: new Date(),
          sources: data.sources || []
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
      {/* 헤더 */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link 
                href={productId ? `/products/${productId}` : '/'}
                className="text-blue-600 hover:text-blue-800 font-medium"
              >
                ← 뒤로가기
              </Link>
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  AI 보험 상담
                </h1>
                {product && (
                  <p className="text-sm text-gray-600">
                    {product.name} ({product.category_name})
                  </p>
                )}
              </div>
            </div>
            <div className="text-sm text-gray-500">
              GPT-4o-mini 기반 하이브리드 검색
            </div>
          </div>
        </div>
      </div>

      {/* 채팅 영역 */}
      <div className="flex-1 max-w-4xl mx-auto w-full px-4 py-6">
        <div className="bg-white rounded-lg shadow-sm border h-full flex flex-col">
          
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
                  
                  {/* 출처 정보 (AI 응답만) */}
                  {message.type === 'assistant' && message.sources && message.sources.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <div className="text-xs text-gray-600 mb-2">
                        <span className="font-medium">참고 자료</span>
                      </div>
                      <div className="space-y-1">
                        {message.sources.map((source, index) => (
                          <div key={index} className="text-xs text-gray-700 bg-white rounded p-2">
                            <div className="flex items-center justify-between">
                              <span className="font-medium">
                                {source.document_name || (source.doc_type === 'brochure' ? '상품설명서' : '약관')} - {source.section}
                              </span>
                              <span className="text-blue-600">{source.page_info}</span>
                            </div>
                            <div className="flex items-center justify-between mt-1 text-gray-500">
                              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                                {source.search_type === 'vector' ? '벡터검색' : 'BM25검색'}
                              </span>
                              <div className="flex space-x-2 text-xs">
                                {source.vector_score !== undefined && source.vector_score !== null && (
                                  <span>벡터: {source.vector_score.toFixed(3)}</span>
                                )}
                                {source.bm25_score !== undefined && source.bm25_score !== null && (
                                  <span>BM25: {source.bm25_score.toFixed(3)}</span>
                                )}
                              </div>
                            </div>
                            {source.text_preview && (
                              <div className="mt-1 text-xs text-gray-600 italic">
                                "{source.text_preview}"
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

          {/* 입력 영역 */}
          <div className="border-t p-4">
            <div className="flex space-x-3">
              <input
                ref={inputRef}
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="보험에 대해 궁금한 점을 물어보세요..."
                className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={isLoading}
              />
              <button
                onClick={sendMessage}
                disabled={!inputMessage.trim() || isLoading}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                전송
              </button>
            </div>
            <div className="text-xs text-gray-500 mt-2">
              Enter로 전송, Shift+Enter로 줄바꿈
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}