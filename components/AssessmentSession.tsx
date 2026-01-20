
/**
 * AGENT PROMPT: FRIENDLY TALK-TIME GUIDE
 * Role: Orchestrates the friendly speaking activities.
 * Updated Workflow: Image Gen -> (Analyzer + PromptGen) -> Response -> (Assessor -> Feedback)
 * Feature: Audio stops when student starts recording.
 * Feature: Pre-fetching next round to reduce latency.
 * Feature: Audio stops when clicking next task.
 * Feature: End Adventure Early button.
 * Feature: Save completed round on early exit.
 */

import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Type, Modality } from '@google/genai';
import { ELDLevel, RoundResult } from '../types';
import { Mic, MicOff, Loader2, Volume2, CheckCircle2, AlertCircle, ImageIcon, ArrowRight, Star, Zap, Bot, ShieldAlert, Info, LogOut } from 'lucide-react';
import { getSystemInstruction } from '../prompts/systemInstruction';
import { getTaskGenerationPrompt, getFollowUpTaskPrompt } from '../prompts/taskGeneration';
import { getAssessmentPrompt } from '../prompts/evaluationPrompt';
import { getImageAnalyzerPrompt } from '../prompts/imageAnalyzer';
import { getFeedbackPrompt } from '../prompts/feedbackPrompt';

// Audio decoding helpers
function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

interface AssessmentSessionProps {
  studentName: string;
  currentLevel: ELDLevel;
  roundNumber: number;
  lastRoundResult: RoundResult | null;
  onComplete: (result: any) => void;
  onEndSession: () => void;
}

