'use client';

import React, { useState } from 'react';
import {
    AlertTriangle,
    BrainCircuit,
    CheckCircle2,
    Crosshair,
    Eye,
    Link as LinkIcon,
    Loader2,
    Lock,
    Search,
    ShieldAlert,
    Target as TargetIcon,
    Terminal,
    Zap
} from 'lucide-react';

export default function GhostBusterPage() {
    const [companyUrl, setCompanyUrl] = useState('');
    const [linkedinUrl, setLinkedinUrl] = useState('');
    const [transcript, setTranscript] = useState('');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);

    const handleAnalyze = async () => {
        setIsAnalyzing(true);
        setError(null);
        setResult(null);

        try {
            const res = await fetch('/api/ghost-buster', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ companyUrl, linkedinUrl, transcript })
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Analysis failed');
            setResult(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleCopyToSheets = async () => {
        if (!result) return;

        const d = result.decision;
        const topHook = d.bullseye_list?.[0]; // Prime talking point
        const secondaryHook = d.bullseye_list?.[1]; // Backup talking point

        // Style Constants (matching the user's Orange/Black theme)
        const HEADER_STYLE = "background-color: #ff9900; color: #000000; font-weight: bold; border: 1px solid #000;";
        const LABEL_STYLE = "background-color: #ff9900; color: #000000; border: 1px solid #000;";
        const DATA_STYLE = "background-color: #333333; color: #ffffff; border: 1px solid #000;";
        const SPACER_STYLE = "background-color: #000000; border: 1px solid #000;";

        // HTML Table Construction for Rich Copy (Colors!)
        // We build rows with explicit pairs: [Label, Data, IsHeader?]
        const rowData = [
            // Section 1: DC Info
            { label: "DC ID", val: "", isHeader: false },
            { label: "FTA Name", val: "Ghost Buster AI", isHeader: false },
            { label: "DC Created date", val: new Date().toLocaleDateString(), isHeader: false },
            { label: "DC start date", val: "", isHeader: false },
            { label: "Probability for DCC", val: `${d.prediction_score}%`, isHeader: false },
            { isSpacer: true },

            // Section 2: Week 1
            { label: "Week 1", val: "", isHeader: true },
            { label: "Bullseye Talking point", val: topHook?.talking_point || "N/A", isHeader: false },
            { label: "WIIFT", val: topHook?.wiift || "N/A", isHeader: false },
            // NEW ROW: Executed (was Status)
            { label: "Executed", val: "", isHeader: false },
            { label: "Probability for DCC", val: `${d.prediction_score}%`, isHeader: false },
            { label: "Rationale", val: d.coach_advice, isHeader: false },
            { isSpacer: true },

            // Section 3: 1 week prior
            { label: "1 week prior to DC", val: "", isHeader: true },
            { label: "Bullseye Talking point", val: secondaryHook?.talking_point || topHook?.talking_point || "N/A", isHeader: false },
            { label: "Details on BTP", val: secondaryHook?.evidence || topHook?.evidence || "N/A", isHeader: false },
            // NEW ROW: Executed (was Status)
            { label: "Executed", val: "", isHeader: false },
            { label: "Probability for DCC", val: `${d.prediction_score}%`, isHeader: false },
            { label: "Rationale", val: d.key_indicator, isHeader: false },
            { label: "Seller Intro done", val: "NO", isHeader: false },
            // NEW ROW: Executed (was WIIFT)
            { label: "Executed", val: "", isHeader: false }
        ];

        // Generator for HTML Table String
        const tableRows = rowData.map(r => {
            if (r.isSpacer) {
                return `<tr><td style="${SPACER_STYLE}"></td><td style="${SPACER_STYLE}"></td></tr>`;
            }
            if (r.isHeader) {
                return `<tr><td style="${HEADER_STYLE}">${r.label}</td><td style="${SPACER_STYLE}"></td></tr>`;
            }
            // Standard Row
            return `<tr>
                <td style="${LABEL_STYLE}">${r.label}</td>
                <td style="${DATA_STYLE}">${r.val}</td>
            </tr>`;
        }).join('');

        const htmlContent = `
            <table border="1" style="border-collapse: collapse; font-family: sans-serif;">
                ${tableRows}
            </table>
        `;

        try {
            // RICH TEXT COPY (HTML)
            const blob = new Blob([htmlContent], { type: "text/html" });
            const item = new ClipboardItem({ "text/html": blob });
            await navigator.clipboard.write([item]);

            window.open('https://sheet.new', '_blank');
        } catch (err) {
            console.error("HTML Copy failed, falling back to text", err);
            // Fallback: Plain Text TSV
            const tsv = rowData.map(r => {
                if (r.isSpacer) return "\t";
                return `${r.label}\t${r.val || ""}`;
            }).join('\n');
            await navigator.clipboard.writeText(tsv);
            window.open('https://sheet.new', '_blank');
        }
    };

    return (
        <div className="min-h-screen bg-black text-slate-200 p-8 font-sans selection:bg-indigo-500/30">
            <div className="max-w-4xl mx-auto space-y-8">

                {/* HEADLINE */}
                <div className="flex items-center gap-4 border-b border-indigo-500/20 pb-6">
                    <div className="p-3 bg-indigo-500/10 rounded-xl border border-indigo-500/20">
                        <BrainCircuit className="w-8 h-8 text-indigo-400" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-white tracking-tight uppercase">
                            Ghost<span className="text-indigo-500">-</span>Buster <span className="text-indigo-500/50">Engine</span>
                        </h1>
                        <p className="text-indigo-300/70 font-mono text-xs uppercase tracking-widest mt-1">
                            Zero-Hallucination Intelligence • Dual-Source Forensics
                        </p>
                    </div>
                </div>

                {/* INPUTS */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest">
                            Company Website (Deep Crawl)
                        </label>
                        <div className="relative group">
                            <input
                                type="text"
                                value={companyUrl}
                                onChange={(e) => setCompanyUrl(e.target.value)}
                                placeholder="https://company.com"
                                className="w-full bg-slate-900/50 border border-slate-700/50 rounded-lg p-4 pl-12 text-sm text-slate-200 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all outline-none"
                            />
                            <LinkIcon className="absolute left-4 top-4 w-5 h-5 text-slate-600 group-focus-within:text-indigo-400 transition-colors" />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest">
                            LinkedIn Profile (Sniper)
                        </label>
                        <div className="relative group">
                            <input
                                type="text"
                                value={linkedinUrl}
                                onChange={(e) => setLinkedinUrl(e.target.value)}
                                placeholder="https://linkedin.com/in/prospect"
                                className="w-full bg-slate-900/50 border border-slate-700/50 rounded-lg p-4 pl-12 text-sm text-slate-200 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all outline-none"
                            />
                            <LinkIcon className="absolute left-4 top-4 w-5 h-5 text-slate-600 group-focus-within:text-indigo-400 transition-colors" />
                        </div>
                    </div>

                    <div className="space-y-4 md:col-span-2">
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest text-indigo-400">
                            Transcript Context (Mandatory)
                        </label>
                        <div className="relative group">
                            <textarea
                                value={transcript}
                                onChange={(e) => setTranscript(e.target.value)}
                                placeholder="Paste the call transcript here. We need this to find 'Attendance Anchors'..."
                                className="w-full h-[120px] bg-slate-900/50 border border-slate-700/50 rounded-lg p-3 text-sm text-slate-200 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all outline-none resize-none"
                            />
                        </div>
                    </div>
                </div>

                <div className="flex justify-end">
                    <button
                        onClick={handleAnalyze}
                        disabled={(!companyUrl && !linkedinUrl) || !transcript || isAnalyzing}
                        className={`
                            px-8 py-3 rounded-lg font-bold text-sm tracking-wide transition-all
                            flex items-center gap-2
                            ${isAnalyzing
                                ? 'bg-indigo-500/10 text-indigo-300 cursor-not-allowed border border-indigo-500/20'
                                : 'bg-indigo-600 hover:bg-indigo-500 text-white hover:shadow-lg hover:shadow-indigo-500/20'}
                        `}
                    >
                        {isAnalyzing ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Running Dual-Source Forensics...
                            </>
                        ) : (
                            <>
                                <Search className="w-4 h-4" />
                                Run Audit
                            </>
                        )}
                    </button>
                </div>

                {/* ERROR DISPLAY */}
                {error && (
                    <div className="bg-rose-950/30 border border-rose-500/30 rounded-xl p-6 flex items-start gap-4">
                        <AlertTriangle className="w-6 h-6 text-rose-400 shrink-0" />
                        <div>
                            <h3 className="text-rose-400 font-bold mb-1">Analysis Failed</h3>
                            <p className="text-rose-200/70 text-sm font-mono">{error}</p>
                        </div>
                    </div>
                )}

                {/* RESULT DISPLAY */}
                {result && result.decision && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                        <div className="bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden backdrop-blur-xl">

                            {/* HEADER: C.A.L.M. SCOREBOARD */}
                            <div className="p-6 border-b border-indigo-500/20 bg-indigo-500/5 flex items-center justify-between">
                                <div>
                                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                        <Crosshair className="w-6 h-6 text-indigo-400" />
                                        C.A.L.M. Assessment
                                    </h2>
                                    <div className="flex items-center gap-4 mt-2">
                                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest border ${result.decision.calm_risk_level === 'Low' ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400' :
                                            result.decision.calm_risk_level === 'Medium' ? 'bg-amber-500/20 border-amber-500/30 text-amber-400' :
                                                'bg-rose-500/20 border-rose-500/30 text-rose-400'
                                            }`}>
                                            Risk Level: {result.decision.calm_risk_level}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-6">
                                    <div className="text-right">
                                        <div className={`text-3xl font-black ${result.decision.prediction_score >= 80 ? 'text-emerald-400' : result.decision.prediction_score >= 50 ? 'text-amber-400' : 'text-rose-400'}`}>
                                            {result.decision.prediction_score}/100
                                        </div>
                                        <div className="text-[10px] text-indigo-300/70 font-bold uppercase tracking-widest">Commitment Score</div>
                                    </div>
                                    <button
                                        onClick={handleCopyToSheets}
                                        className="h-10 px-4 rounded-lg font-bold text-xs uppercase tracking-wide bg-indigo-600 hover:bg-indigo-500 text-white transition-all shadow-lg shadow-indigo-500/20 flex items-center gap-2"
                                        title="Copy Vertical Data to Clipboard (for Google Sheets)"
                                    >
                                        <Zap className="w-4 h-4" /> Copy Vertical Sheet
                                    </button>
                                </div>
                            </div>

                            {/* KEY INDICATORS & ADVICE */}
                            <div className="grid grid-cols-1 md:grid-cols-2 border-b border-slate-800">
                                {/* Coach Advice */}
                                <div className="p-6 border-r border-slate-800/50">
                                    <div className="flex items-center gap-2 mb-3">
                                        <Zap className="w-4 h-4 text-amber-400" />
                                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Coach Advice</h3>
                                    </div>
                                    <p className="text-sm font-medium text-amber-100 bg-amber-500/10 p-4 rounded-lg border border-amber-500/20 border-l-4 border-l-amber-500">
                                        "{result.decision.coach_advice}"
                                    </p>
                                </div>

                                {/* Key Indicator */}
                                <div className="p-6">
                                    <div className="flex items-center gap-2 mb-3">
                                        <Eye className="w-4 h-4 text-indigo-400" />
                                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Key Signal Detected</h3>
                                    </div>
                                    <p className="text-sm text-slate-300 italic">
                                        "{result.decision.key_indicator}"
                                    </p>
                                </div>
                            </div>

                            {/* MAIN CONTENT GRID */}
                            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">

                                {/* LEFT COLUMN: STRATEGIC ANGLES */}
                                <div className="space-y-6">
                                    <div className="flex items-center gap-2">
                                        <TargetIcon className="w-4 h-4 text-indigo-400" />
                                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Bullseye Talking Points (Menu)</h3>
                                    </div>

                                    {/* Render Bullseye List */}
                                    <div className="space-y-3">
                                        {result.decision.bullseye_list && result.decision.bullseye_list.length > 0 ? (
                                            result.decision.bullseye_list.map((item: any, i: number) => (
                                                <div key={i} className="group relative bg-slate-900/40 border border-slate-700/50 hover:border-indigo-500/50 rounded-xl overflow-hidden transition-all">
                                                    {/* Card Header */}
                                                    <div className="bg-white/5 px-3 py-2 flex items-center justify-between border-b border-white/5">
                                                        <div className="flex items-center gap-2">
                                                            <span className={`text-[10px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded ${item.category === 'System Alert' ? 'bg-rose-500/20 text-rose-400' : 'bg-indigo-500/10 text-indigo-300'}`}>
                                                                {item.category}
                                                            </span>
                                                        </div>
                                                        <span className={`text-[10px] font-bold uppercase tracking-widest ${item.relevance === 'High' ? 'text-emerald-400' : 'text-slate-500'}`}>
                                                            {item.relevance}
                                                        </span>
                                                    </div>

                                                    {/* Script Content */}
                                                    <div className="p-4 relative">
                                                        <div className="text-[10px] font-mono text-indigo-400/50 uppercase mb-2 select-none flex items-center gap-1">
                                                            <Terminal className="w-3 h-3" /> Script Template
                                                        </div>
                                                        <p className="text-sm text-white font-medium leading-relaxed pl-3 border-l-2 border-indigo-500">
                                                            "{item.talking_point}"
                                                        </p>
                                                    </div>

                                                    {/* Context Footer */}
                                                    <div className="px-4 pb-3 pt-0">
                                                        <div className="flex items-start gap-2 bg-black/20 p-2 rounded text-xs text-amber-200/70">
                                                            <TargetIcon className="w-3 h-3 mt-0.5 text-amber-500 shrink-0" />
                                                            <span>{item.wiift}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="p-4 rounded-xl border border-dashed border-slate-700 bg-slate-800/20 text-center">
                                                <TargetIcon className="w-6 h-6 text-slate-600 mx-auto mb-2" />
                                                <p className="text-sm text-slate-500 font-medium">No Talking Points Found</p>
                                                <p className="text-xs text-slate-600 mt-1">Try adding more sources or a valid LinkedIn URL.</p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* RIGHT COLUMN: CONTEXT */}
                                <div className="space-y-6">

                                    {/* CORE BUSINESS */}
                                    <div>
                                        <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Core Business context</div>
                                        <div className="text-sm text-slate-300 leading-relaxed font-serif italic border-l-2 border-slate-700 pl-3">
                                            "{result.decision.core_business}"
                                        </div>
                                    </div>

                                </div>
                            </div>
                        </div>

                        {/* DEEP INTEL CARD (Main Intel) */}
                        <div className="mt-8 bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden backdrop-blur-xl">
                            <div className="p-6 border-b border-indigo-500/10 bg-indigo-500/5 flex items-center gap-3">
                                <Search className="w-5 h-5 text-indigo-400" />
                                <h2 className="text-lg font-bold text-white uppercase tracking-wide">Deep Intel & Tells</h2>
                                {result.decision.fiscal_year_end && (
                                    <span className="ml-auto px-3 py-1 bg-slate-800 rounded text-xs font-mono text-slate-400">
                                        FY End: {result.decision.fiscal_year_end}
                                    </span>
                                )}
                            </div>

                            <div className="p-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    {/* LEFT: SIGNALS */}
                                    <div className="space-y-6">
                                        {/* Financial Tells */}
                                        <div>
                                            <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Financial Tells</div>
                                            <div className="space-y-2">
                                                {result.decision.financial_tells?.map((tell: string, i: number) => (
                                                    <div key={i} className="flex items-start gap-2 text-sm text-slate-300">
                                                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                                                        {tell}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Competitors */}
                                        <div>
                                            <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Competitor Context</div>
                                            <div className="flex flex-wrap gap-2">
                                                {result.decision.competitor_context?.map((comp: string, i: number) => (
                                                    <span key={i} className="px-2 py-1 bg-slate-800 text-slate-400 rounded text-xs border border-slate-700">
                                                        {comp}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {/* RIGHT: SPECIFIC PAINS */}
                                    <div>
                                        <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Departmental Pains</div>
                                        <div className="grid grid-cols-1 gap-3">
                                            {/* AR */}
                                            <div className="p-3 bg-slate-800/40 rounded border border-slate-800 transition-all hover:bg-slate-800/60 hover:border-indigo-500/30">
                                                <div className="text-[10px] font-bold text-indigo-400 uppercase mb-1">Accounts Receivable</div>
                                                <p className="text-xs text-slate-300 leading-relaxed">{result.decision.pain_points?.ar || "N/A"}</p>
                                            </div>
                                            {/* AP */}
                                            <div className="p-3 bg-slate-800/40 rounded border border-slate-800 transition-all hover:bg-slate-800/60 hover:border-amber-500/30">
                                                <div className="text-[10px] font-bold text-amber-400 uppercase mb-1">Accounts Payable</div>
                                                <p className="text-xs text-slate-300 leading-relaxed">{result.decision.pain_points?.ap || "N/A"}</p>
                                            </div>
                                            {/* Integration */}
                                            <div className="p-3 bg-slate-800/40 rounded border border-slate-800 transition-all hover:bg-slate-800/60 hover:border-emerald-500/30">
                                                <div className="text-[10px] font-bold text-emerald-400 uppercase mb-1">Integration / ERP</div>
                                                <p className="text-xs text-slate-300 leading-relaxed">{result.decision.pain_points?.integration || "N/A"}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                )}
            </div>
        </div>
    );
}
