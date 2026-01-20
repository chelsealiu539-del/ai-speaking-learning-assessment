
/**
 * AGENT PROMPT: SYSTEM ORCHESTRATOR
 * Role: Manage the "Speaking Adventure" lifecycle.
 */

import React, { useState } from 'react';
import { SetupScreen } from './components/SetupScreen';
import { AssessmentSession } from './components/AssessmentSession';
import { FeedbackDashboard } from './components/FeedbackDashboard';
import { ArchitectureDiagram } from './components/ArchitectureDiagram';
import { AssessmentState, ELDLevel } from './types';
import { Sparkles, Map, Bot, Info, X } from 'lucide-react';

const App: React.FC = () => {
  const [state, setState] = useState<AssessmentState>({
    studentName: '',
    initialLevel: ELDLevel.LEVEL_1,
    currentRound: 0,
    rounds: [],
    status: 'setup',
  });

  const [showDiagram, setShowDiagram] = useState(false);

  const handleStart = (name: string, level: ELDLevel) => {
    setState(prev => ({
      ...prev,
      studentName: name,
      initialLevel: level,
      status: 'active',
      currentRound: 1
    }));
  };

  const handleRoundComplete = (result: any) => {
    setState(prev => {
      const newRounds = [...prev.rounds, { ...result, round: prev.currentRound }];
      const isFinished = prev.currentRound >= 5;
      
      return {
        ...prev,
        rounds: newRounds,
        currentRound: isFinished ? prev.currentRound : prev.currentRound + 1,
        status: isFinished ? 'finished' : 'active'
      };
    });
  };

  const handleEndEarly = () => {
    setState(prev => ({
      ...prev,
      status: 'finished'
    }));
  };

  const lastRound = state.rounds.length > 0 ? state.rounds[state.rounds.length - 1] : null;

  return (
    <div className="min-h-screen flex flex-col items-center justify-start p-4 md:p-8 max-w-5xl mx-auto selection:bg-blue-100">
      <header className="w-full flex items-center justify-between mb-8 bg-white p-5 rounded-[2rem] shadow-lg border-b-8 border-blue-200">
        <div className="flex items-center gap-4">
          <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-3 rounded-2xl shadow-lg transform -rotate-3 hover:rotate-0 transition-transform cursor-pointer" onClick={() => setShowDiagram(!showDiagram)}>
            <Bot className="text-white w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-blue-900 leading-none tracking-tight">SpeakUp Journey!</h1>
            <p className="text-sm font-bold text-blue-500 uppercase tracking-widest mt-1">Practice Together</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          {state.status === 'active' && (
            <div className="flex items-center gap-6">
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Your Progress</span>
                <div className="flex gap-1 mt-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div 
                      key={i} 
                      className={`w-3 h-3 rounded-full transition-all duration-500 ${
                        i < state.currentRound ? 'bg-green-500' : i === state.currentRound ? 'bg-blue-500 animate-pulse scale-125' : 'bg-gray-200'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div className="bg-blue-50 px-4 py-2 rounded-2xl border-2 border-blue-100 flex items-center gap-2">
                <Map className="text-blue-500" size={20} />
                <span className="text-xl font-black text-blue-600 leading-none">{state.currentRound}/5</span>
              </div>
            </div>
          )}
          
          <button 
            onClick={() => setShowDiagram(!showDiagram)}
            className={`p-3 rounded-2xl transition-all ${showDiagram ? 'bg-blue-600 text-white shadow-inner' : 'bg-blue-50 text-blue-400 hover:bg-blue-100'}`}
            title="How it works"
          >
            {showDiagram ? <X size={24} /> : <Info size={24} />}
          </button>
        </div>
      </header>

      <main className="w-full flex-1">
        {showDiagram && <ArchitectureDiagram />}
        
        {!showDiagram && (
          <>
            {state.status === 'setup' && (
              <SetupScreen onStart={handleStart} />
            )}

            {state.status === 'active' && (
              <AssessmentSession 
                studentName={state.studentName}
                currentLevel={lastRound ? lastRound.evaluation.levelAchieved : state.initialLevel}
                roundNumber={state.currentRound}
                lastRoundResult={lastRound}
                onComplete={handleRoundComplete}
                onEndSession={handleEndEarly}
              />
            )}

            {state.status === 'finished' && (
              <FeedbackDashboard state={state} onRestart={() => window.location.reload()} />
            )}
          </>
        )}
      </main>

      <footer className="mt-8 text-center text-gray-400 text-sm flex items-center gap-2 font-bold uppercase tracking-widest opacity-60">
        <Sparkles size={16} className="text-blue-400" />
        WIDA Standards-Based Speaking Tool
        <Sparkles size={16} className="text-blue-400" />
      </footer>
    </div>
  );
};

export default App;
