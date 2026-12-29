import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { ErrorBoundary } from './components/layout/ErrorBoundary';
import { DashboardModule } from './modules/DashboardModule';
import { CurriculumModule } from './modules/CurriculumModule';
import { Geometry2DModule } from './modules/Geometry2DModule';
import { Geometry3DModule } from './modules/Geometry3DModule';
import { TrigonometryModule } from './modules/TrigonometryModule';
import { GraphingModule } from './modules/GraphingModule';
import { MatrixModule } from './modules/MatrixModule';
import { AlgebraModule } from './modules/AlgebraModule';
import { NumberSystemModule } from './modules/NumberSystemModule';
import { StatisticsModule } from './modules/StatisticsModule';
import { CalculusModule } from './modules/CalculusModule';
import { FormulaLibraryModule } from './modules/FormulaLibraryModule';
import { ConstructionBoardModule } from './modules/ConstructionBoardModule';
import { AITutorModule } from './modules/AITutorModule';
import { QuizModule } from './modules/QuizModule';
import { ProgressModule } from './modules/ProgressModule';
import { SettingsModule } from './modules/SettingsModule';
import { ContactModule } from './modules/ContactModule';
import { CREATOR_CREDIT, WHATSAPP_NUMBER, WHATSAPP_URL } from './utils/cn';

const AppShell: React.FC = () => {
  const { activeModule, setActiveModule, selectedGrade, setSelectedGrade, xp } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const renderModule = () => {
    switch (activeModule) {
      case 'dashboard': return <DashboardModule />;
      case 'curriculum': return <CurriculumModule />;
      case 'geometry2d': return <Geometry2DModule />;
      case 'geometry3d': return <Geometry3DModule />;
      case 'trigonometry': return <TrigonometryModule />;
      case 'graphing': return <GraphingModule />;
      case 'matrix': return <MatrixModule />;
      case 'algebra': return <AlgebraModule />;
      case 'numbers': return <NumberSystemModule />;
      case 'statistics': return <StatisticsModule />;
      case 'calculus': return <CalculusModule />;
      case 'formulas': return <FormulaLibraryModule />;
      case 'constructor': return <ConstructionBoardModule />;
      case 'tutor': return <AITutorModule />;
      case 'quiz': return <QuizModule />;
      case 'progress': return <ProgressModule />;
      case 'settings': return <SettingsModule />;
      case 'contact': return <ContactModule />;
      default: return <DashboardModule />;
    }
  };

  return (
    <div className="min-h-screen flex bg-space-950 text-slate-100">
      <Sidebar
        activeModule={activeModule}
        onSelect={setActiveModule}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        xp={xp}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          activeModule={activeModule}
          selectedGrade={selectedGrade}
          onGradeChange={setSelectedGrade}
          onOpenMobileMenu={() => setMobileOpen(true)}
          onNavigate={setActiveModule}
        />

        <main className="flex-1 px-3.5 sm:px-6 lg:px-8 py-5 sm:py-6 max-w-[1480px] w-full mx-auto">
          <ErrorBoundary fallbackTitle="Module Encountered an Issue">
            {renderModule()}
          </ErrorBoundary>
        </main>

        <footer className="px-4 sm:px-8 py-4 border-t border-slate-800/70 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <div>
            <span className="font-display font-semibold text-slate-200">MATHVERSE 3D</span>
            <span className="mx-2 text-slate-600">·</span>
            <span className="text-cyan-300 font-medium">{CREATOR_CREDIT}</span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-300 hover:text-emerald-200 font-mono transition-colors"
            >
              WhatsApp Help: {WHATSAPP_NUMBER}
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}

export default App;
