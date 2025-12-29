'use client';

import React, { useState } from 'react';
import { Mic, Upload, Activity, Building, Building2 } from 'lucide-react';
import { Scorecard, AntigravityAnalysis } from '@/components/Scorecard';
import { FileUploader } from '@/components/FileUploader';
import { LiveCoach } from '@/components/LiveCoach';
import { GhostBuster } from '@/components/GhostBuster';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'live' | 'upload' | 'ghost'>('upload');
  const [segment, setSegment] = useState<'enterprise' | 'midmarket'>('enterprise');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AntigravityAnalysis | null>(null);

  const handleFileUpload = async (file: File) => {
    setIsAnalyzing(true);
    setAnalysisResult(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('segment', segment);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      if (data.error) throw new Error(data.error);

      setAnalysisResult(data);
    } catch (error: any) {
      console.error(error);
      alert('Analysis failed: ' + error.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-indigo-500/30">

      {/* Header */}
      <header className="border-b border-white/10 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <h1 className="font-bold text-lg tracking-tight text-slate-100">
              dotONE <span className="text-indigo-400 font-light">Athena</span>
            </h1>
          </div>

          {/* Segment Toggle */}
          <div className="flex bg-black/20 p-1 rounded-lg border border-white/5">
            <button
              onClick={() => setSegment('enterprise')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${segment === 'enterprise' ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
            >
              <Building2 className="w-3 h-3" />
              Enterprise
            </button>
            <button
              onClick={() => setSegment('midmarket')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${segment === 'midmarket' ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
            >
              <Building className="w-3 h-3" />
              Mid-Market
            </button>
          </div>

          <nav className="flex gap-1 bg-white/5 p-1 rounded-lg border border-white/5">
            <button
              onClick={() => setActiveTab('upload')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'upload' ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Forensic Lab
            </button>
            <button
              onClick={() => setActiveTab('live')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'live' ? 'bg-indigo-500 text-white' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Live Coach
            </button>
            <button
              onClick={() => setActiveTab('ghost')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'ghost' ? 'bg-orange-500 text-black shadow-lg shadow-orange-500/20' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Ghost Buster
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-12">

        {activeTab === 'upload' && (
          <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="text-center space-y-4">
              <h2 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-200 via-white to-indigo-200 pb-2">
                Athena Forensic Lab
              </h2>
              <p className="text-slate-400 max-w-2xl mx-auto text-lg leading-relaxed">
                Upload your sales calls (Audio or PDF). <span className="text-indigo-400 font-semibold">Athena</span> will deconstruct them against the <span className="text-white font-medium">dotONE {segment === 'enterprise' ? 'Enterprise' : 'Midmarket'}</span> methodology.
              </p>
            </div>

            <div className="max-w-2xl mx-auto">
              <FileUploader onUpload={handleFileUpload} isAnalyzing={isAnalyzing} />
            </div>

            {analysisResult && (
              <div className="pt-8 border-t border-white/10">
                <Scorecard data={analysisResult} />
              </div>
            )}
          </div>
        )}

        {activeTab === 'live' && (
          <LiveCoach />
        )}

        {activeTab === 'ghost' && (
          <GhostBuster />
        )}

      </div>
    </main>
  );
}
