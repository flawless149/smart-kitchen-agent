import React from 'react';
import type { SiteGeneralInfo } from '../types';
import { Bot, Shield, ChevronUp } from 'lucide-react';

interface FooterProps {
  generalInfo?: SiteGeneralInfo;
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({ generalInfo, onOpenAdmin }) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-slate-950 text-slate-400 py-16 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-12 border-b border-slate-800">
          
          {/* Brand Info (6 cols) */}
          <div className="md:col-span-6 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold">
                <Bot className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-xl text-white tracking-tight">
                {generalInfo?.siteName || 'Smart Kitchen Agent'}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-400 max-w-md leading-relaxed">
              본 웹사이트는 YNCEDU 및 패스트캠퍼스 기업교육의 프리미엄 UI/UX 철학과, 노션 기획안의 "에이전틱 AI 스마트 키친 에이전트"를 완전히 통합 구현한 자율 학습형 CMS 플랫폼입니다.
            </p>

            <div className="pt-2 text-xs text-slate-500 space-y-1">
              <div>상호 / 연구랩: {generalInfo?.companyName || '스마트 키친 에이전트 AI 프로젝트 랩'}</div>
              <div>책임 연구자: {generalInfo?.authorName || '202206212_문헌정보학과_이지용'}</div>
              <div>협력/멘토링: {generalInfo?.mentorOrg || '대학 AI 교육 파트너 YNCEDU'}</div>
              <div>주소: {generalInfo?.address || '서울특별시 서초구 강남대로 / 판교 AI 센터'}</div>
            </div>
          </div>

          {/* Quick Links (3 cols) */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">주요 바로가기</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#overview" className="hover:text-white transition">프로젝트 개요 & 배경</a></li>
              <li><a href="#features" className="hover:text-white transition">핵심 4대 기능</a></li>
              <li><a href="#agent-workflow" className="hover:text-white transition">에이전트 파이프라인</a></li>
              <li><a href="#interactive-demo" className="hover:text-white transition">실시간 자율학습 시뮬레이션</a></li>
              <li><a href="#metrics" className="hover:text-white transition">평가지표 & 비즈니스 모델</a></li>
              <li><a href="#faq" className="hover:text-white transition">자주 묻는 질문(FAQ)</a></li>
            </ul>
          </div>

          {/* System Control (3 cols) */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">시스템 관리</h4>
            <p className="text-xs text-slate-400">
              홈페이지 콘텐츠, 테마 색상, 메뉴 및 승인/게시 파이프라인을 비개발자 관리자도 직접 운영할 수 있습니다.
            </p>
            <button
              onClick={onOpenAdmin}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition"
            >
              <Shield className="w-3.5 h-3.5 text-blue-400" />
              <span>CMS 관리자 대시보드 로그인</span>
            </button>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <div>
            {generalInfo?.copyright || '© 2026 Smart Kitchen Agent. All Rights Reserved.'}
          </div>

          <div className="flex items-center space-x-6 mt-4 sm:mt-0">
            <button
              onClick={scrollToTop}
              className="flex items-center space-x-1 hover:text-white transition"
            >
              <span>맨 위로</span>
              <ChevronUp className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
};
