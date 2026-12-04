import React, { useState, useEffect } from 'react';
import type { FridgeItem, ThemeSettings } from '../types';
import { 
  Sparkles, Plus, Trash2, Camera, ShoppingCart, 
  ExternalLink, CheckCircle2, ChefHat, ShieldCheck, Zap, Info, Loader2 
} from 'lucide-react';

interface InteractiveFridgeProps {
  theme?: ThemeSettings;
}

export const InteractiveFridge: React.FC<InteractiveFridgeProps> = ({ theme: _theme }) => {
  const [fridgeItems, setFridgeItems] = useState<FridgeItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [pipelineRunning, setPipelineRunning] = useState<boolean>(false);
  const [customInput, setCustomInput] = useState<string>('');
  const [selectedAllergies, setSelectedAllergies] = useState<string[]>([]);
  
  // New item modal/form
  const [newItemName, setNewItemName] = useState('');
  const [newItemQty, setNewItemQty] = useState('');
  const [newItemCategory] = useState('채소');
  const [newItemDays, setNewItemDays] = useState('3');

  // Pipeline execution results
  const [pipelineResult, setPipelineResult] = useState<any>(null);
  // Last submitted input, reused when the user picks a recipe from the list
  const [pendingInput, setPendingInput] = useState<{ prompt?: string }>({});

  // Fetch fridge items from server
  const loadFridge = async () => {
    try {
      const res = await fetch('/api/agent/fridge');
      const data = await res.json();
      if (data.success) {
        setFridgeItems(data.items);
      }
    } catch (err) {
      console.error('Failed to load fridge items', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFridge();
  }, []);

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName) return;

    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + parseInt(newItemDays || '3'));

    try {
      const res = await fetch('/api/agent/fridge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newItemName,
          category: newItemCategory,
          quantity: newItemQty || '1개',
          expiry_date: expiryDate.toISOString().split('T')[0],
          storage_type: 'cold'
        })
      });
      const data = await res.json();
      if (data.success) {
        setNewItemName('');
        setNewItemQty('');
        loadFridge();
      }
    } catch (err) {
      alert('식재료 추가 실패');
    }
  };

  const handleDeleteItem = async (id: number) => {
    try {
      const res = await fetch(`/api/agent/fridge/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        loadFridge();
      }
    } catch (err) {
      alert('식재료 삭제 실패');
    }
  };

  // Step A: run the pipeline and show the candidate list (no recipe chosen yet)
  // Step B: when a candidate is chosen, re-run with selectedRecipeId to get full detail
  const runAgentPipeline = async (customPrompt?: string, recipeId?: string) => {
    setPendingInput({ prompt: customPrompt });
    setPipelineRunning(true);
    try {
      const res = await fetch('/api/agent/run-pipeline', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawInput: customPrompt !== undefined ? customPrompt : customInput,
          inputType: customInput ? 'text_custom' : 'inventory_only',
          userPreference: {
            allergies: selectedAllergies
          },
          selectedRecipeId: recipeId || null
        })
      });
      const data = await res.json();
      if (data.success) {
        setPipelineResult(data);
      } else {
        alert(data.message || '에이전트 파이프라인 실행 중 오류가 발생했습니다.');
      }
    } catch (err) {
      alert('에이전트 파이프라인 실행 중 오류가 발생했습니다.');
    } finally {
      setPipelineRunning(false);
    }
  };

  const selectRecipe = (recipeId: string) => {
    runAgentPipeline(pendingInput.prompt, recipeId);
  };
  const backToList = () => {
    runAgentPipeline(pendingInput.prompt);
  };

  const getDDay = (expiryDateStr: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const exp = new Date(expiryDateStr);
    exp.setHours(0, 0, 0, 0);
    const diffDays = Math.ceil((exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays <= 0) return { label: '오늘 만료!', color: 'bg-rose-600 text-white animate-pulse' };
    if (diffDays <= 2) return { label: `D-${diffDays} 임박!`, color: 'bg-rose-500 text-white font-bold' };
    if (diffDays <= 4) return { label: `D-${diffDays}`, color: 'bg-amber-500 text-white font-semibold' };
    return { label: `D-${diffDays}`, color: 'bg-emerald-600 text-white font-medium' };
  };

  const toggleAllergy = (name: string) => {
    if (selectedAllergies.includes(name)) {
      setSelectedAllergies(selectedAllergies.filter(a => a !== name));
    } else {
      setSelectedAllergies([...selectedAllergies, name]);
    }
  };

  return (
    <section id="interactive-demo" className="py-20 lg:py-28 bg-slate-900 text-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Title */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-wider mb-3 border border-blue-500/30">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span>LIVE INTERACTIVE SIMULATION</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            스마트 키친 에이전트 자율 학습 & 실시간 시뮬레이션
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-300">
            실제 냉장고 인벤토리를 조작하고, 비정형 일상어 입력이나 영수증을 파싱하여 AI 에이전트 3단계 협업 과정을 직접 검증해보세요.
          </p>
        </div>

        {/* 2 Column Interactive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: My Fridge & Input Lounge (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* 1. Fridge Inventory Dashboard */}
            <div className="bg-slate-800/90 rounded-2xl p-6 border border-slate-700 shadow-xl backdrop-blur-md">
              <div className="flex items-center justify-between pb-4 border-b border-slate-700">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-emerald-400 animate-ping" />
                  <h3 className="font-bold text-lg text-white">나의 냉장고 (My Fridge)</h3>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 bg-slate-700 rounded-full text-slate-300">
                  총 {fridgeItems.length}개 보관 중
                </span>
              </div>

              {/* Items List */}
              <div className="mt-4 space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {loading ? (
                  <div className="py-8 text-center text-slate-400 text-sm">냉장고 데이터 동기화 중...</div>
                ) : fridgeItems.length === 0 ? (
                  <div className="py-8 text-center text-slate-400 text-sm">보관 중인 식재료가 없습니다. 아래에서 추가해주세요.</div>
                ) : (
                  fridgeItems.map(item => {
                    const badge = getDDay(item.expiry_date);
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-3 rounded-xl bg-slate-700/60 hover:bg-slate-700 border border-slate-600/60 transition group"
                      >
                        <div className="flex items-center space-x-3">
                          <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-medium">
                            {item.category}
                          </span>
                          <div>
                            <span className="font-bold text-sm text-white mr-2">{item.name}</span>
                            <span className="text-xs text-slate-400">{item.quantity}</span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2">
                          <span className={`text-[11px] px-2.5 py-0.5 rounded-full ${badge.color}`}>
                            {badge.label}
                          </span>
                          <button
                            onClick={() => handleDeleteItem(item.id)}
                            className="text-slate-400 hover:text-rose-400 p-1 opacity-60 group-hover:opacity-100 transition"
                            title="식재료 소진/삭제"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Add Item Quick Form */}
              <form onSubmit={handleAddItem} className="mt-4 pt-4 border-t border-slate-700/80">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
                  신규 식재료 간편 등록
                </span>
                <div className="grid grid-cols-12 gap-2">
                  <input
                    type="text"
                    placeholder="재료명 (예: 감자)"
                    value={newItemName}
                    onChange={(e) => setNewItemName(e.target.value)}
                    className="col-span-5 px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                    required
                  />
                  <input
                    type="text"
                    placeholder="수량 (예: 2개)"
                    value={newItemQty}
                    onChange={(e) => setNewItemQty(e.target.value)}
                    className="col-span-3 px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                  <select
                    value={newItemDays}
                    onChange={(e) => setNewItemDays(e.target.value)}
                    className="col-span-2 px-1 py-2 bg-slate-900 border border-slate-700 rounded-lg text-[11px] text-white focus:outline-none"
                  >
                    <option value="1">1일후</option>
                    <option value="2">2일후</option>
                    <option value="3">3일후</option>
                    <option value="7">7일후</option>
                    <option value="14">14일후</option>
                  </select>
                  <button
                    type="submit"
                    className="col-span-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center justify-center font-bold text-xs transition"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </div>

            {/* 2. Input Lounge & Multimodal Simulation */}
            <div className="bg-slate-800/90 rounded-2xl p-6 border border-slate-700 shadow-xl">
              <div className="flex items-center space-x-2 pb-3 border-b border-slate-700">
                <Camera className="w-5 h-5 text-blue-400" />
                <h3 className="font-bold text-base text-white">인풋 라운지 (자연어 & 비전 스캔)</h3>
              </div>

              <p className="text-xs text-slate-400 mt-2 mb-3">
                일상적인 구어체 문장을 입력하거나 영수증 예시를 선택하여 인식 에이전트를 테스트하세요.
              </p>

              <textarea
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder="예: 어제 마트에서 사온 삼겹살 400g이랑 된장, 양파 2개 남아있는데 오늘 저녁 뭐 해먹지?"
                rows={3}
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 leading-relaxed"
              />

              {/* Sample Quick Prompts */}
              <div className="mt-3 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setCustomInput('마트 영수증 인식: 애호박 1개, 양파 1망(3개입), 돼지고기 목살 300g, 부침가루')}
                  className="px-2.5 py-1 bg-slate-700/80 hover:bg-slate-700 text-[11px] text-blue-300 rounded-md border border-slate-600"
                >
                  📝 영수증 텍스트 예시
                </button>
                <button
                  type="button"
                  onClick={() => setCustomInput('오늘 비도 오고 쌀쌀한데 유통기한 내일까지인 채소들 싹 털어서 먹을 만한 거 추천해줘')}
                  className="px-2.5 py-1 bg-slate-700/80 hover:bg-slate-700 text-[11px] text-blue-300 rounded-md border border-slate-600"
                >
                  🌧️ 날씨 연계 구어체
                </button>
              </div>

              {/* Allergy & Safety Guardrail filter */}
              <div className="mt-4 pt-3 border-t border-slate-700/80">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-400 flex items-center space-x-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>알레르기 안전 가드레일 (Safety Guardrail)</span>
                  </span>
                  <span className="text-[10px] text-slate-500">클릭하여 배제</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {['밀가루', '갑각류(새우/게)', '땅콩/견과류', '유제품', '대두(콩)'].map((allergy) => {
                    const active = selectedAllergies.includes(allergy);
                    return (
                      <button
                        key={allergy}
                        type="button"
                        onClick={() => toggleAllergy(allergy)}
                        className={`text-[11px] px-2.5 py-1 rounded-lg border transition ${
                          active 
                            ? 'bg-rose-500/20 text-rose-300 border-rose-500/50 font-bold' 
                            : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-slate-300'
                        }`}
                      >
                        {active ? '🚫 ' : ''}{allergy}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Execute Button */}
              <button
                onClick={() => runAgentPipeline()}
                disabled={pipelineRunning}
                className="w-full mt-5 py-3.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold text-sm rounded-xl shadow-lg shadow-blue-500/30 flex items-center justify-center space-x-2 transition disabled:opacity-50"
              >
                {pipelineRunning ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>에이전트 협업 파이프라인 가동 중...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>3단계 에이전트 자율 파이프라인 가동하기</span>
                  </>
                )}
              </button>
            </div>

          </div>

          {/* Right Column: 3-Stage Pipeline Results & Action Dashboard (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            
            {!pipelineResult && !pipelineRunning && (
              <div className="bg-slate-800/50 border border-dashed border-slate-700 rounded-2xl p-12 text-center">
                <ChefHat className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                <h4 className="text-lg font-bold text-slate-300">
                  파이프라인 실행 준비 완료
                </h4>
                <p className="text-sm text-slate-400 mt-2 max-w-md mx-auto">
                  좌측의 <span className="text-blue-400 font-bold">'3단계 에이전트 자율 파이프라인 가동하기'</span> 버튼을 누르면
                  인식 → 추론 → 실행 에이전트가 순차적으로 동작하여 실시간 결과를 출력합니다.
                </p>
                <button
                  onClick={() => runAgentPipeline()}
                  className="mt-6 px-6 py-2.5 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-xs font-bold transition"
                >
                  기본 샘플 데이터로 즉시 테스트
                </button>
              </div>
            )}

            {pipelineRunning && (
              <div className="bg-slate-800 rounded-2xl p-12 text-center border border-slate-700">
                <div className="relative w-16 h-16 mx-auto mb-6">
                  <div className="w-16 h-16 rounded-full border-4 border-blue-500/20 border-t-blue-500 animate-spin" />
                  <ChefHat className="w-8 h-8 text-blue-400 absolute inset-0 m-auto" />
                </div>
                <h4 className="text-lg font-bold text-white mb-2">
                  멀티에이전트 협업 추론 중...
                </h4>
                <div className="space-y-1.5 text-xs text-slate-400">
                  <p>1단계: 인식 에이전트 엔티티 정제 중...</p>
                  <p>2단계: 미슐랭 셰프 추론 엔진 유통기한 D-Day 가중치 분석...</p>
                  <p>3단계: 부족 재료 차집합 계산 및 쿠팡/컬리 커머스 매핑...</p>
                </div>
              </div>
            )}

            {pipelineResult && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom duration-300">
                
                {/* Header Metrics */}
                <div className="flex items-center justify-between bg-slate-800/80 px-4 py-3 rounded-xl border border-slate-700 text-xs text-slate-300">
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>파이프라인 성공 실행</span>
                  </div>
                  <div className="flex items-center space-x-4">
                    <span>응답 지연시간: <strong className="text-emerald-400">{pipelineResult.latency}ms</strong> (목표 3000ms 대비 쾌속)</span>
                    <span>안전성 점수: <strong className="text-blue-400">100%</strong></span>
                  </div>
                </div>

                {/* Step 1: Input Parser Result */}
                <div className="bg-slate-800 rounded-2xl p-5 border border-slate-700">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold px-2 py-0.5 bg-blue-900/60 text-blue-300 rounded border border-blue-700/60 uppercase">
                      Step 1. Input / Parser Agent
                    </span>
                    <span className="text-xs text-slate-400">비정형 → 정형 데이터 변환</span>
                  </div>
                  <p className="text-xs text-slate-300 mb-3">
                    {pipelineResult.pipeline.step1_parser.summary}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {pipelineResult.pipeline.step1_parser.detectedEntities.map((ent: any, i: number) => (
                      <div key={i} className="px-2.5 py-1 bg-slate-900 rounded-lg border border-slate-700 text-xs">
                        <span className="text-blue-400 font-bold">{ent.name}</span>
                        <span className="text-slate-400 ml-1.5">{ent.qty}</span>
                        <span className="text-[10px] text-amber-400/90 ml-1.5">권장: {ent.estimatedExpiryDays}일내</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recipe candidate list (shown before a recipe is chosen) */}
                {!pipelineResult.pipeline.step3_action && (
                  <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold px-2 py-0.5 bg-indigo-900/80 text-indigo-300 rounded border border-indigo-700/60 uppercase">
                        Step 2. Reasoning & Planner Agent
                      </span>
                      <span className="text-xs text-slate-400">추천 {pipelineResult.pipeline.step2_reasoning.candidates.length}개</span>
                    </div>
                    <p className="text-xs text-slate-300 mb-4 leading-relaxed">
                      {pipelineResult.pipeline.step2_reasoning.chefThought}
                    </p>
                    {pipelineResult.pipeline.step2_reasoning.excludedRecipeCount > 0 && (
                      <p className="text-[11px] text-rose-300 mb-4">
                        알레르기 조건으로 {pipelineResult.pipeline.step2_reasoning.excludedRecipeCount}개 레시피가 제외되었습니다.
                      </p>
                    )}
                    <div className="space-y-3">
                      {pipelineResult.pipeline.step2_reasoning.candidates.map((c: any) => (
                        <button
                          key={c.id}
                          type="button"
                          disabled={pipelineRunning}
                          onClick={() => selectRecipe(c.id)}
                          className="w-full text-left p-4 rounded-xl bg-slate-900 border border-slate-700 hover:border-indigo-500 hover:bg-slate-900/60 transition disabled:opacity-50"
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-sm text-white">{c.title}</span>
                            <span className="text-xs font-extrabold text-amber-400">매칭 {c.matchScore}%</span>
                          </div>
                          <div className="text-xs text-slate-400 mb-2">{c.reason}</div>
                          <div className="flex items-center space-x-2 text-[11px] text-slate-300">
                            <span className="px-2 py-0.5 bg-slate-700 rounded">{c.difficulty}</span>
                            <span className="px-2 py-0.5 bg-slate-700 rounded">{c.calories}</span>
                            <span className="ml-auto text-indigo-300 font-bold">선택하기 →</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Detail view (after a recipe is chosen) */}
                {pipelineResult.pipeline.step3_action && (
                  <div className="flex justify-between items-center">
                    <button
                      type="button"
                      onClick={backToList}
                      disabled={pipelineRunning}
                      className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-xs font-bold transition disabled:opacity-50"
                    >
                      ← 추천 목록으로
                    </button>
                  </div>
                )}

                {/* Step 2: Reasoning & Planner Agent (Chef Recommendation Card) */}
                {pipelineResult.pipeline.step3_action && <div className="bg-gradient-to-br from-slate-800 via-slate-800 to-indigo-950/40 rounded-2xl p-6 border-2 border-indigo-500/40 shadow-xl relative overflow-hidden">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2">
                      <ChefHat className="w-5 h-5 text-amber-400" />
                      <span className="text-xs font-bold px-2 py-0.5 bg-indigo-900/80 text-indigo-300 rounded border border-indigo-700/60 uppercase">
                        Step 2. Reasoning & Planner Agent
                      </span>
                    </div>
                    <span className="text-xs font-extrabold text-amber-400 bg-amber-400/10 px-2.5 py-1 rounded-full border border-amber-400/20">
                      최적 매칭률 {pipelineResult.pipeline.step2_reasoning.selectedRecipe.matchScore}%
                    </span>
                  </div>

                  <h3 className="text-2xl font-black text-white mb-2">
                    {pipelineResult.pipeline.step2_reasoning.selectedRecipe.title}
                  </h3>

                  <div className="flex items-center space-x-3 text-xs text-slate-300 mb-4">
                    <span className="px-2 py-0.5 bg-slate-700 rounded text-slate-200">
                      난이도: {pipelineResult.pipeline.step2_reasoning.selectedRecipe.difficulty}
                    </span>
                    <span className="px-2 py-0.5 bg-slate-700 rounded text-slate-200">
                      칼로리: {pipelineResult.pipeline.step2_reasoning.selectedRecipe.calories}
                    </span>
                  </div>

                  <blockquote className="p-3 bg-slate-900/80 rounded-xl border-l-4 border-amber-400 text-xs text-slate-300 italic mb-4 leading-relaxed">
                    "{pipelineResult.pipeline.step2_reasoning.chefThought}"
                  </blockquote>

                  {/* Cooking Steps */}
                  <div className="space-y-2 mt-4 pt-4 border-t border-slate-700">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
                      단계별 조리 순서 (Recipe Steps)
                    </span>
                    {pipelineResult.pipeline.step3_action.recipeSteps.map((step: string, sIdx: number) => (
                      <div key={sIdx} className="flex items-start space-x-2.5 text-xs text-slate-200 leading-relaxed">
                        <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0 font-bold text-[10px]">
                          {sIdx + 1}
                        </span>
                        <span>{step}</span>
                      </div>
                    ))}
                  </div>
                </div>}

                {/* Step 3: Action Agent (Missing Shopping List & Affiliate) */}
                {pipelineResult.pipeline.step3_action && <div className="bg-slate-800 rounded-2xl p-5 border border-slate-700">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <ShoppingCart className="w-4 h-4 text-emerald-400" />
                      <span className="text-xs font-bold px-2 py-0.5 bg-emerald-900/60 text-emerald-300 rounded border border-emerald-700/60 uppercase">
                        Step 3. Action Agent (Smart Shopping)
                      </span>
                    </div>
                    <span className="text-xs text-slate-400">부족 식재료 자동 감지</span>
                  </div>

                  <p className="text-xs text-slate-300 mb-4">
                    현재 냉장고에 부족한 부재료 <strong className="text-emerald-400">{pipelineResult.pipeline.step3_action.missingIngredients.join(', ')}</strong>을(를) 파악하여 원클릭 구매 장바구니 링크를 생성했습니다.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {pipelineResult.pipeline.step3_action.shoppingList.map((shop: any, shIdx: number) => (
                      <div
                        key={shIdx}
                        className="p-3 bg-slate-900 rounded-xl border border-slate-700 flex items-center justify-between"
                      >
                        <div>
                          <div className="font-bold text-sm text-white">{shop.name}</div>
                          <div className="text-xs text-slate-400 mt-0.5">예상가: {shop.estPrice}</div>
                        </div>

                        <div className="flex items-center space-x-1.5">
                          <a
                            href={shop.coupangUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="px-2 py-1 bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold rounded flex items-center space-x-1 transition"
                          >
                            <span>쿠팡</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                          <a
                            href={shop.marketKurlyUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="px-2 py-1 bg-purple-700 hover:bg-purple-800 text-white text-[11px] font-bold rounded flex items-center space-x-1 transition"
                          >
                            <span>컬리</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-700/80 flex items-center justify-between text-xs text-slate-400">
                    <span className="flex items-center space-x-1">
                      <Info className="w-3.5 h-3.5 text-blue-400" />
                      <span>{pipelineResult.pipeline.step3_action.affiliateSummary}</span>
                    </span>
                  </div>
                </div>}

              </div>
            )}

          </div>

        </div>

      </div>
    </section>
  );
};
