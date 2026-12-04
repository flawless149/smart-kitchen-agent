import React from 'react';
import type { PipelineSectionData } from '../types';
import { Cpu, Workflow } from 'lucide-react';

interface AgentPipelineProps {
  data?: PipelineSectionData;
}

export const AgentPipeline: React.FC<AgentPipelineProps> = ({ data }) => {
  const agents = data?.agents || [];

  return (
    <section id="agent-workflow" className="py-20 lg:py-28 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold uppercase tracking-wider mb-3">
            <Workflow className="w-3.5 h-3.5" />
            <span>AGENTIC WORKFLOW ARCHITECTURE</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            {data?.heading || '3단계 에이전트 협업 파이프라인 아키텍처'}
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600">
            {data?.subheading || '인식(Input) → 추론 및 계획(Reasoning & Planner) → 실행(Action)의 유기적 상호작용'}
          </p>
        </div>

        {/* 3 Step Interactive Visual Process */}
        <div className="relative">
          {/* Connector Line on Desktop */}
          <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-300 via-indigo-300 to-emerald-300 -translate-y-12 z-0" />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative z-10">
            {agents.map((agent, idx) => (
              <div
                key={idx}
                className="bg-slate-50 hover:bg-white rounded-2xl p-7 border-2 border-slate-200 hover:border-blue-500 hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-3 py-1 rounded-lg bg-blue-600 text-white font-black text-xs tracking-wider uppercase shadow-sm">
                      {agent.step}
                    </span>
                    <span className="text-xs font-bold text-slate-400 group-hover:text-blue-600 transition-colors">
                      에이전트 모듈
                    </span>
                  </div>

                  <h3 className="text-lg font-extrabold text-slate-900 mb-2">
                    {agent.role}
                  </h3>

                  <div className="inline-block px-2.5 py-1 bg-white border border-slate-200 rounded-md text-xs font-semibold text-indigo-600 mb-4 shadow-2xs">
                    목표: {agent.target}
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed mb-6">
                    {agent.mechanism}
                  </p>
                </div>

                {/* Tech tags */}
                <div className="pt-4 border-t border-slate-200/80">
                  <div className="flex flex-wrap gap-1.5">
                    {agent.tags.map((tag, tIdx) => (
                      <span
                        key={tIdx}
                        className="px-2 py-0.5 rounded bg-slate-200/80 text-slate-700 text-[11px] font-semibold"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Callout Info box */}
        <div className="mt-12 bg-blue-50/60 rounded-xl p-6 border border-blue-200/60 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900">
                Claude CLI & Prompt-Driven Development 기반 자율 실행
              </h4>
              <p className="text-xs text-slate-600">
                단일 LLM 응답 대신 특화된 에이전트들이 메모리와 툴(Tool)을 공유하며 환각(Hallucination)을 사전 차단합니다.
              </p>
            </div>
          </div>
          <a
            href="#interactive-demo"
            className="shrink-0 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-sm transition"
          >
            실제 파이프라인 테스트하기 →
          </a>
        </div>

      </div>
    </section>
  );
};
