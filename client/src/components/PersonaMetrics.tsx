import React from 'react';
import type { PersonaSectionData, EvalSectionData } from '../types';
import { Users, TrendingUp, CheckCircle, ShieldCheck, DollarSign, Award, Crown } from 'lucide-react';

interface PersonaMetricsProps {
  personaData?: PersonaSectionData;
  evalData?: EvalSectionData;
}

export const PersonaMetrics: React.FC<PersonaMetricsProps> = ({ personaData, evalData }) => {
  const personas = personaData?.personas || [];
  const bizModels = personaData?.businessModel || [];
  const metrics = evalData?.metrics || [];
  const safety = evalData?.safety || [];

  return (
    <section id="metrics" className="py-20 lg:py-28 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section 1: User Personas */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold uppercase tracking-wider mb-3">
            <Users className="w-3.5 h-3.5" />
            <span>TARGET USER PERSONAS</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            타겟 사용자 페르소나
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600">
            일상의 식재료 관리와 식사 준비에 어려움을 겪는 3대 핵심 타겟층에 맞춤형 가치를 제공합니다.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-24">
          {personas.map((p, idx) => (
            <div
              key={idx}
              className="bg-slate-50 rounded-2xl p-8 border border-slate-200 hover:border-blue-400 hover:shadow-lg transition flex flex-col justify-between"
            >
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-bold mb-4">
                  {p.tag}
                </span>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{p.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-6">{p.desc}</p>
              </div>

              <blockquote className="p-4 bg-white rounded-xl border border-slate-200/80 text-xs text-slate-700 italic font-medium leading-relaxed">
                {p.quote}
              </blockquote>
            </div>
          ))}
        </div>

        {/* Section 2: Business Model */}
        <div className="mb-24 bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-8 sm:p-12 text-white">
          <div className="max-w-2xl mb-10">
            <span className="text-xs font-bold text-blue-400 uppercase tracking-wider block mb-2">
              SUSTAINABILITY & BUSINESS MODEL
            </span>
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              지속 가능한 비즈니스 모델 및 수익화 방안
            </h3>
            <p className="text-sm sm:text-base text-slate-300 mt-2">
              서비스의 실질적 효용성과 맞물린 투명하고 견고한 3단계 비즈니스 파이프라인
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {bizModels.map((bm, bIdx) => (
              <div
                key={bIdx}
                className="p-6 rounded-2xl bg-slate-800/80 border border-slate-700 hover:border-blue-500/50 transition group"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  {bIdx === 0 ? <DollarSign className="w-5 h-5" /> : bIdx === 1 ? <Award className="w-5 h-5" /> : <Crown className="w-5 h-5" />}
                </div>
                <h4 className="text-lg font-bold text-white mb-2">{bm.title}</h4>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{bm.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Section 3: Evaluation Metrics & Safety Guardrail */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Metrics (7 cols) */}
          <div className="lg:col-span-7 bg-white rounded-2xl p-8 border border-slate-200 shadow-sm">
            <div className="flex items-center space-x-2 mb-6">
              <TrendingUp className="w-5 h-5 text-blue-600" />
              <h3 className="text-xl font-extrabold text-slate-900">
                프로젝트 성공 평가 지표 (Evaluation Metrics)
              </h3>
            </div>

            <div className="space-y-4">
              {metrics.map((m, mIdx) => (
                <div key={mIdx} className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-sm text-slate-900">{m.name}</span>
                    <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 font-extrabold text-xs rounded-full">
                      {m.target}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{m.note}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Safety Guardrails (5 cols) */}
          <div className="lg:col-span-5 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl p-8 border border-emerald-200">
            <div className="flex items-center space-x-2 mb-6">
              <ShieldCheck className="w-5 h-5 text-emerald-700" />
              <h3 className="text-xl font-extrabold text-emerald-950">
                안전 및 윤리적 고려사항
              </h3>
            </div>

            <div className="space-y-6">
              {safety.map((s, sIdx) => (
                <div key={sIdx} className="border-b border-emerald-200/60 pb-4 last:border-b-0 last:pb-0">
                  <h4 className="text-sm font-bold text-emerald-900 mb-1 flex items-center space-x-1.5">
                    <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{s.title}</span>
                  </h4>
                  <p className="text-xs text-emerald-800/80 leading-relaxed pl-5.5">
                    {s.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
