import React from 'react';
import type { HeroSectionData, ThemeSettings } from '../types';
import { Sparkles, ArrowRight, Layers } from 'lucide-react';

interface HeroProps {
  data?: HeroSectionData;
  theme?: ThemeSettings;
}

export const Hero: React.FC<HeroProps> = ({ data, theme }) => {
  const primary = theme?.primaryColor || '#2563EB';

  const stats = data?.stats || [
    { label: '추론 및 계획 지연시간', value: '3초 이내', desc: '초고속 멀티에이전트 파이프라인' },
    { label: '식재료 추출 정확도', value: '92.4%', desc: '비정형 텍스트 및 영수증 변환' },
    { label: '식사 결정 피로 단축', value: '25분 → 1분', desc: '원클릭 맞춤 식단 도출' },
    { label: '음식물 쓰레기 절감', value: '최대 40%', desc: '유통기한 임박 식재료 우선 소진' }
  ];

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-white pt-20 pb-24 lg:pt-28 lg:pb-32">
      {/* Background Decorative Grid and Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/40 via-transparent to-transparent pointer-events-none" />
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Badge */}
        <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-slate-800/80 border border-slate-700/80 text-blue-400 text-xs sm:text-sm font-semibold mb-8 backdrop-blur-md shadow-inner animate-pulse-subtle">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>{data?.badge || 'Claude CLI 기반 · Prompt-Driven Development 완성작'}</span>
        </div>

        {/* Main Title */}
        <div className="max-w-4xl">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight mb-6">
            {data?.titleMain || '냉장고 속 식재료로 완성하는'} <br className="hidden sm:inline" />
            <span 
              className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-sky-300 to-indigo-300"
            >
              {data?.titleHighlight || '자율형 스마트 키친 에이전트'}
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-300 leading-relaxed font-normal max-w-3xl mb-10">
            {data?.subtitle || '냉장고 속 잔여 식재료를 스스로 인지하고 최적의 식단을 자동 구성하며, 부족한 재료의 장보기까지 책임지는 자율 실행형 에이전틱(Agentic) AI 솔루션입니다.'}
          </p>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-3 sm:space-y-0 sm:space-x-4 mb-16">
            <a
              href={data?.primaryButtonLink || '#interactive-demo'}
              className="inline-flex items-center justify-center space-x-2 px-8 py-4 rounded-xl text-white font-bold text-base shadow-lg shadow-blue-500/30 hover:scale-[1.02] active:scale-[0.98] transition"
              style={{ backgroundColor: primary }}
            >
              <span>{data?.primaryButtonText || '에이전트 실시간 실행하기 →'}</span>
              <ArrowRight className="w-5 h-5" />
            </a>

            <a
              href={data?.secondaryButtonLink || '#overview'}
              className="inline-flex items-center justify-center space-x-2 px-6 py-4 rounded-xl text-slate-200 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 font-semibold text-base transition"
            >
              <Layers className="w-5 h-5 text-slate-400" />
              <span>{data?.secondaryButtonText || '기획안 & 아키텍처 보기'}</span>
            </a>
          </div>
        </div>

        {/* Key Metrics / Highlights Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-6 pt-8 border-t border-slate-800">
          {stats.map((stat, idx) => (
            <div 
              key={idx}
              className="p-5 rounded-2xl bg-slate-800/40 border border-slate-700/50 backdrop-blur-sm hover:border-blue-500/40 transition group"
            >
              <div className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300 mb-1 group-hover:scale-105 transition-transform origin-left">
                {stat.value}
              </div>
              <div className="text-sm font-bold text-white mb-1">
                {stat.label}
              </div>
              <div className="text-xs text-slate-400">
                {stat.desc}
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
