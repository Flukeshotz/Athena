'use client';

import React, { useState } from 'react';
import { Target, Search, Calendar, CheckCircle2, AlertCircle, Clock, Activity, Copy, Flame, AlertTriangle, Globe, Quote, DollarSign, Briefcase, Terminal, Lightbulb } from 'lucide-react';
import { GhostBusterRequest, CALMInputs } from '@/lib/ghost-buster-logic';

export function GhostBuster() {
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);

    // Simplified Form State - Only 3 inputs
    const [formData, setFormData] = useState({
        companyUrl: '',
        linkedinUrl: '',
        transcript: '',
    });

    const [calm, setCalm] = useState<CALMInputs>({
        calendarCompliance: false,
        activityVariance: false,
        latencyOfResponse: false,
        microCommitments: false,
    });

    // Helpers to derive context from URLs logic
    const deriveContext = () => {
        let derivedCompany = 'Target Company';
        let derivedProspect = 'Prospect';

        try {
            if (formData.companyUrl) {
                const url = new URL(formData.companyUrl);
                derivedCompany = url.hostname.replace('www.', '').split('.')[0];
                derivedCompany = derivedCompany.charAt(0).toUpperCase() + derivedCompany.slice(1);
            }
            if (formData.linkedinUrl) {
                const parts = formData.linkedinUrl.split('/in/');
                if (parts.length > 1) {
                    const namePart = parts[1].split('/')[0]; // simple extraction
                    derivedProspect = namePart.split('-').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' ');
                }
            }
        } catch (e) {
            // Fallback if URL parsing fails
        }
        return { derivedCompany, derivedProspect };
    };

    const handleRun = async () => {
        setLoading(true);
        try {
            const { derivedCompany, derivedProspect } = deriveContext();

            const payload: GhostBusterRequest = {
                prospectName: derivedProspect,
                companyName: derivedCompany,
                meetingDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // Default: +1 week
                companyUrl: formData.companyUrl,
                linkedinUrl: formData.linkedinUrl,
                transcript: formData.transcript,
                calmInputs: calm, // Will be overridden by backend analysis
            };

            const res = await fetch('/api/ghost-buster', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            const data = await res.json();
            setResult(data);

            // Auto-update UI C.A.L.M toggles - Visual feedback for the user
            if (data.dossier?.calm_analysis) {
                setCalm(prev => ({
                    ...prev,
                    calendarCompliance: data.dossier.calm_analysis.calendarCompliance,
                    activityVariance: data.dossier.calm_analysis.activityVariance,
                    latencyOfResponse: data.dossier.calm_analysis.latencyOfResponse,
                    microCommitments: data.dossier.calm_analysis.microCommitments
                }));
            }
        } catch (e) {
            console.error(e);
            alert('Error running Ghost Buster');
        } finally {
            setLoading(false);
        }
    };

    const handleCopyToSheet = () => {
        if (!result) return;

        // Detailed HTML Table including Deep Intel
        const html = `
        <table border="1" style="border-collapse: collapse; font-family: Arial, sans-serif; font-size: 14px; width: 100%;">
            <!-- Header -->
            <tr>
                <td style="background-color: #ff6600; color: black; font-weight: bold; padding: 5px; border: 1px solid #444;">DC ID</td>
                <td style="background-color: black; color: white; padding: 5px; border: 1px solid #444;">REQ-2025-X99</td>
            </tr>
            <tr>
                <td style="background-color: #ff6600; color: black; font-weight: bold; padding: 5px; border: 1px solid #444;">FTA Name</td>
                <td style="background-color: black; color: white; padding: 5px; border: 1px solid #444;">Ghost Buster AI</td>
            </tr>
             <tr>
                <td style="background-color: #ff6600; color: black; font-weight: bold; padding: 5px; border: 1px solid #444;">DC Created date</td>
                <td style="background-color: black; color: white; padding: 5px; border: 1px solid #444;">${new Date().toLocaleDateString()}</td>
            </tr>
            <tr>
                <td style="background-color: #ff6600; color: black; font-weight: bold; padding: 5px; border: 1px solid #444;">DC start date</td>
                <td style="background-color: black; color: white; padding: 5px; border: 1px solid #444;"></td>
            </tr>
            <tr>
                <td style="background-color: #ff6600; color: black; font-weight: bold; padding: 5px; border: 1px solid #444;">Probability for DCC</td>
                <td style="background-color: black; color: white; padding: 5px; font-weight: bold; text-align: right; border: 1px solid #444;">${result.score}%</td>
            </tr>

            <!-- Spacer -->
            <tr style="height: 10px; background-color: black;"><td colspan="2" style="background-color: black; border: 1px solid #444;"></td></tr>

            <!-- Week 1 -->
            <tr>
                <td style="background-color: #ff9933; color: black; font-weight: bold; padding: 5px; border: 1px solid #444;">Week 1</td>
                <td style="background-color: black; color: white; border: 1px solid #444;"></td>
            </tr>
            <tr>
                <td style="background-color: #ff9933; color: black; padding: 5px; vertical-align: top; border: 1px solid #444;">Bullseye Talking point</td>
                <td style="background-color: black; color: white; padding: 5px; border: 1px solid #444;">${result.dossier.phase1.bullseye_talking_point}</td>
            </tr>
            <tr>
                <td style="background-color: #ff9933; color: black; padding: 5px; vertical-align: top; border: 1px solid #444;">WIIFT</td>
                <td style="background-color: black; color: white; padding: 5px; border: 1px solid #444;">${result.dossier.phase1.wiift}</td>
            </tr>
             <tr>
                <td style="background-color: #ff9933; color: black; padding: 5px; vertical-align: top; border: 1px solid #444;">Status</td>
                <td style="background-color: black; color: white; padding: 5px; border: 1px solid #444;">${result.dossier.phase1.status}</td>
            </tr>
            <tr>
                <td style="background-color: #ff9933; color: black; font-weight: bold; padding: 5px; border: 1px solid #444;">Probability for DCC</td>
                <td style="background-color: black; color: white; padding: 5px; font-weight: bold; text-align: right; border: 1px solid #444;">${result.score}%</td>
            </tr>
             <tr>
                <td style="background-color: #ff9933; color: black; font-weight: bold; padding: 5px; vertical-align: top; border: 1px solid #444;">Rationale</td>
                <td style="background-color: black; color: white; padding: 5px; border: 1px solid #444;">Encourage the prospect to open their calendar and confirm the date and time during the call to increase commitment.</td>
            </tr>

            <!-- Spacer -->
            <tr style="height: 10px; background-color: black;"><td colspan="2" style="background-color: black; border: 1px solid #444;"></td></tr>

            <!-- 1 Week Prior -->
             <tr>
                <td style="background-color: #ff9933; color: black; font-weight: bold; padding: 5px; border: 1px solid #444;">1 week prior to DC</td>
                <td style="background-color: black; color: white; border: 1px solid #444;"></td>
            </tr>
             <tr>
                <td style="background-color: #ff9933; color: black; padding: 5px; vertical-align: top; border: 1px solid #444;">Bullseye Talking point</td>
                <td style="background-color: black; color: white; padding: 5px; border: 1px solid #444;">${result.dossier.phase2.bullseye_talking_point}</td>
            </tr>
            <tr>
                <td style="background-color: #ff9933; color: black; padding: 5px; vertical-align: top; border: 1px solid #444;">Details on BTP</td>
                 <td style="background-color: black; color: white; padding: 5px; border: 1px solid #444;">${result.dossier.phase2.details}</td>
            </tr>
            <tr>
                 <td style="background-color: #ff9933; color: black; padding: 5px; vertical-align: top; border: 1px solid #444;">Status</td>
                <td style="background-color: black; color: white; padding: 5px; border: 1px solid #444;"></td>
            </tr>
             <tr>
                <td style="background-color: #ff9933; color: black; font-weight: bold; padding: 5px; border: 1px solid #444;">Probability for DCC</td>
                <td style="background-color: black; color: white; padding: 5px; font-weight: bold; text-align: right; border: 1px solid #444;">${result.score}%</td>
            </tr>
            <tr>
                <td style="background-color: #ff9933; color: black; padding: 5px; vertical-align: top; border: 1px solid #444;">Rationale</td>
                 <td style="background-color: black; color: white; padding: 5px; border: 1px solid #444;">${result.dossier.phase2.rationale}</td>
            </tr>
            <tr>
                 <td style="background-color: #ff9933; color: black; padding: 5px; vertical-align: top; border: 1px solid #444;">Seller Intro done</td>
                 <td style="background-color: black; color: white; padding: 5px; border: 1px solid #444;">${result.dossier.phase3.seller_intro_done ? 'YES' : 'NO'}</td>
            </tr>
             <tr>
                 <td style="background-color: #ff9933; color: black; padding: 5px; vertical-align: top; border: 1px solid #444;">WIIFT</td>
                 <td style="background-color: black; color: white; padding: 5px; border: 1px solid #444;"></td>
            </tr>
        </table>
        `;

        const blob = new Blob([html], { type: 'text/html' });
        const textBlob = new Blob([html], { type: 'text/plain' });
        const data = [new ClipboardItem({
            'text/html': blob,
            'text/plain': textBlob
        })];

        navigator.clipboard.write(data).then(() => {
            alert('Copied! Opening new sheet...');
            window.open('https://sheets.new', '_blank');
        });
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">

            {/* Header */}
            <div className="text-center space-y-4">
                <h2 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-400 via-orange-100 to-orange-400 pb-2">
                    Ghost Buster Engine
                </h2>
                <div className="flex items-center justify-center gap-2 text-slate-400">
                    <Globe className="w-4 h-4" />
                    <span className="text-sm">Deep Search & Intelligence</span>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                {/* INPUT PANEL */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="bg-[#0a0a0f] border border-white/5 rounded-2xl p-6 backdrop-blur-sm shadow-xl h-full flex flex-col">
                        <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                            <Search className="w-5 h-5 text-indigo-400" />
                            Target Intelligence
                        </h3>

                        <div className="flex-1 space-y-5">
                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wider">Company URL</label>
                                <input
                                    type="text"
                                    className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-sm focus:border-indigo-500 outline-none transition-colors text-white placeholder-slate-800"
                                    placeholder="https://company.com"
                                    value={formData.companyUrl}
                                    onChange={e => setFormData({ ...formData, companyUrl: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wider">LinkedIn URL</label>
                                <input
                                    type="text"
                                    className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-sm focus:border-indigo-500 outline-none transition-colors text-white placeholder-slate-800"
                                    placeholder="https://linkedin.com/in/..."
                                    value={formData.linkedinUrl}
                                    onChange={e => setFormData({ ...formData, linkedinUrl: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wider">Transcript / Notes</label>
                                <textarea
                                    className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-sm focus:border-indigo-500 outline-none transition-colors text-white placeholder-slate-800 min-h-[160px] resize-y"
                                    placeholder="Paste transcript here to auto-calculate score..."
                                    value={formData.transcript}
                                    onChange={e => setFormData({ ...formData, transcript: e.target.value })}
                                />
                            </div>

                            <button
                                onClick={handleRun}
                                disabled={loading}
                                className="w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-orange-900/40 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 mt-4"
                            >
                                {loading ? <Activity className="animate-spin" /> : <Flame className="w-5 h-5" />}
                                GENERATE REPORT
                            </button>
                        </div>
                    </div>
                </div>

                {/* OUTPUT PANEL */}
                <div className="lg:col-span-8">
                    {result ? (
                        <div className="space-y-6 animate-in slide-in-from-right-4 duration-700">

                            {/* Dashboard Header */}
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div>
                                    <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                                        <Clock className="w-6 h-6 text-indigo-400" />
                                        Week 1 Strategy Report
                                    </h2>
                                    <p className="text-slate-400 text-sm mt-1">Generated for <span className="text-white font-medium">{result.dossier?.phase2?.status}</span></p>
                                </div>
                                <div className="flex items-center gap-4">
                                    <button
                                        onClick={handleCopyToSheet}
                                        className="bg-[#1a1a20] hover:bg-[#252530] text-slate-300 hover:text-white text-xs font-bold py-2 px-4 rounded-lg flex items-center gap-2 transition-colors border border-white/10"
                                    >
                                        <Copy className="w-4 h-4" />
                                        Last Sheet & Open New
                                    </button>
                                    <div className="text-right">
                                        <div className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Probability for DCC</div>
                                        <div className={`text-4xl font-black ${getScoreColor(result.score)}`}>
                                            {result.score}%
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* DEEP INTEL SECTION (New) */}
                            <div className="bg-[#0a0a0f] border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
                                <div className="bg-[#111118] px-6 py-3 border-b border-slate-800 flex items-center justify-between">
                                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                        <Search className="w-4 h-4 text-purple-400" />
                                        Deep Intel & Tells
                                    </span>
                                    <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded">FY End: December</span>
                                </div>
                                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-4">
                                        <div className="text-xs text-slate-500 font-bold uppercase tracking-wider">Financial Tells</div>
                                        <ul className="space-y-2">
                                            {result.dossier.financial_tells?.map((tell: string, i: number) => (
                                                <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                                                    <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                                                    {tell}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    <div className="space-y-4">
                                        <div className="text-xs text-slate-500 font-bold uppercase tracking-wider">Departmental Pains</div>
                                        <div className="space-y-2">
                                            <div className="bg-[#15151a] p-3 rounded border border-white/5">
                                                <span className="text-indigo-400 text-xs font-bold block mb-1">ACCOUNTS RECEIVABLE</span>
                                                <span className="text-slate-400 text-xs">{result.dossier.departmental_pains?.accounts_receivable}</span>
                                            </div>
                                            <div className="bg-[#15151a] p-3 rounded border border-white/5">
                                                <span className="text-orange-400 text-xs font-bold block mb-1">ACCOUNTS PAYABLE</span>
                                                <span className="text-slate-400 text-xs">{result.dossier.departmental_pains?.accounts_payable}</span>
                                            </div>
                                            <div className="bg-[#15151a] p-3 rounded border border-emerald-900/30">
                                                <span className="text-emerald-400 text-xs font-bold block mb-1">INTEGRATION / ERP</span>
                                                <span className="text-slate-300 text-xs">{result.dossier.departmental_pains?.integration_erp}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Main Content Grid */}
                            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

                                {/* Bullseye (2/3) */}
                                <div className="xl:col-span-2 space-y-6">

                                    {/* Bullseye Card */}
                                    <div className="bg-[#0a0a0f] border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
                                        <div className="bg-[#111118] px-6 py-3 border-b border-slate-800">
                                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                                <Target className="w-4 h-4 text-indigo-500" />
                                                Bullseye Talking Points (Menu)
                                            </span>
                                        </div>
                                        <div className="p-6 space-y-6">
                                            <div className="relative pl-6 border-l-2 border-indigo-500/30">
                                                <div className="absolute left-[-1px] top-0 bottom-0 w-[2px] bg-gradient-to-b from-indigo-500 to-transparent" />
                                                <div className="flex items-start justify-between mb-2">
                                                    <span className="bg-indigo-500/10 text-indigo-300 text-[10px] font-bold px-2 py-0.5 rounded border border-indigo-500/20">HIGH RELEVANCE</span>
                                                </div>
                                                <p className="text-white text-lg font-light leading-relaxed">"{result.dossier.phase1.bullseye_talking_point}"</p>
                                                <div className="mt-4 bg-orange-500/10 border border-orange-500/20 rounded-lg p-4">
                                                    <div className="text-orange-400 text-xs font-bold uppercase tracking-wider mb-1">Gap / Rationale</div>
                                                    <p className="text-orange-200/80 text-sm italic">{result.dossier.phase1.wiift}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Modified Script Card */}
                                    <div className="bg-[#0a0a0f] border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
                                        <div className="bg-[#111118] px-6 py-3 border-b border-slate-800">
                                            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-2">
                                                <Terminal className="w-4 h-4" />
                                                Modified UUKU Script
                                            </span>
                                        </div>
                                        <div className="p-6 bg-[#050510]">
                                            <p className="font-mono text-emerald-300 text-sm leading-loose">
                                                {result.dossier.modified_uuku_script}
                                            </p>
                                        </div>
                                    </div>

                                </div>

                                {/* Right sidebar (1/3) */}
                                <div className="space-y-6">
                                    {/* Risk Card */}
                                    <div className="bg-[#0a0a0f] border border-red-900/20 rounded-xl overflow-hidden shadow-2xl">
                                        <div className="bg-red-950/10 px-6 py-3 border-b border-red-900/20">
                                            <span className="text-xs font-bold text-red-400 uppercase tracking-widest flex items-center gap-2">
                                                <AlertTriangle className="w-4 h-4" />
                                                Reason for Potential No-Show
                                            </span>
                                        </div>
                                        <div className="p-6">
                                            <p className="text-red-200/90 text-sm leading-relaxed">
                                                {result.dossier.calm_analysis?.reasoning || "Monitor engagement levels."}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Coaching Card (New) */}
                                    <div className="bg-[#0a0a0f] border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
                                        <div className="bg-[#111118] px-6 py-3 border-b border-slate-800">
                                            <span className="text-xs font-bold text-blue-400 uppercase tracking-widest flex items-center gap-2">
                                                <Lightbulb className="w-4 h-4" />
                                                Commitment Coaching
                                            </span>
                                        </div>
                                        <div className="p-6 space-y-3">
                                            {result.dossier.coaching_tips?.map((tip: string, i: number) => (
                                                <div key={i} className="flex gap-3 text-sm text-slate-300">
                                                    <span className="text-blue-500 font-bold">{i + 1}.</span>
                                                    <span>{tip}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Signals */}
                                    <div className="bg-[#0a0a0f] border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
                                        <div className="bg-[#111118] px-6 py-3 border-b border-slate-800">
                                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                                <Activity className="w-4 h-4" />
                                                Signals Detected
                                            </span>
                                        </div>
                                        <div className="p-6 space-y-2">
                                            <SignalRow label="Calendar" active={calm.calendarCompliance} />
                                            <SignalRow label="Activity" active={calm.activityVariance} />
                                            <SignalRow label="Latency" active={calm.latencyOfResponse} />
                                            <SignalRow label="Commitment" active={calm.microCommitments} />
                                        </div>
                                    </div>

                                </div>

                            </div>
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-slate-600 border border-white/5 rounded-2xl bg-[#0a0a0f] min-h-[500px]">
                            <Target className="w-16 h-16 mb-4 opacity-10" />
                            <p className="text-lg font-light text-slate-500">Ready to Hunt.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function SignalRow({ label, active }: { label: string, active: boolean }) {
    return (
        <div className="flex items-center justify-between text-sm">
            <span className="text-slate-400">{label}</span>
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${active ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                {active ? 'POSITIVE' : 'NEGATIVE'}
            </span>
        </div>
    );
}

function getScoreColor(score: number) {
    if (score >= 70) return 'text-green-500';
    if (score >= 40) return 'text-yellow-500';
    return 'text-red-500';
}
