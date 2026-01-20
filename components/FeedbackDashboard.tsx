
/**
 * AGENT PROMPT: CELEBRATION AGENT
 * Role: Celebrate the student's speaking journey.
 */

import React, { useState } from 'react';
import { AssessmentState, ELDLevel, WIDA_DESCRIPTORS, WIDA_LEVEL_NAMES } from '../types';
import { Trophy, Star, BookOpen, ClipboardList, RefreshCcw, Zap, Target, Bot, ArrowRight, Sparkles, ShieldAlert, AlertCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface FeedbackDashboardProps {
  state: AssessmentState;
  onRestart: () => void;
}

export const FeedbackDashboard: React.FC<FeedbackDashboardProps> = ({ state, onRestart }) => {
  const [view, setView] = useState<'student' | 'teacher'>('student');

  const completedRounds = state.rounds;
  const completedCount = completedRounds.length;
  const averageLevelRaw = completedCount > 0 
    ? completedRounds.reduce((acc, r) => acc + r.evaluation.levelAchieved, 0) / completedCount
    : state.initialLevel;

  const averageLevel = Math.round(averageLevelRaw);
  const finalLevel = Math.max(1, Math.min(5, averageLevel)) as ELDLevel;
  const initialLevel = state.initialLevel;

  const flaggedRounds = state.rounds.filter(r => r.evaluation.safetyFlagged);

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-10">
      <div className="flex bg-white rounded-[2.5rem] p-3 shadow-xl border-4 border-blue-100 mb-8 overflow-hidden">
        <button
          onClick={() => setView('student')}
          className={`flex-1 py-4 px-8 rounded-[1.8rem] font-black text-xl flex items-center justify-center gap-3 transition-all ${
            view === 'student' ? 'bg-blue-600 text-white shadow-xl transform scale-105 z-10' : 'text-gray-400 hover:bg-gray-50'
          }`}
        >
          <Bot size={28} /> Buddy Board
        </button>
        <button
          onClick={() => setView('teacher')}
          className={`flex-1 py-4 px-8 rounded-[1.8rem] font-black text-xl flex items-center justify-center gap-3 transition-all ${
            view === 'teacher' ? 'bg-indigo-600 text-white shadow-xl transform scale-105 z-10' : 'text-gray-400 hover:bg-gray-50'
          }`}
        >
          <ClipboardList size={28} /> Teacher Report
        </button>
      </div>

      {view === 'student' ? (
        <div className="bg-white rounded-[4rem] shadow-2xl overflow-hidden animate-pop border-b-[16px] border-blue-50">
          <div className="bg-gradient-to-br from-blue-400 via-indigo-400 to-blue-500 p-16 text-center text-white relative">
            <div className="inline-block bg-white p-6 rounded-full mb-6 shadow-2xl ring-[12px] ring-white/30 animate-float">
              <Bot size={80} className="text-blue-500" />
            </div>
            <h2 className="text-6xl font-black mb-4 tracking-tighter drop-shadow-md">JOURNEY COMPLETE!</h2>
            <p className="text-2xl font-black opacity-80 uppercase tracking-widest">You did a wonderful job talking today, {state.studentName}!</p>
          </div>

          <div className="p-10 space-y-12">
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-8 rounded-[3rem] border-4 border-blue-100 relative overflow-hidden">
              <h3 className="text-3xl font-black text-blue-900 mb-8 flex items-center gap-3">
                <Trophy className="text-yellow-500" size={32} />
                Your Growth Journey
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
                <div className="bg-white/60 backdrop-blur-sm p-6 rounded-3xl border-2 border-dashed border-blue-200 flex flex-col items-center text-center">
                  <span className="bg-gray-100 text-gray-500 px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest mb-4">Started At</span>
                  <div className="text-5xl font-black text-blue-300 mb-2">{initialLevel}</div>
                  <div className="text-lg font-black text-blue-900">{WIDA_LEVEL_NAMES[initialLevel]}</div>
                </div>

                <div className="bg-white p-6 rounded-3xl shadow-xl border-4 border-blue-500 flex flex-col items-center text-center transform scale-105 z-10">
                  <span className="bg-blue-600 text-white px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest mb-4">Reached Level</span>
                  <div className="text-5xl font-black text-blue-600 mb-2">{finalLevel}</div>
                  <div className="text-lg font-black text-blue-900">{WIDA_LEVEL_NAMES[finalLevel]}</div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-blue-50 p-8 rounded-[3rem] border-4 border-blue-100 shadow-inner">
                <h3 className="text-2xl font-black text-blue-900 mb-6 flex items-center gap-3">
                  <Star className="text-yellow-400 fill-current" size={24} />
                  What You Did Well:
                </h3>
                <div className="space-y-4">
                  {state.rounds.filter(r => !r.evaluation.safetyFlagged).slice(0, 3).map((r, i) => (
                    <div key={i} className="bg-white p-5 rounded-2xl shadow-sm">
                      <p className="text-gray-700 font-bold leading-tight">"{r.evaluation.feedback}"</p>
                    </div>
                  ))}
                  {state.rounds.length === 0 && (
                    <div className="bg-white p-5 rounded-2xl shadow-sm italic text-gray-400">
                      You haven't finished any questions yet!
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-indigo-50 p-8 rounded-[3rem] border-4 border-indigo-100 shadow-inner">
                <h3 className="text-2xl font-black text-indigo-900 mb-6 flex items-center gap-3">
                  <BookOpen className="text-indigo-400" size={24} />
                  Next Adventures:
                </h3>
                <p className="text-gray-700 font-bold text-lg leading-relaxed">
                  Keep using exciting action words! See if you can tell me even more about "how" and "why" things happen in your next story.
                </p>
              </div>
            </div>

            <button
              onClick={onRestart}
              className="w-full bg-blue-900 hover:bg-black text-white py-8 rounded-[2.5rem] font-black text-3xl shadow-[0_12px_0_0_#1e1b4b] transition-all flex items-center justify-center gap-4 group active:translate-y-2 active:shadow-none"
            >
              <RefreshCcw className="group-hover:rotate-180 transition-transform duration-500" size={32} />
              TALK AGAIN?
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-[3rem] shadow-2xl p-10 space-y-10 border-b-[16px] border-indigo-50">
          <div className="flex justify-between items-end border-b-4 border-gray-50 pb-8">
            <div className="space-y-1">
              <h2 className="text-3xl font-black text-gray-900 tracking-tight">Speaking Progress Report</h2>
              <p className="text-lg font-bold text-indigo-500">Student: {state.studentName}</p>
              {completedCount < 5 && (
                 <span className="inline-block bg-orange-100 text-orange-600 px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest mt-2">Incomplete Session ({completedCount}/5)</span>
              )}
            </div>
            <div className="bg-indigo-50 px-8 py-4 rounded-3xl border-4 border-indigo-100 text-center shadow-inner">
              <span className="text-xs font-black text-indigo-400 uppercase tracking-widest">WIDA Mean Level</span>
              <p className="text-5xl font-black text-indigo-600">{averageLevelRaw.toFixed(1)}</p>
            </div>
          </div>

          {flaggedRounds.length > 0 && (
            <div className="bg-red-50 border-4 border-red-200 p-6 rounded-[2.5rem] flex items-center gap-6 animate-pulse">
               <ShieldAlert className="text-red-600 w-12 h-12 shrink-0" />
               <div>
                 <h4 className="text-red-900 font-black text-xl">SAFETY ALERT</h4>
                 <p className="text-red-700 font-bold">This session contains {flaggedRounds.length} round(s) with inappropriate content. See details below.</p>
               </div>
            </div>
          )}

          <div className="space-y-6">
            <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
              <ClipboardList size={18} /> Detailed Activity Logs
            </h3>
            <div className="grid grid-cols-1 gap-6">
              {Array.from({ length: 5 }, (_, i) => {
                const roundNum = i + 1;
                const r = state.rounds.find(round => round.round === roundNum);

                if (!r) {
                  return (
                    <div key={i} className="bg-gray-50 border-4 border-dashed border-gray-200 rounded-[2.5rem] p-8 flex items-center justify-center opacity-50">
                      <span className="text-gray-400 font-black uppercase tracking-widest flex items-center gap-2">
                        <div className="w-3 h-3 bg-gray-300 rounded-full" />
                        Task {roundNum} • Not Attempted
                      </span>
                    </div>
                  );
                }

                return (
                  <div key={i} className={`bg-white border-4 rounded-[2.5rem] p-8 transition-all shadow-sm ${r.evaluation.safetyFlagged ? 'border-red-300 bg-red-50/30' : 'border-gray-50'}`}>
                    <div className="flex justify-between items-center mb-6">
                      <div className="flex items-center gap-3">
                        <span className="bg-blue-600 text-white px-5 py-2 rounded-full text-sm font-black">TASK {r.round} • LEVEL {r.evaluation.levelAchieved}</span>
                        {r.evaluation.safetyFlagged && (
                          <span className="bg-red-600 text-white px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest flex items-center gap-1 animate-bounce">
                            <ShieldAlert size={14} /> SAFETY FLAG
                          </span>
                        )}
                      </div>
                      <span className={`px-4 py-2 rounded-xl text-sm font-black uppercase tracking-widest border-2 ${r.evaluation.performance === 'above' ? 'border-green-200 text-green-600 bg-green-50' : 'border-blue-200 text-blue-600 bg-blue-50'}`}>
                        {r.evaluation.performance} EXPECTATION
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-2">
                        <p className="text-xs font-black text-gray-300 uppercase tracking-widest">Student Response</p>
                        <div className={`p-5 rounded-2xl italic font-medium border-2 shadow-inner ${r.evaluation.safetyFlagged ? 'border-red-100 bg-red-50 text-red-900' : 'bg-gray-50 text-gray-600 border-gray-100'}`}>
                          "{r.transcript}"
                        </div>
                      </div>
                      <div className="space-y-2">
                        <p className="text-xs font-black text-gray-300 uppercase tracking-widest">
                          {r.evaluation.safetyFlagged ? 'Violation Reason' : 'WIDA Standard Analysis'}
                        </p>
                        <p className={`font-bold leading-relaxed ${r.evaluation.safetyFlagged ? 'text-red-700' : 'text-gray-800'}`}>
                          {r.evaluation.safetyFlagged ? r.evaluation.safetyMessage : r.evaluation.widaNotes}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
