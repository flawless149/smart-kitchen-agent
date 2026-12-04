import React, { useState, useEffect } from 'react';
import type { CmsContent } from './types';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Overview as ProjectOverview } from './components/Overview';
import { Features as CoreFeatures } from './components/Features';
import { AgentPipeline } from './components/AgentPipeline';
import { InteractiveFridge } from './components/InteractiveFridge';
import { PersonaMetrics } from './components/PersonaMetrics';
import { FaqContact } from './components/FaqContact';
import { Footer } from './components/Footer';
import { AdminDashboard } from './components/AdminDashboard';
import { Settings } from 'lucide-react';

export const App: React.FC = () => {
  const [cms, setCms] = useState<CmsContent | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [adminOpen, setAdminOpen] = useState<boolean>(false);
  const [token, setToken] = useState<string | null>(localStorage.getItem('sk_admin_token'));

  // Load published CMS content
  const loadCms = async () => {
    try {
      const res = await fetch('/api/public/content');
      const data = await res.json();
      if (data.success && data.contents) {
        setCms({
          generalInfo: data.contents.general_info,
          theme: data.contents.theme_settings,
          menus: data.contents.navigation_menu?.items || [],
          hero: data.contents.hero_section,
          overview: data.contents.overview_section,
          features: data.contents.features_section,
          pipeline: data.contents.pipeline_section,
          persona: data.contents.persona_section,
          evaluation: data.contents.eval_section,
          faq: data.contents.faq_section,
        });
      }
    } catch (err) {
      console.error('Failed to load CMS content', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCms();
  }, []);

  const handleLogin = (newToken: string) => {
    setToken(newToken);
    localStorage.setItem('sk_admin_token', newToken);
  };

  const handleLogout = () => {
    setToken(null);
    localStorage.removeItem('sk_admin_token');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white">
        <div className="w-12 h-12 rounded-full border-4 border-blue-500/20 border-t-blue-500 animate-spin mb-4" />
        <p className="text-sm text-slate-400 font-medium tracking-wide">
          스마트 키친 에이전트 CMS 로딩 중...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-blue-600 selection:text-white">
      
      {/* 1. Global Navigation Header */}
      <Header
        generalInfo={cms?.generalInfo}
        navItems={cms?.menus}
        theme={cms?.theme}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      {/* 2. Hero Section */}
      <Hero
        data={cms?.hero}
        theme={cms?.theme}
      />

      {/* 3. Project Overview & Background */}
      <ProjectOverview
        data={cms?.overview}
      />

      {/* 4. 4 Core Features */}
      <CoreFeatures
        data={cms?.features}
      />

      {/* 5. 3-Stage Agentic AI Pipeline Architecture */}
      <AgentPipeline
        data={cms?.pipeline}
      />

      {/* 6. Live Interactive Simulation (Fridge + Multimodal + 3-step Agent Execution) */}
      <InteractiveFridge
        theme={cms?.theme}
      />

      {/* 7. Target Personas, Business Models & Evaluation Metrics */}
      <PersonaMetrics
        personaData={cms?.persona}
        evalData={cms?.evaluation}
      />

      {/* 8. FAQ & Contact / Inquiry Form */}
      <FaqContact
        faqData={cms?.faq}
        generalInfo={cms?.generalInfo}
        theme={cms?.theme}
      />

      {/* 9. Global Footer */}
      <Footer
        generalInfo={cms?.generalInfo}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      {/* Floating CMS Admin Quick Button */}
      <button
        onClick={() => setAdminOpen(true)}
        className="fixed bottom-6 right-6 z-40 bg-slate-900/90 hover:bg-slate-900 text-white p-3.5 rounded-full shadow-2xl border border-slate-700/80 backdrop-blur-md hover:scale-105 active:scale-95 transition-all flex items-center space-x-2 group"
        title="CMS 관리자 대시보드 열기"
      >
        <Settings className="w-5 h-5 text-blue-400 group-hover:rotate-90 transition-transform duration-300" />
        <span className="text-xs font-bold pr-1 hidden group-hover:inline">CMS 관리자</span>
      </button>

      {/* Admin Dashboard Drawer/Modal */}
      <AdminDashboard
        isOpen={adminOpen}
        onClose={() => setAdminOpen(false)}
        token={token}
        onLogin={handleLogin}
        onLogout={handleLogout}
        onRefreshCms={loadCms}
        currentCms={cms}
      />

    </div>
  );
};
export default App;
