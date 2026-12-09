/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Award,
  BarChart3,
  BookMarked,
  BookOpenCheck,
  Gamepad2,
  Headphones,
  Home,
  Layers,
  Map,
  NotebookPen,
  Sparkles,
  Swords,
} from 'lucide-react';
import type { AppRoute } from './types/curriculum';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GameProvider, useGame } from './game-engine/GameContext';
import { HeaderHUD } from './components/HeaderHUD';
import { LevelUpModal } from './components/LevelUpModal';
import { AchievementUnlockModal } from './components/AchievementUnlockModal';
import { Footer } from './components/Footer';
import { AdventureHubPage } from './pages/AdventureHubPage';
import { OfficialReviewPage } from './pages/OfficialReviewPage';
import { ExtendedPracticePage } from './pages/ExtendedPracticePage';
import { InteractiveLabPage } from './pages/InteractiveLabPage';
import { MiniGamesPage } from './pages/MiniGamesPage';
import { BossBattlePage } from './pages/BossBattlePage';
import { AdventureMapPage } from './pages/AdventureMapPage';
import { SkillTrainingPage } from './pages/SkillTrainingPage';
import { VocabGrammarPage } from './pages/VocabGrammarPage';
import { MistakeNotebookPage } from './pages/MistakeNotebookPage';
import { LearningReportPage } from './pages/LearningReportPage';
import { HallOfFamePage } from './pages/HallOfFamePage';
import { AvatarPetPage } from './pages/AvatarPetPage';
import { SettingsPage } from './pages/SettingsPage';
import { PracticeRunner } from './question-engine/PracticeRunner';
import { soundService } from './services/soundService';

