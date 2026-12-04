import React, { useState, useEffect } from 'react';
import type { CmsContent, CmsRevision } from '../types';
import { 
  X, Save, Send, RotateCcw, Download, AlertCircle, 
  Settings, FileText, Palette, Clock, MessageSquare, Database, LogOut, CheckCircle2 
} from 'lucide-react';

interface AdminDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  token: string | null;
  onLogin: (token: string) => void;
  onLogout: () => void;
  onRefreshCms: () => void;
  currentCms: CmsContent | null;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  isOpen,
  onClose,
  token,
  onLogin,
  onLogout,
  onRefreshCms,
  currentCms
}) => {
  const [tab, setTab] = useState<'editor' | 'revisions' | 'inquiries' | 'backup'>('editor');
  
  // Auth state
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin1234!');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Editor states
  const [draftContent, setDraftContent] = useState<CmsContent | null>(null);
  const [revisions, setRevisions] = useState<CmsRevision[]>([]);
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  // Load draft or active content when opened
  useEffect(() => {
    if (isOpen && token) {
      fetchDraftContent();
      fetchRevisions();
      fetchInquiries();
    }
  }, [isOpen, token]);

  const fetchDraftContent = async () => {
    try {
      const res = await fetch('/api/admin/content', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success && data.sections) {
        const mapped: any = {};
        for (const sec of data.sections) {
          mapped[sec.section_key] = sec.draft_content;
        }
        setDraftContent({
          generalInfo: mapped.general_info,
          theme: mapped.theme_settings,
          menus: mapped.navigation_menu?.items || [],
          hero: mapped.hero_section,
          overview: mapped.overview_section,
          features: mapped.features_section,
          pipeline: mapped.pipeline_section,
          persona: mapped.persona_section,
          evaluation: mapped.eval_section,
          faq: mapped.faq_section,
        });
      } else if (currentCms) {
        setDraftContent(JSON.parse(JSON.stringify(currentCms)));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchRevisions = async () => {
    try {
      const res = await fetch('/api/admin/revisions', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setRevisions(data.revisions);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchInquiries = async () => {
    try {
      const res = await fetch('/api/admin/inquiries', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setInquiries(data.inquiries);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (data.success) {
        onLogin(data.token);
      } else {
        setAuthError(data.message || '로그인 실패');
      }
    } catch (err) {
      setAuthError('서버 연결 실패');
    } finally {
      setAuthLoading(false);
    }
  };

  // Save Draft
  const handleSaveDraft = async () => {
    if (!draftContent) return;
    setSaving(true);
    setStatusMsg(null);
    try {
      // Save sections
      const sectionsToSave = [
        { key: 'hero_section', content: draftContent.hero },
        { key: 'theme_settings', content: draftContent.theme },
        { key: 'general_info', content: draftContent.generalInfo },
      ];

      for (const item of sectionsToSave) {
        await fetch('/api/admin/content/draft', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ section_key: item.key, content: item.content, summary: '관리자 화면 임시저장' })
        });
      }

      setStatusMsg({ type: 'success', text: '임시저장(Draft)이 완료되었습니다.' });
    } catch (err) {
      setStatusMsg({ type: 'error', text: '임시저장 중 오류 발생' });
    } finally {
      setSaving(false);
    }
  };

  // Publish Draft to Production
  const handlePublish = async () => {
    const memo = window.prompt('배포 버전 메모를 입력하세요 (예: 텍스트 및 테마 컬러 업데이트):', '정기 콘텐츠 업데이트');
    if (memo === null) return;

    setSaving(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/admin/content/publish', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ summary: memo })
      });
      const data = await res.json();
      if (data.success) {
        setStatusMsg({ type: 'success', text: `${data.message || '실서버에 즉시 게시(Publish)되었습니다!'}` });
        onRefreshCms();
        fetchRevisions();
      } else {
        setStatusMsg({ type: 'error', text: data.message || '게시 실패' });
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: '배포 중 오류 발생' });
    } finally {
      setSaving(false);
    }
  };

  // Rollback to specific revision
  const handleRollback = async (revId: number, versionLabel: string) => {
    if (!window.confirm(`정말로 [${versionLabel}] 버전으로 되돌리시겠습니까? 현재 활성 콘텐츠가 해당 버전으로 롤백됩니다.`)) {
      return;
    }

    try {
      const res = await fetch('/api/admin/content/rollback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ revision_id: revId })
      });
      const data = await res.json();
      if (data.success) {
        alert(data.message || '롤백 성공!');
        onRefreshCms();
        fetchDraftContent();
        fetchRevisions();
      } else {
        alert(data.message || '롤백 실패');
      }
    } catch (err) {
      alert('롤백 중 오류가 발생했습니다.');
    }
  };

  // Download DB Backup
  const handleDownloadBackup = async () => {
    try {
      const res = await fetch('/api/admin/backup/export', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `smart_kitchen_cms_backup_${Date.now()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      alert('백업 다운로드 실패');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/80 backdrop-blur-sm flex justify-end animate-in fade-in duration-200">
      <div className="w-full max-w-4xl bg-white h-full shadow-2xl flex flex-col">
        
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <Settings className="w-5 h-5 text-blue-400" />
            <div>
              <h3 className="font-extrabold text-base tracking-tight">CMS 관리자 대시보드</h3>
              <p className="text-[11px] text-slate-400">
                실시간 편집(Draft) • 즉시 게시(Publish) • 리비전 롤백 • DB 백업
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {token && (
              <button
                onClick={onLogout}
                className="px-2.5 py-1 text-xs text-rose-300 hover:text-white bg-rose-950/60 hover:bg-rose-900 rounded border border-rose-800 transition flex items-center space-x-1"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>로그아웃</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1 rounded-lg transition"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto">
          {!token ? (
            /* Admin Login Form */
            <div className="max-w-md mx-auto py-20 px-6">
              <div className="bg-slate-50 p-8 rounded-2xl border border-slate-200 shadow-sm">
                <div className="text-center mb-6">
                  <h4 className="text-xl font-bold text-slate-900">관리자 인증</h4>
                  <p className="text-xs text-slate-500 mt-1">
                    CMS 설정 및 콘텐츠 관리를 위해 로그인하세요.
                  </p>
                </div>

                {authError && (
                  <div className="mb-4 p-3 bg-rose-50 text-rose-700 text-xs rounded-lg border border-rose-200 flex items-center space-x-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{authError}</span>
                  </div>
                )}

                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">아이디</label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">비밀번호</label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-sm transition shadow-sm"
                  >
                    {authLoading ? '로그인 처리 중...' : '로그인'}
                  </button>

                  <div className="text-center text-[11px] text-slate-400 pt-2">
                    초기 기본 계정: admin / admin1234!
                  </div>
                </form>
              </div>
            </div>
          ) : (
            /* Logged-in Dashboard */
            <div>
              {/* Tab Navigation */}
              <div className="flex border-b border-slate-200 bg-slate-50 px-6">
                <button
                  onClick={() => setTab('editor')}
                  className={`py-3.5 px-4 text-xs font-bold border-b-2 flex items-center space-x-2 transition ${
                    tab === 'editor'
                      ? 'border-blue-600 text-blue-600 bg-white'
                      : 'border-transparent text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  <span>콘텐츠 & 테마 편집</span>
                </button>

                <button
                  onClick={() => setTab('revisions')}
                  className={`py-3.5 px-4 text-xs font-bold border-b-2 flex items-center space-x-2 transition ${
                    tab === 'revisions'
                      ? 'border-blue-600 text-blue-600 bg-white'
                      : 'border-transparent text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <Clock className="w-4 h-4" />
                  <span>리비전 이력 & 롤백 ({revisions.length})</span>
                </button>

                <button
                  onClick={() => setTab('inquiries')}
                  className={`py-3.5 px-4 text-xs font-bold border-b-2 flex items-center space-x-2 transition ${
                    tab === 'inquiries'
                      ? 'border-blue-600 text-blue-600 bg-white'
                      : 'border-transparent text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>상담 문의 접수함 ({inquiries.length})</span>
                </button>

                <button
                  onClick={() => setTab('backup')}
                  className={`py-3.5 px-4 text-xs font-bold border-b-2 flex items-center space-x-2 transition ${
                    tab === 'backup'
                      ? 'border-blue-600 text-blue-600 bg-white'
                      : 'border-transparent text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <Database className="w-4 h-4" />
                  <span>데이터 백업 & 복원</span>
                </button>
              </div>

              {/* Status Message */}
              {statusMsg && (
                <div
                  className={`mx-6 mt-4 p-3 rounded-lg text-xs font-bold flex items-center space-x-2 ${
                    statusMsg.type === 'success'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-rose-50 text-rose-800 border border-rose-200'
                  }`}
                >
                  {statusMsg.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                  <span>{statusMsg.text}</span>
                </div>
              )}

              {/* Tab 1: Content Editor */}
              {tab === 'editor' && draftContent && (
                <div className="p-6 space-y-8">
                  
                  {/* Action Bar */}
                  <div className="flex items-center justify-between p-4 bg-blue-50/70 border border-blue-200 rounded-xl">
                    <div>
                      <span className="text-xs font-bold text-blue-900 block">임시저장 & 실시간 배포</span>
                      <span className="text-[11px] text-blue-700">
                        수정사항을 '임시저장(Draft)'한 후, '배포(Publish)'를 누르면 사용자 화면에 즉각 반영됩니다.
                      </span>
                    </div>

                    <div className="flex items-center space-x-2.5">
                      <button
                        onClick={handleSaveDraft}
                        disabled={saving}
                        className="px-3.5 py-2 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold rounded-lg border border-slate-300 shadow-2xs flex items-center space-x-1.5 transition"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>임시저장(Draft)</span>
                      </button>

                      <button
                        onClick={handlePublish}
                        disabled={saving}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-sm flex items-center space-x-1.5 transition"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>실서버 배포(Publish)</span>
                      </button>
                    </div>
                  </div>

                  {/* Section 1: Hero Content */}
                  <div className="space-y-4">
                    <h4 className="text-sm font-extrabold text-slate-900 border-b pb-2 flex items-center space-x-2">
                      <Palette className="w-4 h-4 text-blue-600" />
                      <span>1. 히어로(Hero) 섹션 텍스트 및 배지</span>
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">상단 배지 텍스트</label>
                        <input
                          type="text"
                          value={draftContent.hero.badge || ''}
                          onChange={(e) => setDraftContent({
                            ...draftContent,
                            hero: { ...draftContent.hero, badge: e.target.value }
                          })}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">히어로 메인 제목 (Title Main)</label>
                        <input
                          type="text"
                          value={draftContent.hero.titleMain || ''}
                          onChange={(e) => setDraftContent({
                            ...draftContent,
                            hero: { ...draftContent.hero, titleMain: e.target.value }
                          })}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-bold"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 mb-1">부제목 설명문 (Subtitle)</label>
                        <textarea
                          rows={2}
                          value={draftContent.hero.subtitle || ''}
                          onChange={(e) => setDraftContent({
                            ...draftContent,
                            hero: { ...draftContent.hero, subtitle: e.target.value }
                          })}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section 2: Theme & Colors */}
                  <div className="space-y-4">
                    <h4 className="text-sm font-extrabold text-slate-900 border-b pb-2 flex items-center space-x-2">
                      <Palette className="w-4 h-4 text-indigo-600" />
                      <span>2. 글로벌 브랜드 테마 색상 설정</span>
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">주요 색상 (Primary)</label>
                        <div className="flex items-center space-x-2">
                          <input
                            type="color"
                            value={draftContent.theme.primaryColor || '#2563EB'}
                            onChange={(e) => setDraftContent({
                              ...draftContent,
                              theme: { ...draftContent.theme, primaryColor: e.target.value }
                            })}
                            className="w-9 h-9 rounded cursor-pointer border border-slate-300 p-0.5"
                          />
                          <input
                            type="text"
                            value={draftContent.theme.primaryColor || '#2563EB'}
                            onChange={(e) => setDraftContent({
                              ...draftContent,
                              theme: { ...draftContent.theme, primaryColor: e.target.value }
                            })}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">보조 색상 (Secondary)</label>
                        <div className="flex items-center space-x-2">
                          <input
                            type="color"
                            value={draftContent.theme.secondaryColor || '#4F46E5'}
                            onChange={(e) => setDraftContent({
                              ...draftContent,
                              theme: { ...draftContent.theme, secondaryColor: e.target.value }
                            })}
                            className="w-9 h-9 rounded cursor-pointer border border-slate-300 p-0.5"
                          />
                          <input
                            type="text"
                            value={draftContent.theme.secondaryColor || '#4F46E5'}
                            onChange={(e) => setDraftContent({
                              ...draftContent,
                              theme: { ...draftContent.theme, secondaryColor: e.target.value }
                            })}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">포인트 강조 색상 (Accent)</label>
                        <div className="flex items-center space-x-2">
                          <input
                            type="color"
                            value={draftContent.theme.accentColor || '#10B981'}
                            onChange={(e) => setDraftContent({
                              ...draftContent,
                              theme: { ...draftContent.theme, accentColor: e.target.value }
                            })}
                            className="w-9 h-9 rounded cursor-pointer border border-slate-300 p-0.5"
                          />
                          <input
                            type="text"
                            value={draftContent.theme.accentColor || '#10B981'}
                            onChange={(e) => setDraftContent({
                              ...draftContent,
                              theme: { ...draftContent.theme, accentColor: e.target.value }
                            })}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Section 3: Site General Info */}
                  <div className="space-y-4">
                    <h4 className="text-sm font-extrabold text-slate-900 border-b pb-2 flex items-center space-x-2">
                      <Settings className="w-4 h-4 text-slate-600" />
                      <span>3. 사이트 기관 및 담당자 정보</span>
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">책임 연구자/작성자 표기</label>
                        <input
                          type="text"
                          value={draftContent.generalInfo.authorName || ''}
                          onChange={(e) => setDraftContent({
                            ...draftContent,
                            generalInfo: { ...draftContent.generalInfo, authorName: e.target.value }
                          })}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">대표 문의 전화</label>
                        <input
                          type="text"
                          value={draftContent.generalInfo.contactPhone || ''}
                          onChange={(e) => setDraftContent({
                            ...draftContent,
                            generalInfo: { ...draftContent.generalInfo, contactPhone: e.target.value }
                          })}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">대표 이메일</label>
                        <input
                          type="email"
                          value={draftContent.generalInfo.contactEmail || ''}
                          onChange={(e) => setDraftContent({
                            ...draftContent,
                            generalInfo: { ...draftContent.generalInfo, contactEmail: e.target.value }
                          })}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">하단 카피라이트</label>
                        <input
                          type="text"
                          value={draftContent.generalInfo.copyright || ''}
                          onChange={(e) => setDraftContent({
                            ...draftContent,
                            generalInfo: { ...draftContent.generalInfo, copyright: e.target.value }
                          })}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                        />
                      </div>
                    </div>
                  </div>

                </div>
              )}

              {/* Tab 2: Revision History & Rollback */}
              {tab === 'revisions' && (
                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">배포 리비전 이력 (Version History)</h4>
                      <p className="text-xs text-slate-500">배포 시점마다 자동 스냅샷이 생성되며 언제든지 이전 버전으로 즉시 되돌릴 수 있습니다.</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {revisions.map((rev: any) => (
                      <div
                        key={rev.id}
                        className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between hover:bg-white transition"
                      >
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="px-2 py-0.5 rounded bg-blue-600 text-white font-black text-xs">
                              {rev.version_label || `v${rev.id}`}
                            </span>
                            <span className="text-xs font-bold text-slate-900">{rev.section_key} • {rev.change_summary || '정기 배포'}</span>
                          </div>
                          <div className="text-[11px] text-slate-400 mt-1">
                            작업자: {rev.changed_by} • 일시: {new Date(rev.created_at).toLocaleString()}
                          </div>
                        </div>

                        <button
                          onClick={() => handleRollback(rev.id, rev.version_label || `v${rev.id}`)}
                          className="px-3 py-1.5 bg-slate-200 hover:bg-rose-100 text-slate-700 hover:text-rose-700 text-xs font-bold rounded-lg transition flex items-center space-x-1"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>이 버전으로 롤백</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 3: Inquiries List */}
              {tab === 'inquiries' && (
                <div className="p-6 space-y-4">
                  <h4 className="text-sm font-bold text-slate-900 border-b pb-2">
                    온라인 상담 문의 목록 ({inquiries.length}건)
                  </h4>

                  {inquiries.length === 0 ? (
                    <div className="py-12 text-center text-slate-400 text-xs">
                      접수된 문의 내역이 없습니다.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {inquiries.map((inq) => (
                        <div key={inq.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center space-x-2">
                              <span className="font-bold text-sm text-slate-900">{inq.name}</span>
                              {inq.org_name && (
                                <span className="text-xs text-blue-600 font-medium">({inq.org_name})</span>
                              )}
                            </div>
                            <span className="text-[11px] text-slate-400">
                              {new Date(inq.created_at).toLocaleString()}
                            </span>
                          </div>

                          <div className="text-xs text-slate-600 space-y-1 mb-3">
                            <div>📞 {inq.contact} | ✉️ {inq.email}</div>
                          </div>

                          <p className="text-xs bg-white p-3 rounded-lg border border-slate-200 text-slate-800 leading-relaxed">
                            {inq.message || '(메시지 없음)'}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Tab 4: Backup & Export */}
              {tab === 'backup' && (
                <div className="p-6 space-y-6">
                  <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
                    <h4 className="text-base font-bold text-slate-900 mb-2">
                      전체 데이터베이스 JSON 백업 내보내기
                    </h4>
                    <p className="text-xs text-slate-600 mb-6 leading-relaxed">
                      현재 사이트의 모든 CMS 콘텐츠 설정, 리비전 스냅샷, 식재료 인벤토리, 접수된 문의 내역 전체를 안전하게 단일 JSON 파일로 백업 다운로드합니다.
                    </p>

                    <button
                      onClick={handleDownloadBackup}
                      className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition flex items-center space-x-2 shadow-sm"
                    >
                      <Download className="w-4 h-4" />
                      <span>DB 백업 다운로드 (.json)</span>
                    </button>
                  </div>
                </div>
              )}

            </div>
          )}
        </div>

      </div>
    </div>
  );
};
