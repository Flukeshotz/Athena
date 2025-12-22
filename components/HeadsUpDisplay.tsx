'use client';

import React, { useEffect, useRef } from 'react';
import { Activity, Mic, Zap, BarChart3, AlertTriangle, Wind } from 'lucide-react';
import { SignalMetrics } from '@/lib/signal-processing';

interface HeadsUpDisplayProps {
    metrics: SignalMetrics;
    isListening: boolean;
    semanticAlerts: string[]; // From Gemini
}

export function HeadsUpDisplay({ metrics, isListening, semanticAlerts }: HeadsUpDisplayProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    // 1. Draw Waveform (Simulated for this MVP, would connect to AnalyserNode in real usage)
    // Since metrics are just scalars, we'll draw a synthesized wave based on Volume
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationId: number;
        let phase = 0;

        const draw = () => {
            if (!isListening) return;

            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.lineWidth = 2;
            ctx.strokeStyle = '#818cf8'; // Indigo-400

            ctx.beginPath();
            const width = canvas.width;
            const height = canvas.height;
            const amplitude = Math.max(0, (metrics.volumeDb + 100) / 2); // Normalize roughly 0-50

            ctx.moveTo(0, height / 2);
            for (let x = 0; x < width; x++) {
                const y = height / 2 + Math.sin(x * 0.05 + phase) * amplitude * Math.sin(x * 0.01);
                ctx.lineTo(x, y);
            }
            ctx.stroke();

            phase += 0.2;
            animationId = requestAnimationFrame(draw);
        };
        draw();
        return () => cancelAnimationFrame(animationId);
    }, [isListening, metrics.volumeDb]);

    return (
        <div className="bg-slate-900 border border-indigo-500/30 rounded-2xl p-6 shadow-2xl relative overflow-hidden backdrop-blur-xl">
            {/* Background Grid */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:20px_20px]" />

            {/* Header */}
            <div className="flex justify-between items-center mb-6 relative z-10">
                <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${isListening ? 'bg-red-500 animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.5)]' : 'bg-slate-600'}`} />
                    <span className="font-mono text-xs text-slate-400 uppercase tracking-widest">
                        {isListening ? 'LIVE SIGNAL STREAM' : 'OFFLINE'}
                    </span>
                </div>
                <div className="flex gap-2">
                    {metrics.isMonotone && (
                        <span className="px-2 py-1 bg-amber-500/20 text-amber-300 text-xs font-bold rounded animate-pulse flex items-center gap-1 border border-amber-500/30">
                            <Activity className="w-3 h-3" /> MONOTONE
                        </span>
                    )}
                </div>
            </div>

            {/* Main Visualizer Grid */}
            <div className="grid grid-cols-4 gap-4 relative z-10 h-32">

                {/* 1. Volume Meter (Vertical) */}
                <div className="col-span-1 bg-black/20 rounded-lg p-2 flex flex-col justify-end items-center border border-white/5 relative">
                    <span className="text-[10px] text-slate-500 absolute top-2 uppercase">Energy</span>
                    <div className="w-full flex gap-1 h-20 items-end justify-center">
                        <div className="w-2 bg-indigo-500/20 rounded-t-sm overflow-hidden h-full relative">
                            <div
                                className="absolute bottom-0 w-full bg-indigo-400 transition-all duration-100"
                                style={{ height: `${Math.min(100, Math.max(0, metrics.volumeDb + 100))}%` }}
                            />
                        </div>
                    </div>
                    <span className="font-mono text-xs text-indigo-300 mt-2">{metrics.volumeDb} dB</span>
                </div>

                {/* 2. Waveform Canvas */}
                <div className="col-span-2 bg-black/40 rounded-lg border border-white/10 relative overflow-hidden flex items-center justify-center">
                    <canvas ref={canvasRef} width={200} height={100} className="w-full h-full" />
                    {!isListening && (
                        <div className="absolute inset-0 flex items-center justify-center text-slate-600">
                            <Activity className="w-8 h-8 opacity-20" />
                        </div>
                    )}
                </div>

                {/* 3. Pace (WPM) Meter */}
                <div className="col-span-1 bg-black/20 rounded-lg p-2 flex flex-col justify-between items-center border border-white/5">
                    <span className="text-[10px] text-slate-500 uppercase flex items-center gap-1">
                        <Wind className="w-3 h-3" /> Pace
                    </span>

                    <div className="relative w-16 h-16 flex items-center justify-center">
                        <svg className="w-full h-full transform -rotate-90">
                            <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="4" fill="transparent" className="text-slate-800" />
                            <circle
                                cx="32" cy="32" r="28"
                                stroke="currentColor" strokeWidth="4" fill="transparent"
                                className={`${metrics.wpm > 160 ? 'text-rose-400' : 'text-emerald-400'} transition-all duration-300`}
                                strokeDasharray={175}
                                strokeDashoffset={175 - (175 * Math.min(200, metrics.wpm) / 200)}
                            />
                        </svg>
                        <span className="absolute text-xl font-bold text-white">{metrics.wpm}</span>
                    </div>

                    <span className="text-[10px] text-slate-400">Target: 140</span>
                </div>
            </div>

            {/* Semantic Alerts (Toast Area) */}
            <div className="mt-4 h-12 relative">
                {semanticAlerts.length > 0 ? (
                    <div className="absolute inset-0 bg-indigo-900/40 border border-indigo-500/50 rounded-lg flex items-center px-4 gap-3 animate-in slide-in-from-bottom-2">
                        <Zap className="w-4 h-4 text-indigo-400 fill-indigo-400" />
                        <span className="text-sm text-indigo-100 font-medium truncate">
                            {semanticAlerts[semanticAlerts.length - 1]}
                        </span>
                    </div>
                ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-slate-600 text-xs italic border border-white/5 rounded-lg border-dashed">
                        Athena is listening for coaching opportunities...
                    </div>
                )}
            </div>

        </div>
    );
}
