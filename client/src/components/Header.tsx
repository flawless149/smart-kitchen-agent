import React, { useState } from 'react';
import type { SiteGeneralInfo, ThemeSettings, NavItem } from '../types';
import { Bot, Menu, X, Shield, Sparkles } from 'lucide-react';

interface HeaderProps {
  generalInfo?: SiteGeneralInfo;
  theme?: ThemeSettings;
  navItems?: NavItem[];
  onOpenAdmin: () => void;
}

export const Header: React.FC<HeaderProps> = ({ generalInfo, theme, navItems = [], onOpenAdmin }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const sortedNav = [...navItems]
    .filter(i => i.visible !== false)
    .sort((a, b) => a.order - b.order);

  const primaryCol = theme?.primaryColor || '#2563EB';

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200 transition-all duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3">
            <a href="#" className="flex items-center space-x-3 group">
              <div 
                className="w-11 h-11 rounded-xl flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform"
                style={{ backgroundColor: primaryCol }}
              >
                <Bot className="w-6 h-6" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center space-x-2">
                  <span className="font-extrabold text-base sm:text-lg text-slate-900 tracking-tight whitespace-nowrap">
                    {generalInfo?.siteName || 'Smart Kitchen Agent'}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full tracking-wide uppercase">
                    Agentic AI
                  </span>
                </div>
                <span className="text-xs text-slate-500 font-medium">
                  {generalInfo?.brandSub || 'AI 에이전틱 프로젝트 · 자율 학습 플랫폼'}
                </span>
              </div>
            </a>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-0.5 xl:space-x-1">
            {sortedNav.map((item) => (
              <a
                key={item.id}
                href={item.target}
                className="px-2 xl:px-2.5 py-2 text-xs xl:text-[13px] font-semibold whitespace-nowrap text-slate-600 hover:text-blue-600 hover:bg-slate-50 rounded-lg transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden md:flex items-center space-x-3">
            <a
              href="#interactive-demo"
              className="inline-flex items-center space-x-1 px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap rounded-lg text-white shadow-sm hover:opacity-95 transition"
              style={{ backgroundColor: primaryCol }}
            >
              <Sparkles className="w-3 h-3 text-amber-300" />
              <span>실시간 에이전트 실습</span>
            </a>

            <button
              onClick={onOpenAdmin}
              className="inline-flex items-center space-x-1 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg transition shadow-sm"
              title="관리자 전용 CMS 대시보드"
            >
              <Shield className="w-3.5 h-3.5 text-blue-600" />
              <span>CMS 관리자</span>
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center space-x-2">
            <button
              onClick={onOpenAdmin}
              className="p-2 text-xs font-bold text-slate-700 bg-slate-100 rounded-lg"
            >
              <Shield className="w-4 h-4 text-blue-600" />
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-6 space-y-2 shadow-xl animate-in slide-in-from-top">
          {sortedNav.map((item) => (
            <a
              key={item.id}
              href={item.target}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-base font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-600"
            >
              {item.label}
            </a>
          ))}
          <div className="pt-4 border-t border-slate-100 space-y-2">
            <a
              href="#interactive-demo"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-center space-x-2 px-4 py-3 rounded-lg text-white font-semibold text-sm shadow"
              style={{ backgroundColor: primaryCol }}
            >
              <Sparkles className="w-4 h-4" />
              <span>실시간 에이전트 실습 바로가기</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
