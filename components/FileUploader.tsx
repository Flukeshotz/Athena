'use client';

import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileAudio, FileText, Loader2, ClipboardType } from 'lucide-react';

interface FileUploaderProps {
    onUpload: (file: File) => Promise<void>;
    isAnalyzing: boolean;
}

export function FileUploader({ onUpload, isAnalyzing }: FileUploaderProps) {
    const [activeMode, setActiveMode] = useState<'upload' | 'paste'>('upload');
    const [textInput, setTextInput] = useState('');

    const onDrop = useCallback((acceptedFiles: File[]) => {
        if (acceptedFiles?.length > 0) {
            onUpload(acceptedFiles[0]);
        }
    }, [onUpload]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'application/pdf': ['.pdf'],
            'audio/*': ['.mp3', '.wav', '.m4a'],
            'text/plain': ['.txt']
        },
        maxFiles: 1,
        disabled: isAnalyzing
    });

    const handleTextSubmit = () => {
        if (!textInput.trim()) return;
        // Create a virtual file from the text
        const blob = new Blob([textInput], { type: 'text/plain' });
        const file = new File([blob], "direct_paste_transcript.txt", { type: 'text/plain' });
        onUpload(file);
    };

    return (
        <div className="w-full">
            {/* Toggle Modes */}
            <div className="flex justify-center mb-6">
                <div className="bg-white/5 p-1 rounded-lg inline-flex border border-white/10">
                    <button
                        onClick={() => setActiveMode('upload')}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${activeMode === 'upload' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                    >
                        <Upload className="w-4 h-4" />
                        Upload File
                    </button>
                    <button
                        onClick={() => setActiveMode('paste')}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${activeMode === 'paste' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                    >
                        <ClipboardType className="w-4 h-4" />
                        Direct Paste
                    </button>
                </div>
            </div>

            {activeMode === 'upload' ? (
                <div
                    {...getRootProps()}
                    className={`relative border-2 border-dashed rounded-3xl p-12 transition-all duration-300 cursor-pointer text-center
                ${isDragActive ? 'border-indigo-400 bg-indigo-400/10 scale-[1.02]' : 'border-white/10 hover:border-white/20 hover:bg-white/5'}
                ${isAnalyzing ? 'opacity-50 cursor-not-allowed' : ''}
                `}
                >
                    <input {...getInputProps()} />

                    <div className="flex flex-col items-center gap-4">
                        {isAnalyzing ? (
                            <>
                                <div className="w-16 h-16 rounded-full bg-indigo-500/20 flex items-center justify-center animate-spin">
                                    <Loader2 className="w-8 h-8 text-indigo-400" />
                                </div>
                                <div className="space-y-1">
                                    <h3 className="text-xl font-semibold text-indigo-400">Athena is Thinking...</h3>
                                    <p className="text-slate-400">Analyzing STRAP, Data Centric Pitch, and DCR adherence</p>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mb-2 shadow-lg group-hover:scale-110 transition-transform duration-300">
                                    <div className="absolute inset-0 bg-indigo-500/20 rounded-full blur-xl group-hover:bg-indigo-500/30 transition-all" />
                                    <Upload className="w-8 h-8 text-indigo-400 relative z-10" />
                                </div>
                                <div className="space-y-2">
                                    <h3 className="text-xl font-semibold text-slate-200">
                                        {isDragActive ? 'Drop to Audit' : 'Drag & Drop Transcript'}
                                    </h3>
                                    <p className="text-sm text-slate-500 max-w-xs mx-auto">
                                        Supports <span className="text-slate-300 font-mono">.mp3</span>, <span className="text-slate-300 font-mono">.pdf</span>, <span className="text-slate-300 font-mono">.txt</span>
                                    </p>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            ) : (
                <div className={`space-y-4 ${isAnalyzing ? 'opacity-50 pointer-events-none' : ''}`}>
                    <div className="relative">
                        <textarea
                            className="w-full h-64 bg-slate-900/50 border border-white/10 rounded-2xl p-6 text-slate-300 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none font-mono text-sm leading-relaxed"
                            placeholder="[12:00] Rep: Good morning... (Paste generic transcript here)"
                            value={textInput}
                            onChange={(e) => setTextInput(e.target.value)}
                        />
                        <div className="absolute bottom-4 right-4 text-xs text-slate-500">
                            {textInput.length} chars
                        </div>
                    </div>

                    <button
                        onClick={handleTextSubmit}
                        disabled={!textInput.trim() || isAnalyzing}
                        className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-medium py-4 rounded-xl shadow-lg shadow-indigo-500/20 transition-all flex items-center justify-center gap-2"
                    >
                        {isAnalyzing ? (
                            <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                Running Forensics...
                            </>
                        ) : (
                            <>
                                <BrainCircuit className="w-5 h-5" />
                                Run Athena Analysis
                            </>
                        )}
                    </button>
                </div>
            )}

        </div>
    );
}

// Helper icons needed since I removed some imports or need new ones
import { BrainCircuit } from 'lucide-react';
