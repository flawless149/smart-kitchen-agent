import React, { useState } from 'react';
import type { FaqSectionData, SiteGeneralInfo, ThemeSettings } from '../types';
import { ChevronDown, ChevronUp, HelpCircle, Mail, Phone, MapPin, Send, CheckCircle2 } from 'lucide-react';

interface FaqContactProps {
  faqData?: FaqSectionData;
  generalInfo?: SiteGeneralInfo;
  theme?: ThemeSettings;
}

export const FaqContact: React.FC<FaqContactProps> = ({ faqData, generalInfo, theme }) => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const items = faqData?.items || [];
  const primary = theme?.primaryColor || '#2563EB';

  // Inquiry Form State
  const [name, setName] = useState('');
  const [orgName, setOrgName] = useState('');
  const [contact, setContact] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const toggleFaq = (idx: number) => {
    setOpenIdx(openIdx === idx ? null : idx);
  };

  const handleSubmitInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !contact || !email) {
      alert('이름, 연락처, 이메일을 입력해주세요.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/public/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          org_name: orgName,
          contact,
          email,
          category: '에이전틱 AI 교육 및 솔루션 문의',
          message
        })
      });
      const data = await res.json();
      if (data.success) {
        setSubmitted(true);
        setName('');
        setOrgName('');
        setContact('');
        setEmail('');
        setMessage('');
      } else {
        alert(data.message || '접수 실패');
      }
    } catch (err) {
      alert('문의 전송 중 오류가 발생했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="faq" className="py-20 lg:py-28 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* FAQ Area */}
        <div className="max-w-3xl mx-auto mb-24">
          <div className="text-center mb-12">
            <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-bold uppercase tracking-wider mb-3">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>FREQUENTLY ASKED QUESTIONS</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              자주 묻는 질문 (FAQ)
            </h2>
            <p className="mt-3 text-base text-slate-600">
              스마트 키친 에이전트 프로젝트와 CMS 관리형 시스템에 대해 궁금한 점을 확인하세요.
            </p>
          </div>

          <div className="space-y-3.5">
            {items.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div
                  key={idx}
                  className={`rounded-2xl transition border overflow-hidden ${
                    isOpen 
                      ? 'bg-white border-blue-400 shadow-md ring-2 ring-blue-500/10' 
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <button
                    onClick={() => toggleFaq(idx)}
                    className="w-full py-4 px-6 text-left flex items-center justify-between font-bold text-base text-slate-900 focus:outline-none"
                  >
                    <span className="flex items-center space-x-3">
                      <span className="text-blue-600 font-extrabold text-sm">Q{idx + 1}.</span>
                      <span>{item.q}</span>
                    </span>
                    {isOpen ? <ChevronUp className="w-5 h-5 text-blue-600 shrink-0" /> : <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />}
                  </button>

                  {isOpen && (
                    <div className="px-6 pb-5 pt-1 text-sm text-slate-600 leading-relaxed border-t border-slate-100 bg-slate-50/50">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Contact Form & Info (YNCEDU style inquiry) */}
        <div id="contact" className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            
            {/* Left Contact Info (5 cols) */}
            <div className="lg:col-span-5 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-blue-600 uppercase tracking-wider block mb-2">
                  CONTACT & PARTNERSHIP
                </span>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-4">
                  AI 에이전틱 교육 & 프로젝트 문의
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-8">
                  대학 AI 교육, 맞춤형 캡스톤 프로젝트, 기업형 LLM 에이전트 도입에 관한 모든 상담을 환영합니다.
                </p>

                <div className="space-y-4 text-sm text-slate-700">
                  <div className="flex items-center space-x-3">
                    <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <Phone className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs text-slate-400 block font-medium">전화 상담</span>
                      <a href={`tel:${generalInfo?.contactPhone}`} className="font-bold hover:text-blue-600">
                        {generalInfo?.contactPhone || '010-2008-9232'}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs text-slate-400 block font-medium">이메일 문의</span>
                      <a href={`mailto:${generalInfo?.contactEmail}`} className="font-bold hover:text-indigo-600">
                        {generalInfo?.contactEmail || 'contact@smartkitchen-agent.ai'}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs text-slate-400 block font-medium">연구 및 교육 센터</span>
                      <span className="font-bold text-slate-800">
                        {generalInfo?.address || '서울특별시 서초구 강남대로 / 판교 AI 연구센터'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-100">
                <span className="text-xs text-slate-400 block">
                  {generalInfo?.mentorOrg || '대학 AI 교육 파트너 YNCEDU 협력 기획 모델'}
                </span>
                <span className="text-xs font-bold text-slate-700 mt-0.5 block">
                  {generalInfo?.authorName || '202206212 문헌정보학과 이지용'}
                </span>
              </div>
            </div>

            {/* Right Interactive Form (7 cols) */}
            <div className="lg:col-span-7 bg-slate-50 rounded-2xl p-6 sm:p-8 border border-slate-200">
              {submitted ? (
                <div className="py-12 text-center">
                  <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h4 className="text-xl font-bold text-slate-900 mb-2">문의가 성공적으로 접수되었습니다.</h4>
                  <p className="text-sm text-slate-600 max-w-sm mx-auto mb-6">
                    접수해주신 내용은 관리자 CMS 대시보드에 즉시 기록되었으며, 확인 후 빠르게 회신드리겠습니다.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="px-5 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800 transition"
                  >
                    추가 문의 작성하기
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitInquiry} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        성함 / 담당자명 <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="홍길동"
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-blue-500 shadow-2xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        소속 기관 / 학교 / 기업명
                      </label>
                      <input
                        type="text"
                        value={orgName}
                        onChange={(e) => setOrgName(e.target.value)}
                        placeholder="OO대학교 / OO기업"
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-blue-500 shadow-2xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        연락처 <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={contact}
                        onChange={(e) => setContact(e.target.value)}
                        placeholder="010-0000-0000"
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-blue-500 shadow-2xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        이메일 <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="user@example.com"
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-blue-500 shadow-2xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      상담 및 문의 내용
                    </label>
                    <textarea
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="에이전틱 AI 커리큘럼, 솔루션 연동 등 궁금한 내용을 자유롭게 적어주세요."
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-blue-500 shadow-2xs"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3.5 px-6 rounded-xl text-white font-bold text-sm shadow-md hover:opacity-95 transition flex items-center justify-center space-x-2 disabled:opacity-50"
                      style={{ backgroundColor: primary }}
                    >
                      <Send className="w-4 h-4" />
                      <span>{submitting ? '접수 처리 중...' : '문의사항 제출하기'}</span>
                    </button>
                    <p className="text-[11px] text-slate-400 text-center mt-2">
                      개인정보는 문의 답변을 위한 용도로만 안전하게 활용됩니다.
                    </p>
                  </div>
                </form>
              )}
            </div>

          </div>
        </div>

      </div>
    </section>
  );
};
