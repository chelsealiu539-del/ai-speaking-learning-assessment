
/**
 * AGENT PROMPT: ONBOARDING SPECIALIST
 * Role: Create a welcoming entry for students.
 * Goal: Minimize anxiety and maximize comfort.
 * Requirements:
 * 1. Friendly and approachable design.
 * 2. Clear instructions for level selection.
 * 3. Explicitly use WIDA ELD Levels 1-5 with their standard names.
 */

import React, { useState } from 'react';
import { ELDLevel, WIDA_DESCRIPTORS, WIDA_LEVEL_NAMES } from '../types';
import { User, Play, Sparkles, Bot, Info } from 'lucide-react';

interface SetupScreenProps {
  onStart: (name: string, level: ELDLevel) => void;
}

export const SetupScreen: React.FC<SetupScreenProps> = ({ onStart }) => {
  const [name, setName] = useState('');
  const [level, setLevel] = useState<ELDLevel>(ELDLevel.LEVEL_1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onStart(name, level);
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-[3rem] shadow-2xl overflow-hidden animate-pop border-b-[12px] border-blue-100">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-10 text-white text-center relative">
        <div className="absolute top-4 left-4 animate-float">
          <Sparkles className="text-yellow-300 w-8 h-8 opacity-50" />
        </div>
        <div className="absolute bottom-4 right-4 animate-float" style={{ animationDelay: '1s' }}>
          <Bot className="text-blue-300 w-10 h-10 opacity-50 transform rotate-12" />
        </div>
        
        <h2 className="text-4xl font-black mb-3 drop-shadow-lg tracking-tight">Ready to Talk?</h2>
        <p className="text-blue-100 font-bold text-lg opacity-90">Hi! I'm Talk-y, your speaking buddy!</p>
      </div>

      <form onSubmit={handleSubmit} className="p-10 space-y-10">
        <div className="bg-indigo-50 border-4 border-indigo-100 rounded-[2.5rem] p-8">
          <h3 className="text-xl font-black text-indigo-900 mb-6 uppercase tracking-widest flex items-center gap-2">
            <Info className="text-indigo-400" size={28} />
            How to Play:
          </h3>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <span className="bg-indigo-500 text-white w-10 h-10 rounded-full flex items-center justify-center font-black text-xl shadow-lg shrink-0 transform -rotate-3">1</span>
              <p className="text-indigo-900 font-bold text-lg">Tell Talk-y your name!</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="bg-indigo-500 text-white w-10 h-10 rounded-full flex items-center justify-center font-black text-xl shadow-lg shrink-0 transform rotate-2">2</span>
              <p className="text-indigo-900 font-bold text-lg">Choose your English level below.</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="bg-indigo-500 text-white w-10 h-10 rounded-full flex items-center justify-center font-black text-xl shadow-lg shrink-0 transform -rotate-2">3</span>
              <p className="text-indigo-900 font-bold text-lg">Listen, click the mic, and start talking!</p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <label className="block text-xl font-black text-gray-700 flex items-center gap-3">
            <div className="bg-blue-100 p-2 rounded-xl">
              <User className="text-blue-600" size={24} />
            </div>
            What is your name?
          </label>
          <input
            autoFocus
            required
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-8 py-5 bg-blue-50 border-4 border-blue-100 rounded-3xl focus:border-blue-400 focus:bg-white outline-none transition-all text-2xl font-bold text-blue-900 placeholder:text-blue-200"
            placeholder="Type your name here..."
          />
        </div>

        <div className="space-y-4">
          <label className="block text-xl font-black text-gray-700 flex items-center gap-3">
            <div className="bg-indigo-100 p-2 rounded-xl">
              <Bot className="text-indigo-600" size={24} />
            </div>
            Choose your WIDA ELD Level:
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            {[1, 2, 3, 4, 5].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevel(lvl as ELDLevel)}
                className={`p-4 rounded-[2rem] border-4 transition-all flex flex-col items-center justify-center gap-1 group h-32 ${
                  level === lvl 
                    ? 'border-blue-500 bg-blue-500 text-white shadow-xl transform scale-105 sm:scale-110 -rotate-1' 
                    : 'border-gray-100 bg-gray-50 text-gray-400 hover:border-blue-200 hover:bg-white'
                }`}
              >
                <span className="text-2xl font-black">{lvl}</span>
                <span className={`text-[10px] font-black uppercase transition-colors text-center px-1 leading-tight ${level === lvl ? 'text-blue-100' : 'text-gray-400'}`}>
                  {WIDA_LEVEL_NAMES[lvl as ELDLevel]}
                </span>
              </button>
            ))}
          </div>
          <div className="bg-blue-50 p-6 rounded-3xl border-2 border-dashed border-blue-200 animate-in fade-in duration-300">
            <p className="text-sm font-black text-blue-400 uppercase tracking-widest mb-1 text-center">Description</p>
            <p className="text-blue-800 font-bold italic text-center text-lg">
              "{WIDA_DESCRIPTORS[level]}"
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={!name.trim()}
          className="w-full group bg-gradient-to-b from-blue-400 to-blue-600 hover:from-blue-500 hover:to-blue-700 disabled:from-gray-300 disabled:to-gray-400 text-white py-6 px-8 rounded-3xl font-black text-2xl shadow-[0_10px_0_0_#1e4ed8] active:shadow-none active:translate-y-[10px] transition-all flex items-center justify-center gap-4"
        >
          START MY JOURNEY!
          <Play className="fill-current w-8 h-8 group-hover:scale-110 transition-transform" />
        </button>
      </form>
    </div>
  );
};
