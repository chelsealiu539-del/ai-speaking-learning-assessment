
import React from 'react';
import { Bot, Mic, Cpu, FileJson, GraduationCap, Image as ImageIcon, Volume2, Settings2, Layout, Zap, MessageSquareQuote } from 'lucide-react';

export const ArchitectureDiagram: React.FC = () => {
  return (
    <div className="bg-white p-8 rounded-[3rem] shadow-2xl border-4 border-blue-100 animate-pop max-w-5xl mx-auto my-8 overflow-hidden">
      <div className="text-center mb-10">
        <h2 className="text-4xl font-black text-blue-900 mb-2">The Brains Behind Talk-y 🤖</h2>
        <p className="text-gray-500 font-bold uppercase tracking-widest text-sm">Refined Multi-Agent Pipeline</p>
      </div>

      <div className="space-y-12">
        {/* Step 1: Image Selection */}
        <div className="flex flex-col items-center">
          <div className="bg-purple-600 text-white p-6 rounded-[2rem] shadow-xl border-4 border-purple-400 flex flex-col items-center gap-2 w-full max-w-xs text-center">
            <ImageIcon size={32} />
            <h3 className="font-black text-lg uppercase tracking-tight">Image Generator</h3>
            <p className="text-[10px] font-bold opacity-80">Creates a Park, Classroom, or Playground setting (Used for Rounds 1-3)</p>
          </div>
          <div className="h-8 w-1 border-r-4 border-dashed border-gray-100"></div>
        </div>

        {/* Step 2: Parallel Analysis */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-4 bg-white px-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Parallel Processing</div>
          <div className="bg-indigo-50 p-6 rounded-[2rem] border-2 border-indigo-100 flex flex-col items-center text-center gap-3">
            <Zap className="text-indigo-600" />
            <h4 className="font-black text-indigo-900 text-xs uppercase">Image Analyzer Agent</h4>
            <p className="text-[10px] font-bold text-indigo-500">Creates a detailed text description of objects and actions for ground-truth comparison.</p>
          </div>
          <div className="bg-blue-50 p-6 rounded-[2rem] border-2 border-blue-100 flex flex-col items-center text-center gap-3">
            <Bot className="text-blue-600" />
            <h4 className="font-black text-blue-900 text-xs uppercase">Prompt Gen Agent</h4>
            <p className="text-[10px] font-bold text-blue-500">Creates WIDA-leveled "Describe what you see" questions about the image.</p>
          </div>
        </div>

        {/* Step 3: Response */}
        <div className="flex flex-col items-center">
          <div className="h-8 w-1 border-r-4 border-dashed border-gray-100"></div>
          <div className="bg-green-500 text-white px-8 py-3 rounded-full shadow-lg flex items-center gap-3">
            <Mic size={20} />
            <span className="font-black text-xs uppercase">Student Response Received</span>
          </div>
          <div className="h-8 w-1 border-r-4 border-dashed border-gray-100"></div>
        </div>

        {/* Step 4: Refined Assessment Chain */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-blue-900 text-white p-8 rounded-[3rem] shadow-2xl flex flex-col items-center text-center gap-4 border-4 border-blue-700">
            <GraduationCap size={40} className="text-blue-300" />
            <h3 className="font-black text-xl uppercase tracking-tight">Assessment Agent</h3>
            <p className="font-bold text-blue-100 text-xs leading-relaxed">
              Compares Student Transcript vs. Image Ground Truth vs. Prompt. Calculates WIDA levels and notes.
            </p>
          </div>

          <div className="bg-white border-4 border-blue-100 p-8 rounded-[3rem] shadow-xl flex flex-col items-center text-center gap-4">
            <MessageSquareQuote size={40} className="text-blue-500" />
            <h3 className="font-black text-xl text-blue-900 uppercase tracking-tight">Feedback Agent</h3>
            <p className="font-bold text-gray-500 text-xs leading-relaxed">
              Takes raw assessment data and converts it into a friendly "Talk-y" high-five for the student.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
