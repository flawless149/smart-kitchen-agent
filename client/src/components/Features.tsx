import React from 'react';
import type { FeaturesSectionData, ThemeSettings } from '../types';
import { Check, Sparkles, ScanLine, Utensils, ShoppingBag, BellRing } from 'lucide-react';

interface FeaturesProps {
  data?: FeaturesSectionData;
  theme?: ThemeSettings;
}

export const Features: React.FC<FeaturesProps> = ({ data, theme: _theme }) => {
  const cards = data?.cards || [];

  const getCardIcon = (num: string) => {
    switch (num) {
      case '01': return <ScanLine className="w-6 h-6 text-blue-600" />;
      case '02': return <Utensils className="w-6 h-6 text-indigo-600" />;
      case '03': return <ShoppingBag className="w-6 h-6 text-emerald-600" />;
      case '04': return <BellRing className="w-6 h-6 text-amber-600" />;
      default: return <Sparkles className="w-6 h-6 text-blue-600" />;
    }
  };

  return (
    <section id="features" className="py-20 lg:py-28 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-bold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>CORE CAPABILITIES</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            핵심 서비스 4대 축
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600">
            단순 레시피 조회를 넘어 식재료 인식부터 추천, 장보기 연계, 선제적 알림까지 빈틈없이 연결됩니다.
          </p>
        </div>

        {/* 4 Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {cards.map((card, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl p-8 border border-slate-200 hover:border-blue-400 hover:shadow-xl transition-all duration-300 flex flex-col justify-between relative overflow-hidden group"
            >
              {/* Decorative Accent */}
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-blue-100/50 via-transparent to-transparent pointer-events-none rounded-bl-full" />

              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center group-hover:scale-105 transition-transform">
                      {getCardIcon(card.num)}
                    </div>
                    <span className="text-3xl font-black text-slate-200 group-hover:text-blue-500/30 transition-colors">
                      {card.num}
                    </span>
                  </div>
                  <span className="px-3 py-1 bg-slate-100 text-slate-700 text-xs font-bold rounded-full border border-slate-200 group-hover:bg-blue-50 group-hover:text-blue-700 group-hover:border-blue-200 transition-colors">
                    {card.badge}
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-bold text-slate-900 mb-3 group-hover:text-blue-600 transition-colors">
                  {card.title}
                </h3>

                <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6">
                  {card.desc}
                </p>
              </div>

              {/* Sub features checklist */}
              <div className="pt-6 border-t border-slate-100 space-y-2.5">
                {card.features.map((feat, fIdx) => (
                  <div key={fIdx} className="flex items-center space-x-2 text-xs sm:text-sm text-slate-700 font-medium">
                    <div className="w-4 h-4 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
