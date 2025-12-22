'use client';

import React, { useState } from 'react';
import {
    ShieldAlert,
    CheckCircle2,
    XCircle,
    AlertTriangle,
    BrainCircuit,
    ChevronDown,
    ChevronUp,
    Gavel,
    ScrollText,
    Siren,
    Target,
    Database,
    HelpCircle,
    FileSpreadsheet,
    Clock,
    UserX
} from 'lucide-react';
import { AntigravityAnalysis } from '@/lib/rubric';

// Re-export type for page usage
export type { AntigravityAnalysis };

export function Scorecard({ data }: { data: AntigravityAnalysis }) {
    const row = data.excel_row || {};
    const scope = data.smart_scope_analysis || {
        is_in_hurry: false,
        hurry_timestamp: null,
        scope_verdict: "Soft Brush-off (Recovered)",
        reasoning: "Analysis Truncated"
    };

    // Convert strings to numbers if needed, handling potential string formats like "[Number]" from prompt
    const parseScore = (val: string | number) => {
        if (typeof val === 'number') return val;
        if (typeof val === 'string') {
            const parsed = parseFloat(val.replace(/[\[\]]/g, ''));
            return isNaN(parsed) ? 0 : parsed;
        }
        return 0;
    };

    // ROBUST SCORING LOGIC
    // 1. Try explicit Total
    let totalScore = parseScore(row["Overall Call Score"]);

    // 2. Fallback: Sum from Excel Chapters if Total is 0
    if (totalScore === 0) {
        const c1 = parseScore(row["Chapter 1: Score"]);
        const c2 = parseScore(row["Chapter 2: Score"]);
        const c3 = parseScore(row["Chapter 3: Score"]);
        const c4 = parseScore(row["Chapter 4: Score"]);
        const sum = c1 + c2 + c3 + c4;
        if (sum > 0) totalScore = sum;
    }

    // 3. Ultimate Fallback: Sum from Forensic Chapter Audits
    if (totalScore === 0 && data.chapter_audits?.length > 0) {
        const forensicSum = data.chapter_audits.reduce((acc, curr) => acc + (curr.score || 0), 0);
        if (forensicSum > 0) totalScore = forensicSum;
    }
    const isMC = row["Call Outcome"]?.includes("Meaningful Conv.");

    // Trap Detection based on Excel Strings
    const trapPremature = row["CTA"]?.includes("Yes");
    const trapProbing = row["Generic"]?.includes("0-") || row["Domain Specific Questions"]?.includes("0-");
    const trapClarify = row["Clarifying Question_1"]?.includes("0-");
    const missScope = scope.scope_verdict === "Soft Brush-off (Scope Existed)";

    const hasTraps = trapPremature || trapClarify || missScope;

    return (
        <div className="space-y-8 max-w-5xl mx-auto animate-in fade-in duration-700 font-sans">

            {/* 1. AUDITOR HEADLINE */}
            <div className="bg-slate-900 border border-white/10 rounded-2xl p-8 shadow-xl relative overflow-hidden backdrop-blur-md">
                <div className="absolute top-0 right-0 p-4 opacity-5">
                    <Gavel className="w-32 h-32 text-indigo-500" />
                </div>

                <div className="relative z-10 flex flex-col md:flex-row gap-8 items-center">
                    <div className="flex flex-col items-center justify-center min-w-[140px]">
                        <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Audit Score</div>
                        <div className={`text-7xl font-black tracking-tighter ${getScoreColor(totalScore)}`}>
                            {totalScore.toFixed(2)}
                        </div>
                        <div className="text-sm text-slate-400 mt-1 uppercase font-medium">Out of 10.0</div>
                    </div>

                    <div className="flex-1 space-y-4 border-l border-white/10 pl-8">
                        <div className="flex items-center justify-between">
                            <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
                                <ShieldAlert className="w-6 h-6 text-indigo-400" />
                                Smart Auditor Report
                            </h2>
                            <div className={`px-3 py-1 rounded text-xs font-bold uppercase ${isMC ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}`}>
                                {isMC ? "Meaningful Conv." : "Non-Meaningful"}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <MetricBadge label="Disposition" value={row["Next Steps (Attempt)"] || "N/A"} />
                            <MetricBadge label="Scope Verdict" value={scope.scope_verdict} />
                        </div>

                        {/* Smart Scope Badge */}
                        {scope.is_in_hurry && (
                            <div className="flex items-center gap-2 text-xs text-amber-400 bg-amber-500/10 p-2 rounded border border-amber-500/20">
                                <Clock className="w-4 h-4" />
                                <span>Prospect detected "In a Hurry" at {scope.hurry_timestamp}</span>
                            </div>
                        )}
                        {!scope.is_in_hurry && scope.scope_verdict.includes("No Scope") && (
                            <div className="flex items-center gap-2 text-xs text-slate-400 bg-slate-500/10 p-2 rounded border border-slate-500/20">
                                <UserX className="w-4 h-4" />
                                <span>True No Scope Detected</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* 2. LOGIC TRAPS (If Detected) */}
            {hasTraps && (
                <div className="bg-rose-950/20 border border-rose-500/20 rounded-xl p-6 relative overflow-hidden animate-in slide-in-from-top-4 duration-500">
                    <div className="absolute top-0 left-0 w-1 h-full bg-rose-500/50" />
                    <h3 className="text-rose-400 font-bold mb-4 flex items-center gap-2 uppercase tracking-wide text-sm">
                        <Siren className="w-5 h-5 animate-pulse" /> Logic Traps Triggered
                    </h3>
                    <div className="space-y-3">
                        {trapPremature && <TrapAlert title="Premature CTA" desc="Requested meeting before establishing value (intro penalty)." fatal />}
                        {trapClarify && <TrapAlert title="Skipped Clarification" desc="Objection raised without clarifying question." />}
                        {missScope && <TrapAlert title="Missed Scope" desc={scope.reasoning} fatal />}
                    </div>
                </div>
            )}

            {/* 2.5 DATA CENTRIC PITCH ANALYSIS */}
            {data.data_centric_pitch_analysis && (
                <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 shadow-lg backdrop-blur-md">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-slate-100 flex items-center gap-2">
                            <Database className="w-5 h-5" /> Data Centric Pitch Scope
                        </h3>
                        <div className={`px-3 py-1 rounded text-xs font-bold uppercase border ${data.data_centric_pitch_analysis.status === "Done" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" :
                            data.data_centric_pitch_analysis.status === "No Scope" ? "bg-slate-500/10 text-slate-400 border-slate-500/20" :
                                "bg-rose-500/10 text-rose-400 border-rose-500/20"
                            }`}>
                            {data.data_centric_pitch_analysis.status}
                        </div>
                    </div>

                    <div className="space-y-3">
                        <p className="text-sm text-slate-300 bg-white/5 p-3 rounded-lg border border-white/5">
                            {data.data_centric_pitch_analysis.reasoning}
                        </p>
                        {data.data_centric_pitch_analysis.evidence_quote && (
                            <div className="flex gap-2 text-xs text-slate-500 italic px-2">
                                <ScrollText className="w-3 h-3 mt-0.5 flex-shrink-0" />
                                Evidence: "{data.data_centric_pitch_analysis.evidence_quote}"
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* 3. COACHING INSIGHTS (NEW) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in slide-in-from-bottom-4 duration-700 delay-150">
                {/* Improvement Areas */}
                <div className="bg-slate-900/80 border border-white/5 rounded-xl p-6">
                    <h3 className="text-lg font-bold text-rose-300 mb-4 flex items-center gap-2">
                        <Target className="w-5 h-5" /> Area for Improvement
                    </h3>
                    <div className="space-y-4">
                        {data.coaching_module?.areas_for_improvement?.length > 0 ? (
                            data.coaching_module.areas_for_improvement.map((item, idx) => (
                                <div key={idx} className="bg-rose-950/20 border-l-2 border-rose-500/50 pl-4 py-2">
                                    <div className="flex justify-between items-start">
                                        <div className="text-rose-200 font-bold text-sm uppercase tracking-wide mb-1">{item.area}</div>
                                        {item.timestamp && (
                                            <span className="text-[10px] font-mono text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded border border-rose-500/20">
                                                {item.timestamp}
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-slate-400 text-sm mb-2">{item.reasoning}</p>
                                    {item.evidence_quote && (
                                        <div className="text-xs text-rose-300/70 italic bg-black/20 p-2 rounded relative">
                                            <span className="opacity-50">"</span>{item.evidence_quote}<span className="opacity-50">"</span>
                                        </div>
                                    )}
                                </div>
                            ))
                        ) : (
                            <div className="text-slate-500 italic text-sm">No critical gaps identified. Excellent work!</div>
                        )}
                    </div>
                </div>

                {/* Path to 10 & Thinking */}
                <div className="space-y-6">
                    {/* Auditor Thinking */}
                    <div className="bg-indigo-900/40 border border-indigo-500/20 rounded-xl p-6 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                            <BrainCircuit className="w-24 h-24 text-indigo-400" />
                        </div>
                        <h3 className="text-lg font-bold text-indigo-300 mb-2 flex items-center gap-2 relative z-10">
                            <BrainCircuit className="w-5 h-5" /> Auditor's Thinking
                        </h3>
                        <p className="text-slate-300 text-sm leading-relaxed italic relative z-10">
                            "{data.coaching_module?.auditor_thought_process || "Analysis complete."}"
                        </p>
                    </div>

                    {/* Path to 10 */}
                    <div className="bg-indigo-950/20 border border-indigo-500/20 rounded-xl p-6">
                        <h3 className="text-lg font-bold text-emerald-300 mb-4 flex items-center gap-2">
                            <CheckCircle2 className="w-5 h-5" /> Path to 10/10
                        </h3>
                        <ul className="space-y-2">
                            {data.coaching_module?.path_to_10?.length > 0 ? (
                                data.coaching_module.path_to_10.map((step, idx) => (
                                    <li key={idx} className="flex gap-2 items-start text-sm text-indigo-200/80">
                                        <span className="text-emerald-500 font-bold mt-0.5">{idx + 1}.</span>
                                        <span>{step}</span>
                                    </li>
                                ))
                            ) : (
                                <div className="text-emerald-400/50 italic text-sm">Perfect score achieved!</div>
                            )}
                        </ul>

                        <div className="mt-6 pt-6 border-t border-white/5">
                            <h4 className="text-slate-400 font-bold text-xs uppercase tracking-widest mb-3">Detected Strengths</h4>
                            <div className="flex flex-wrap gap-2">
                                {data.coaching_module?.strengths?.map((str, i) => (
                                    <span key={i} className="px-2 py-1 bg-slate-700/50 border border-slate-600 rounded text-slate-300 text-xs">
                                        {str}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* 4. FORENSIC BREAKDOWN (CHAPTER AUDITS) */}
            <div className="space-y-4">
                <h3 className="text-lg font-bold text-white mb-4 ml-1 flex items-center gap-2">
                    <ScrollText className="w-5 h-5 text-indigo-400" /> Forensic Breakdown
                </h3>

                {data.chapter_audits && data.chapter_audits.length > 0 ? (
                    <div className="space-y-4">
                        {data.chapter_audits.map((chapter, index) => (
                            <div key={index} className="bg-slate-900/50 border border-white/5 rounded-xl p-5 hover:border-indigo-500/30 transition-colors">
                                <div className="flex justify-between items-start mb-3">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${chapter.score === chapter.max_score ? 'bg-emerald-500/20 text-emerald-400' :
                                            chapter.score === 0 ? 'bg-rose-500/20 text-rose-400' : 'bg-amber-500/20 text-amber-400'
                                            }`}>
                                            {index + 1}
                                        </div>
                                        <div>
                                            <h4 className="text-white font-bold text-sm tracking-wide">{chapter.chapter_name}</h4>
                                            <div className="flex items-center gap-2 mt-0.5">
                                                <span className={`text-xs font-mono font-bold ${chapter.score === chapter.max_score ? 'text-emerald-400' : 'text-rose-400'
                                                    }`}>
                                                    {chapter.score} / {chapter.max_score}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    {chapter.timestamp && (
                                        <div className="flex items-center gap-1 text-[10px] font-mono text-indigo-300 bg-indigo-500/10 px-2 py-1 rounded border border-indigo-500/20">
                                            <Clock className="w-3 h-3" />
                                            {chapter.timestamp}
                                        </div>
                                    )}
                                </div>

                                <div className="ml-11 space-y-3">
                                    <p className="text-slate-300 text-sm leading-relaxed border-l-2 border-indigo-500/30 pl-3">
                                        {chapter.reasoning}
                                    </p>
                                    {chapter.evidence_quote && (
                                        <div className="bg-black/20 rounded-lg p-3 text-xs text-slate-400 italic font-light relative group border border-white/5">
                                            <div className="flex gap-2">
                                                <Target className="w-3 h-3 text-emerald-500/50 mt-0.5 shrink-0" />
                                                <span>"{chapter.evidence_quote}"</span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-slate-500 italic text-sm p-4 text-center border border-white/5 rounded-xl">
                        Generating forensic timeline... (If this persists, check model output)
                    </div>
                )}
            </div>

            {/* 4. DETAILED DATA GRID (Replaces Excel Dump) */}
            <div className="bg-slate-900/50 border border-white/5 rounded-xl overflow-hidden animate-in fade-in duration-500">
                <div className="p-4 bg-white/5 font-bold text-slate-300 text-sm flex items-center gap-2 border-b border-white/5">
                    <Database className="w-4 h-4 text-indigo-400" /> Full Audit Log
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-white/5">
                    {Object.entries(row).map(([key, value], i) => {
                        // Skip internal or empty keys if needed
                        if (!value || value === "N/A" || key === "Unique_Key") return null;

                        return (
                            <div key={i} className="bg-slate-900/40 p-3 hover:bg-slate-800/60 transition-colors group">
                                <div className="text-[10px] text-slate-500 uppercase tracking-wider font-bold mb-1 truncate group-hover:text-indigo-400 transition-colors">
                                    {key}
                                </div>
                                <div className="text-xs text-slate-300 font-mono break-words leading-relaxed">
                                    {typeof value === 'string' && value.length > 50 ? (
                                        <span title={value}>{value.substring(0, 50)}...</span>
                                    ) : (
                                        String(value)
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

        </div>
    );
}


// --- Helper Components ---

function MetricBadge({ label, value }: { label: string; value: string }) {
    return (
        <div className="bg-white/5 p-3 rounded-lg border border-white/5 flex flex-col justify-center">
            <div className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-1">{label}</div>
            <div className="text-slate-200 font-medium truncate" title={value}>{value}</div>
        </div>
    );
}

function TrapAlert({ title, desc, fatal }: { title: string, desc: string, fatal?: boolean }) {
    return (
        <div className={`flex gap-4 items-start p-3 rounded-lg border ${fatal ? 'bg-red-500/10 border-red-500/30' : 'bg-rose-500/5 border-rose-500/10'}`}>
            <AlertTriangle className={`w-5 h-5 shrink-0 mt-0.5 ${fatal ? 'text-red-400' : 'text-rose-400'}`} />
            <div>
                <div className={`${fatal ? 'text-red-300' : 'text-rose-300'} font-bold text-sm block`}>{title}</div>
                <div className={`${fatal ? 'text-red-200/70' : 'text-rose-200/70'} text-sm leading-relaxed`}>{desc}</div>
            </div>
        </div>
    )
}

function ChapterRow({ title, score, max, reason }: { title: string, score: number, max: number, reason: string }) {
    const [isOpen, setIsOpen] = useState(true);

    const safeScore = score || 0;

    // Color Logic
    const pct = safeScore / max;
    let color = "text-emerald-400";
    if (pct < 0.5) color = "text-rose-400";
    else if (pct < 0.99) color = "text-amber-400";
    if (safeScore === 0) color = "text-rose-500";

    return (
        <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden group hover:border-white/20 transition-all">
            <div
                className="p-5 flex items-center justify-between cursor-pointer"
                onClick={() => setIsOpen(!isOpen)}
            >
                <div className="flex items-center gap-4">
                    {pct >= 0.9 ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> :
                        pct === 0 ? <XCircle className="w-5 h-5 text-rose-500" /> :
                            <HelpCircle className="w-5 h-5 text-amber-500" />}
                    <h4 className="font-bold text-slate-200 text-lg">{title}</h4>
                </div>

                <div className="flex items-center gap-6">
                    <div className="text-right">
                        <span className={`block text-2xl font-black font-mono ${color}`}>
                            {safeScore.toFixed(2)}
                        </span>
                        <span className="text-[10px] text-slate-500 uppercase tracking-wider block -mt-1">
                            Max {max.toFixed(1)}
                        </span>
                    </div>
                    {isOpen ? <ChevronUp className="w-5 h-5 text-slate-500" /> : <ChevronDown className="w-5 h-5 text-slate-500" />}
                </div>
            </div>

            {isOpen && (
                <div className="bg-black/20 border-t border-white/5 p-5 animate-in slide-in-from-top-2 duration-300">
                    <div className="flex gap-3">
                        <BrainCircuit className="w-5 h-5 text-indigo-500 shrink-0" />
                        <p className="text-slate-300 text-sm leading-relaxed font-light">
                            {reason}
                        </p>
                    </div>
                </div>
            )}
        </div>
    )
}

function getScoreColor(score: number): string {
    if (score >= 8.5) return "text-emerald-400";
    if (score >= 6.0) return "text-amber-400";
    return "text-rose-500";
}