const AppShell: React.FC = () => {
  const { isReady, progress } = useGame();
  const [route, setRoute] = useState<AppRoute>({ page: 'hub' });
  const unresolvedMistakesCount = Object.values(progress.mistakes).filter(
    (m) => !m.resolved
  ).length;

  const navigate = (next: AppRoute) => {
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!isReady) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="quest-card px-8 py-6 text-center space-y-2">
          <div className="text-xl font-display font-extrabold text-[#0284C7]">
            Đang tải Tiếng Anh Lớp 4...
          </div>
          <p className="text-sm font-semibold text-slate-500">
            Đang khôi phục tiến độ học tập từ bộ nhớ thiết bị
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <HeaderHUD route={route} onNavigate={navigate} />

      {/* Mobile quick navigation strip (only shown on < lg screens outside active quiz so it never steals focus) */}
      {route.page !== 'practice' && (
        <div className="lg:hidden bg-white/95 border-b border-slate-200 px-3 py-2.5 overflow-x-auto">
          <div className="flex items-center gap-2 min-w-max">
            {(
              [
                { page: 'hub', label: 'Trang chủ', icon: <Home className="w-4 h-4" /> },
                { page: 'official-review', label: 'Đề cương', icon: <BookOpenCheck className="w-4 h-4" /> },
                { page: 'extended-practice', label: 'Luyện đề', icon: <Sparkles className="w-4 h-4" /> },
                { page: 'skill-training', label: 'Dạng bài', icon: <Layers className="w-4 h-4" /> },
                { page: 'adventure-map', label: '10 Unit', icon: <Map className="w-4 h-4" /> },
                { page: 'interactive-lab', label: 'Thực hành', icon: <Headphones className="w-4 h-4" /> },
                { page: 'vocab-grammar', label: 'Từ vựng', icon: <BookMarked className="w-4 h-4" /> },
                {
                  page: 'mistakes',
                  label: unresolvedMistakesCount > 0 ? `Câu sai (${unresolvedMistakesCount})` : 'Câu sai',
                  icon: <NotebookPen className="w-4 h-4" />,
                },
                { page: 'mini-games', label: 'Trò chơi', icon: <Gamepad2 className="w-4 h-4" /> },
                { page: 'boss-battle', label: 'Đấu Boss', icon: <Swords className="w-4 h-4" /> },
                { page: 'hall-of-fame', label: 'Vinh danh', icon: <Award className="w-4 h-4" /> },
                { page: 'reports', label: 'Báo cáo', icon: <BarChart3 className="w-4 h-4" /> },
              ] as const
            ).map((item) => {
              const active = route.page === item.page;
              return (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    navigate({ page: item.page } as AppRoute);
                  }}
                  className={`min-h-[40px] px-3.5 py-2 rounded-xl text-sm font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#0F1E3F] text-[#FCD34D]'
                      : 'bg-slate-100 text-slate-700 hover:bg-sky-50'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <main className="flex-1 px-4 sm:px-6 py-7 sm:py-9">
        {route.page === 'hub' && <AdventureHubPage onNavigate={navigate} />}
        {route.page === 'official-review' && <OfficialReviewPage onNavigate={navigate} />}
        {route.page === 'extended-practice' && (
          <ExtendedPracticePage
            initialUnitId={route.unitId}
            initialDifficulty={route.difficulty}
            onNavigate={navigate}
          />
        )}
        {route.page === 'interactive-lab' && (
          <InteractiveLabPage initialSimId={route.simId} onNavigate={navigate} />
        )}
        {route.page === 'mini-games' && (
          <MiniGamesPage
            initialGameId={route.gameId}
            initialUnitId={route.unitId}
            onNavigate={navigate}
          />
        )}
        {route.page === 'boss-battle' && (
          <BossBattlePage
            initialBossId={route.bossId}
            initialUnitId={route.unitId}
            onNavigate={navigate}
          />
        )}
        {route.page === 'adventure-map' && (
          <AdventureMapPage initialUnitId={route.selectedUnitId} onNavigate={navigate} />
        )}
        {route.page === 'skill-training' && <SkillTrainingPage onNavigate={navigate} />}
        {route.page === 'vocab-grammar' && (
          <VocabGrammarPage initialUnitId={route.unitId} onNavigate={navigate} />
        )}
        {route.page === 'mistakes' && <MistakeNotebookPage onNavigate={navigate} />}
        {route.page === 'reports' && <LearningReportPage onNavigate={navigate} />}
        {route.page === 'hall-of-fame' && <HallOfFamePage onNavigate={navigate} />}
        {route.page === 'avatar-pet' && <AvatarPetPage onNavigate={navigate} />}
        {route.page === 'settings' && <SettingsPage onNavigate={navigate} />}
        {route.page === 'practice' && (
          <PracticeRunner
            key={`${route.sessionKey}-${route.forceRestart ? 'fresh' : 'resume'}`}
            sessionKey={route.sessionKey}
            title={route.title}
            subtitle={route.subtitle}
            sourceMode={route.sourceMode}
            partNumber={route.partNumber}
            questionIds={route.questionIds}
            forceRestart={route.forceRestart}
            shuffleQuestions={route.shuffleQuestions}
            onExit={() => navigate({ page: route.returnTo })}
            onStartMistakesOnly={(wrongIds) =>
              navigate({
                page: 'practice',
                sessionKey: `${route.sessionKey}-mistakes-${Date.now()}`,
                title: `Ôn câu sai: ${route.title}`,
                subtitle: 'Luyện lại các câu vừa làm sai (+5 XP khi sửa đúng)',
                sourceMode: 'MISTAKES',
                partNumber: route.partNumber,
                questionIds: wrongIds,
                forceRestart: true,
                returnTo: route.returnTo,
              })
            }
            onStartSimilarExtended={(similarIds, label) =>
              navigate({
                page: 'practice',
                sessionKey: `similar-ext-${Date.now()}`,
                title: `Luyện câu tương tự: ${label}`,
                subtitle: 'Ngân hàng SGK Mở rộng · Củng cố cùng chủ điểm',
                sourceMode: 'EXTENDED',
                questionIds: similarIds,
                forceRestart: true,
                returnTo: route.returnTo,
              })
            }
          />
        )}
      </main>

      <Footer />
      <LevelUpModal />
      <AchievementUnlockModal onNavigate={navigate} />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <GameProvider>
        <AppShell />
      </GameProvider>
    </ErrorBoundary>
  );
}
