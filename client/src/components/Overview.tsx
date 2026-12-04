import React from 'react';
import type { OverviewSectionData } from '../types';
import { Brain, Trash2, Sparkles, Terminal, User, FileText, ArrowRight } from 'lucide-react';

interface OverviewProps {
  data?: OverviewSectionData;
}

export const Overview: React.FC<OverviewProps> = ({ data }) => {
  const problems = data?.problems || [];

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Brain': return <Brain className="w-6 h-6 text-indigo-600" />;
      case 'Trash2': return <Trash2 className="w-6 h-6 text-rose-600" />;
      case 'Sparkles': return <Sparkles className="w-6 h-6 text-blue-600" />;
      default: return <Sparkles className="w-6 h-6 text-blue-600" />;
    }
  };

  return (
    <section id="overview" className="py-20 lg:py-28 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold uppercase tracking-wider mb-3">
            <FileText className="w-3.5 h-3.5" />
            <span>PROJECT OVERVIEW</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            기획 배경 및 문제 정의
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
            바쁜 현대인의 일상에서 발생하는 식재료 낭비와 메뉴 결정의 피로감을 에이전틱 AI 협업 파이프라인으로 해결합니다.
          </p>
        </div>

        {/* Project Card summary (Notion Metadata) */}
        <div className="mb-16 bg-gradient-to-br from-slate-50 to-blue-50/50 rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 divide-y md:divide-y-0 md:divide-x divide-slate-200">
            
            <div className="flex items-start space-x-4">
              <div className="w-10 h-10 rounded-xl bg-blue-600/10 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <span className="text-xs font-bold text-blue-600 uppercase tracking-wider block">프로젝트명</span>
                <h4 className="text-lg font-extrabold text-slate-900 mt-0.5">
                  {data?.projectName || '스마트 키친 에이전트'}
                </h4>
                <p className="text-xs text-slate-500 mt-1">Smart Kitchen Agent</p>
              </div>
            </div>

            <div className="flex items-start space-x-4 pt-4 md:pt-0 md:pl-6">
              <div className="w-10 h-10 rounded-xl bg-indigo-600/10 flex items-center justify-center shrink-0">
                <User className="w-5 h-5 text-indigo-600" />
              </div>
              <div>
                <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider block">기획 및 연구자</span>
                <h4 className="text-lg font-extrabold text-slate-900 mt-0.5">
                  {data?.author || '202206212_문헌정보학과_이지용'}
                </h4>
                <p className="text-xs text-slate-500 mt-1">에이전틱 AI 프롬프트 주도 개발</p>
              </div>
            </div>

            <div className="flex items-start space-x-4 pt-4 md:pt-0 md:pl-6">
              <div className="w-10 h-10 rounded-xl bg-emerald-600/10 flex items-center justify-center shrink-0">
                <Terminal className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider block">개발 및 구현 도구</span>
                <h4 className="text-lg font-extrabold text-slate-900 mt-0.5">Claude CLI</h4>
                <p className="text-xs text-slate-500 mt-1">
                  터미널 환경 신속 코드 생성 & 에이전트 튜닝
                </p>
              </div>
            </div>

          </div>

          <div className="mt-6 pt-6 border-t border-slate-200">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">한 줄 핵심 소개</span>
            <p className="text-base font-semibold text-slate-800 mt-1">
              "{data?.oneLineSummary || '냉장고 속 잔여 식재료를 기반으로 맞춤형 식단을 자동 구성하고, 부족한 재료의 장보기까지 책임지는 생활 밀착형 AI 에이전트 서비스.'}"
            </p>
          </div>
        </div>

        {/* 3 Major Problems & Solved Values */}
        <div id="problems" className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {problems.map((prob, idx) => (
            <div
              key={idx}
              className="flex flex-col bg-white rounded-2xl p-8 border border-slate-200 hover:border-blue-400 hover:shadow-lg transition-all duration-300 group"
            >
              <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                {getIcon(prob.icon)}
              </div>
              
              <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-blue-600 transition-colors">
                {prob.title}
              </h3>
              
              <p className="text-sm text-slate-600 leading-relaxed flex-grow">
                {prob.desc}
              </p>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center text-xs font-semibold text-blue-600">
                <span>핵심 해결 가치</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