export const AssessmentSession: React.FC<AssessmentSessionProps> = ({
  studentName,
  currentLevel,
  roundNumber,
  lastRoundResult,
  onComplete,
  onEndSession,
}) => {
  const [prompt, setPrompt] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageDescription, setImageDescription] = useState<string>('');
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isImageLoading, setIsImageLoading] = useState(false);
  const [isReviewingFeedback, setIsReviewingFeedback] = useState(false);
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [feedback, setFeedback] = useState('');
  const [lastEvaluation, setLastEvaluation] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  
  const [isCountingDown, setIsCountingDown] = useState(false);
  const [countdownValue, setCountdownValue] = useState(3);
  
  const [preFetchedNext, setPreFetchedNext] = useState<any>(null);

  const recognitionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const currentAudioBufferRef = useRef<AudioBuffer | null>(null);
  const activeSourceRef = useRef<AudioBufferSourceNode | null>(null);

  const playPromptAudio = async (buffer?: AudioBuffer) => {
    const audioBuffer = buffer || currentAudioBufferRef.current;
    if (!audioBuffer) return;
    
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }

    // Stop existing audio if any
    if (activeSourceRef.current) {
      try {
        activeSourceRef.current.stop();
      } catch (e) {
        // Source might already be stopped
      }
    }

    const source = audioContextRef.current.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(audioContextRef.current.destination);
    
    activeSourceRef.current = source;
    source.onended = () => {
      if (activeSourceRef.current === source) {
        activeSourceRef.current = null;
      }
    };

    source.start();
  };

  const generatePromptAudio = async (text: string) => {
    setIsAudioLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Say clearly: ${text}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
        },
      });
      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        if (!audioContextRef.current) {
          audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        }
        const buffer = await decodeAudioData(decodeBase64(base64Audio), audioContextRef.current, 24000, 1);
        currentAudioBufferRef.current = buffer;
        playPromptAudio(buffer);
      }
    } catch (err) {
      console.error("Audio failed", err);
    } finally {
      setIsAudioLoading(false);
    }
  };

  const preFetchNextRound = async (assessment: any) => {
    const nextRound = roundNumber + 1;
    if (nextRound > 5) return;
    
    const nextLevel = assessment.levelAchieved || currentLevel;
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      let nextImageUrl = imageUrl;
      let nextImageBase64 = imageUrl ? imageUrl.split(',')[1] : '';
      let nextDescription = imageDescription;

      // Logic: New image if round > 3. Rounds 1-3 share image.
      if (nextRound > 3) {
        const settings = ['a colorful city park', 'a busy elementary classroom', 'a fun school playground'];
        const chosenSetting = settings[Math.floor(Math.random() * settings.length)];
        
        const imgResponse = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: { parts: [{ text: `Vibrant digital art for children. No text. Subject: ${chosenSetting} with diverse kids.` }] },
          config: { imageConfig: { aspectRatio: "16:9" } }
        });

        const part = imgResponse.candidates?.[0]?.content?.parts.find(p => p.inlineData);
        if (part?.inlineData) {
          nextImageBase64 = part.inlineData.data;
          nextImageUrl = `data:image/png;base64,${nextImageBase64}`;
          
          const imagePart = { inlineData: { data: nextImageBase64, mimeType: 'image/png' } };
          const anaResponse = await ai.models.generateContent({
             model: 'gemini-3-flash-preview',
             contents: { parts: [imagePart, { text: getImageAnalyzerPrompt() }] }
          });
          nextDescription = anaResponse.text || '';
        }
      }

      const imagePart = { inlineData: { data: nextImageBase64, mimeType: 'image/png' } };
      const promptResponse = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: { parts: [imagePart, { text: getTaskGenerationPrompt(studentName, nextLevel) }] }
      });
      const nextPrompt = promptResponse.text || 'Describe what you see!';

      // Audio
      const audioResponse = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Say clearly: ${nextPrompt}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
        },
      });
      const base64Audio = audioResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      let nextAudioBuffer = null;
      
      if (base64Audio && audioContextRef.current) {
          nextAudioBuffer = await decodeAudioData(decodeBase64(base64Audio), audioContextRef.current, 24000, 1);
      }

      setPreFetchedNext({
        prompt: nextPrompt,
        image: nextImageUrl,
        description: nextDescription,
        audioBuffer: nextAudioBuffer
      });
    } catch (e) {
      console.error("Prefetch failed", e);
    }
  };

  const initializeRound = async () => {
    if (preFetchedNext) {
      setPrompt(preFetchedNext.prompt);
      setImageUrl(preFetchedNext.image);
      setImageDescription(preFetchedNext.description);
      
      if (preFetchedNext.audioBuffer) {
        currentAudioBufferRef.current = preFetchedNext.audioBuffer;
        playPromptAudio(preFetchedNext.audioBuffer);
      } else {
        generatePromptAudio(preFetchedNext.prompt);
      }
      
      setPreFetchedNext(null);
      setIsReviewingFeedback(false);
      setTranscript('');
      return;
    }

    setIsProcessing(true);
    setError(null);
    setIsReviewingFeedback(false);
    setTranscript('');

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      // Step 1: Handle Image Generation
      let currentImageBase64 = '';
      let currentImageUrl = '';

      if (roundNumber >= 1 && roundNumber <= 3 && lastRoundResult?.imageUrl) {
        // Reuse same image for rounds 1-3
        currentImageUrl = lastRoundResult.imageUrl;
        setImageUrl(currentImageUrl);
        currentImageBase64 = currentImageUrl.split(',')[1];
      } else {
        // Fresh Image
        setIsImageLoading(true);
        const settings = ['a colorful city park', 'a busy elementary classroom', 'a fun school playground'];
        const chosenSetting = settings[Math.floor(Math.random() * settings.length)];
        
        const imgResponse = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: { parts: [{ text: `Vibrant digital art for children. No text. Subject: ${chosenSetting} with diverse kids.` }] },
          config: { imageConfig: { aspectRatio: "16:9" } }
        });

        const part = imgResponse.candidates?.[0]?.content?.parts.find(p => p.inlineData);
        if (part?.inlineData) {
          currentImageBase64 = part.inlineData.data;
          currentImageUrl = `data:image/png;base64,${currentImageBase64}`;
          setImageUrl(currentImageUrl);
        }
        setIsImageLoading(false);
      }

      const imagePart = { inlineData: { data: currentImageBase64, mimeType: 'image/png' } };
      
      const [analyzerResponse, promptResponse] = await Promise.all([
        ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: { parts: [imagePart, { text: getImageAnalyzerPrompt() }] }
        }),
        ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: { parts: [imagePart, { text: getTaskGenerationPrompt(studentName, currentLevel) }] }
        })
      ]);

      const description = analyzerResponse.text || '';
      const finalPrompt = promptResponse.text || 'Describe what you see!';
      
      setImageDescription(description);
      setPrompt(finalPrompt);
      generatePromptAudio(finalPrompt);

    } catch (err) {
      setError("Trouble starting the task. Let's try again!");
    } finally {
      setIsProcessing(false);
    }
  };

  useEffect(() => {
    initializeRound();
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';
      recognitionRef.current.onresult = (event: any) => {
        let finalT = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) finalT += event.results[i][0].transcript;
        }
        setTranscript(prev => prev + finalT);
      };
      recognitionRef.current.onerror = () => setIsListening(false);
    }
    return () => {
      recognitionRef.current?.stop();
      if (activeSourceRef.current) {
        try { activeSourceRef.current.stop(); } catch(e) {}
      }
    };
  }, [roundNumber]);

  const toggleListening = () => {
    // STOP AUDIO IMMEDIATELY
    if (activeSourceRef.current) {
      try {
        activeSourceRef.current.stop();
      } catch (e) {
        // Audio might already be finished
      }
      activeSourceRef.current = null;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      setIsCountingDown(true);
      setCountdownValue(3);
      let val = 3;
      const t = setInterval(() => {
        val -= 1;
        if (val <= 0) {
          clearInterval(t);
          setIsCountingDown(false);
          setTranscript('');
          recognitionRef.current?.start();
          setIsListening(true);
        } else setCountdownValue(val);
      }, 800);
    }
  };

  const submitResponse = async () => {
    if (!transcript.trim()) return;
    setIsProcessing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const assessorResponse = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: getAssessmentPrompt(studentName, transcript, prompt, imageDescription, currentLevel),
        config: { responseMimeType: "application/json" }
      });
      const assessment = JSON.parse(assessorResponse.text || '{}');
      const feedbackResponse = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: getFeedbackPrompt(studentName, assessment)
      });
      const friendlyFeedback = feedbackResponse.text || 'Great job!';
      
      setFeedback(friendlyFeedback);
      setLastEvaluation({ ...assessment, feedback: friendlyFeedback });
      setIsReviewingFeedback(true);
      generatePromptAudio(friendlyFeedback);
      
      // Kick off prefetch for next round in background
      preFetchNextRound(assessment);

    } catch (err) {
      setError("Evaluator is busy! Let's try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleNextTask = () => {
    // STOP AUDIO IMMEDIATELY WHEN NEXT TASK IS CLICKED
    if (activeSourceRef.current) {
      try {
        activeSourceRef.current.stop();
      } catch (e) {
        // Audio might already be finished
      }
      activeSourceRef.current = null;
    }

    onComplete({
      prompt,
      transcript,
      imageUrl,
      evaluation: lastEvaluation,
      imageDescription
    });
  };

  const handleEndSession = () => {
    if (activeSourceRef.current) {
      try { activeSourceRef.current.stop(); } catch (e) {}
    }
    
    // If we have completed the current task (feedback received), save it!
    if (isReviewingFeedback && lastEvaluation) {
      onComplete({
        prompt,
        transcript,
        imageUrl,
        evaluation: lastEvaluation,
        imageDescription
      });
    }

    onEndSession();
  };

  return (
    <div className="w-full flex flex-col gap-6 animate-pop">
      <div className="bg-white rounded-[3rem] p-8 shadow-2xl border-t-8 border-blue-500 border-b-[12px] border-gray-100 relative overflow-hidden">
        <div className="flex justify-between items-center mb-6">
           <div className="bg-blue-600 text-white px-6 py-2 rounded-full text-lg font-black uppercase tracking-widest shadow-lg transform -rotate-2">
            Talk Task {roundNumber}
          </div>
          <div className="flex gap-2">
            {[1, 2, 3].map(i => (
              <Star key={i} size={24} className={`${i <= (lastEvaluation?.levelAchieved || 0) - 2 ? 'fill-yellow-400 text-yellow-500 animate-bounce' : 'text-gray-200'}`} />
            ))}
          </div>
        </div>

        {isProcessing && !prompt ? (
          <div className="flex flex-col items-center py-24 gap-6">
            <div className="relative">
              <Loader2 className="w-16 h-16 text-blue-500 animate-spin" />
              <Bot className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-blue-400" size={32} />
            </div>
            <p className="text-blue-900 text-xl font-black animate-pulse uppercase tracking-wider text-center">Talk-y is brainstorming...</p>
          </div>
        ) : !isReviewingFeedback ? (
          <div className="space-y-8">
            <div className="relative w-full aspect-video bg-blue-50 rounded-[2.5rem] overflow-hidden border-4 border-blue-100 shadow-inner flex items-center justify-center">
              {isImageLoading ? (
                <div className="flex flex-col items-center gap-3">
                   <div className="w-12 h-12 border-4 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-sm font-black text-blue-400 uppercase tracking-widest">Painting...</span>
                </div>
              ) : imageUrl ? (
                <img src={imageUrl} alt="Visual Task" className="w-full h-full object-cover animate-in fade-in duration-1000" />
              ) : (
                <div className="flex flex-col items-center gap-2 text-blue-200">
                  <ImageIcon size={64} />
                  <span className="text-sm font-black uppercase tracking-widest">Loading...</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-6 bg-gradient-to-r from-blue-50 to-transparent p-4 rounded-3xl group">
              <button 
                onClick={() => playPromptAudio()}
                disabled={isAudioLoading}
                className="w-16 h-16 rounded-[1.5rem] flex items-center justify-center shrink-0 shadow-xl transform transition-all active:scale-95 bg-blue-600 hover:bg-blue-500"
              >
                {isAudioLoading ? <Loader2 className="text-blue-400 animate-spin" size={32} /> : <Volume2 className="text-white w-9 h-9" />}
              </button>
              <div className="space-y-1 flex-1">
                <h3 className="text-xs font-black text-blue-400 uppercase tracking-widest">Talk-y says:</h3>
                <p className="text-2xl md:text-3xl font-black text-blue-900 leading-tight">"{prompt}"</p>
              </div>
            </div>

            <div className="relative bg-gray-50 rounded-[2.5rem] p-8 min-h-[160px] border-4 border-dashed border-gray-200 shadow-inner flex flex-col justify-between group overflow-hidden">
              {isCountingDown && (
                <div className="absolute inset-0 bg-blue-500/95 flex flex-col items-center justify-center z-20 animate-pop">
                  <div className="text-white text-9xl font-black drop-shadow-lg scale-150 animate-bounce mb-4">{countdownValue}</div>
                  <p className="text-white text-2xl font-black uppercase tracking-[0.2em]">{countdownValue === 1 ? "GO!" : "READY?"}</p>
                </div>
              )}
              <div className="space-y-3">
                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">Your Words:</h3>
                <p className={`text-xl md:text-2xl font-bold transition-colors ${transcript ? 'text-blue-900' : isListening ? 'text-green-500 animate-pulse' : 'text-gray-300 italic'}`}>
                  {transcript || (isListening ? "I'm listening! 🎤" : "Click start to talk!")}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-6 pt-4">
              <button onClick={toggleListening} disabled={isProcessing || isCountingDown} className={`flex-1 py-6 rounded-3xl font-black text-2xl shadow-xl active:translate-y-2 ${isListening ? 'bg-red-500 text-white' : 'bg-green-500 text-white'}`}>
                {isListening ? <><MicOff size={32} /> STOP</> : <><Mic size={32} /> START</>}
              </button>
              <button onClick={submitResponse} disabled={isListening || !transcript || isProcessing} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-6 rounded-3xl font-black text-2xl shadow-xl active:translate-y-2 transition-all">
                {isProcessing ? <Loader2 className="animate-spin mx-auto" /> : "DONE!"}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-10 py-6 animate-pop">
             <div className="text-center space-y-6">
              <div className="inline-block bg-blue-500 p-6 rounded-full animate-bounce shadow-xl ring-8 ring-blue-100 cursor-pointer" onClick={() => playPromptAudio()}>
                <Bot className="w-16 h-16 text-white" />
              </div>
              <h2 className="text-5xl font-black text-blue-900">{lastEvaluation?.safetyFlagged ? 'Let\'s Pause' : 'GREAT JOB!'}</h2>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-4 border-blue-200 rounded-[3rem] p-10 shadow-inner">
               <p className="text-3xl font-black text-blue-800 text-center">"{feedback}"</p>
            </div>
            <button onClick={handleNextTask} className="w-full bg-blue-600 text-white py-8 rounded-[2.5rem] font-black text-3xl shadow-xl">
              {roundNumber < 5 ? 'NEXT TASK' : 'SEE RESULTS'}
            </button>
          </div>
        )}
      </div>

      <button 
        onClick={handleEndSession}
        className="self-center group text-gray-400 hover:text-red-400 font-bold uppercase tracking-widest text-xs flex items-center gap-2 transition-colors py-2"
      >
        <div className="w-6 h-6 rounded-full border-2 border-current flex items-center justify-center group-hover:scale-110 transition-transform">
           <LogOut size={12} className="fill-current" />
        </div>
        End Adventure Early
      </button>
    </div>
  );
};
