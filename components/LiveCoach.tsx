'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Settings2, PlayCircle, AlertOctagon } from 'lucide-react';
import { SignalProcessor, SignalMetrics } from '@/lib/signal-processing';
import { HeadsUpDisplay } from './HeadsUpDisplay';

export function LiveCoach() {
    const [isListening, setIsListening] = useState(false);
    const [metrics, setMetrics] = useState<SignalMetrics>({
        pitch: 0, volumeDb: -100, wpm: 0,
        isMonotone: false, isLoud: false, isQuiet: true
    });
    const [semanticAlerts, setSemanticAlerts] = useState<string[]>([]);

    // Refs
    const processorRef = useRef<SignalProcessor | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    // Initialize Processor (Lazy Load AudioContext)
    const toggleListening = async () => {
        if (isListening) {
            // Stop
            processorRef.current?.stop();
            streamRef.current?.getTracks().forEach(t => t.stop());
            if (intervalRef.current) clearInterval(intervalRef.current);
            setIsListening(false);
            setMetrics({ pitch: 0, volumeDb: -100, wpm: 0, isMonotone: false, isLoud: false, isQuiet: true });
        } else {
            // Start
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                streamRef.current = stream;

                const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
                const audioCtx = new AudioContextClass();

                const processor = new SignalProcessor(audioCtx);
                processor.start(stream);
                processorRef.current = processor;

                // Poll Metrics 20fps
                intervalRef.current = setInterval(() => {
                    const m = processor.getMetrics();
                    setMetrics(m);

                    // Simple simulated semantic alert for demo until Gemini WS connected
                    if (Math.random() > 0.995) {
                        const mockTips = [
                            "Athena: Good energy, but slow down slightly.",
                            "Athena: You interrupted the prospect. Pause.",
                            "Athena: Use a 'Level 3' probing question now."
                        ];
                        setSemanticAlerts(prev => [...prev.slice(-2), mockTips[Math.floor(Math.random() * mockTips.length)]]);
                    }

                }, 50);

                setIsListening(true);
            } catch (err) {
                console.error("Mic Access Denied", err);
                alert("Athena needs microphone access to coach you.");
            }
        }
    };

    // Cleanup
    useEffect(() => {
        return () => {
            processorRef.current?.stop();
            streamRef.current?.getTracks().forEach(t => t.stop());
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, []);

    return (
        <div className="w-full max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">

            <div className="text-center space-y-4">
                <h2 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-200 via-white to-indigo-200 pb-2">
                    Athena Live Coach
                </h2>
                <p className="text-slate-400 max-w-2xl mx-auto text-lg leading-relaxed">
                    Real-time behavioral feedback. Monitoring <span className="text-indigo-400 font-semibold">Pitch, Pace, and Tone</span>.
                </p>
            </div>

            {/* Control Deck */}
            <div className="flex justify-center">
                <button
                    onClick={toggleListening}
                    className={`
                        relative group px-8 py-4 rounded-full font-bold text-lg flex items-center gap-3 transition-all duration-300
                        ${isListening
                            ? 'bg-rose-500/10 text-rose-400 border border-rose-500/50 hover:bg-rose-500/20'
                            : 'bg-indigo-600/90 text-white shadow-[0_0_40px_rgba(79,70,229,0.4)] hover:shadow-[0_0_60px_rgba(79,70,229,0.6)] hover:scale-105'
                        }
                    `}
                >
                    {isListening ? (
                        <>
                            <div className="absolute inset-0 rounded-full border border-rose-500 animate-ping opacity-20" />
                            <MicOff className="w-6 h-6" /> Stop Coaching
                        </>
                    ) : (
                        <>
                            <Mic className="w-6 h-6" /> Activate Athena
                        </>
                    )}
                </button>
            </div>

            {/* Heads Up Display */}
            {isListening ? (
                <div className="transform transition-all duration-500 scale-100 opacity-100">
                    <HeadsUpDisplay
                        metrics={metrics}
                        isListening={isListening}
                        semanticAlerts={semanticAlerts}
                    />
                </div>
            ) : (
                <div className="bg-white/5 border border-white/10 rounded-2xl p-12 text-center backdrop-blur-sm opacity-50 scale-95 transform transition-all duration-500">
                    <div className="w-16 h-16 rounded-full bg-indigo-500/20 flex items-center justify-center mx-auto mb-4">
                        <AlertOctagon className="w-8 h-8 text-indigo-400" />
                    </div>
                    <h3 className="text-slate-300 font-semibold mb-2">Systems Offline</h3>
                    <p className="text-sm text-slate-500">Activate Athena to begin signal processing.</p>
                </div>
            )}

            {/* Diagnostics / Debug (Optional) */}
            <div className="grid grid-cols-3 gap-4 text-center text-[10px] text-slate-600 font-mono mt-12 opacity-50">
                <div>Meyda Processor: {processorRef.current ? 'Ready' : 'Standby'}</div>
                <div>Gemini Link: Disconnected (Stub)</div>
                <div>AudioCtx: {isListening ? 'Running' : 'Suspended'}</div>
            </div>

        </div>
    );
}
