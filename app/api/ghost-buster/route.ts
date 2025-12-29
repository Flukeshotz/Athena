import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { calculateCALMScore, generateDossierPrompt, GhostBusterRequest } from '@/lib/ghost-buster-logic';
import { AI_CONFIG } from '@/lib/ai-config';
import * as cheerio from 'cheerio';
import DOMPurify from 'isomorphic-dompurify';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

// --- Helper for Web Scraping ---
async function fetchAndClean(url: string | undefined): Promise<string> {
    if (!url) return '';
    try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 5000); // 5s timeout

        const res = await fetch(url, {
            headers: { 'User-Agent': 'Mozilla/5.0 (compatible; GhostBuster/1.0)' },
            signal: controller.signal
        });
        clearTimeout(timeout);

        if (!res.ok) return `[Failed to crawl ${url}: Status ${res.status}]`;
        const html = await res.text();
        const $ = cheerio.load(html);

        // Remove noise
        $('script, style, nav, footer, iframe, svg').remove();

        // Extract useful text
        let text = $('body').text();
        // Fallback to searching logical containers if body is messy
        const mainText = $('main, article, .content, #content').text();
        if (mainText.length > 200) text = mainText;

        // Clean whitepsace
        text = text.replace(/\s+/g, ' ').trim();
        return DOMPurify.sanitize(text).slice(0, 8000); // Limit to 8k chars for token preservation

    } catch (e: any) {
        console.warn(`Scraping failed for ${url}:`, e.message);
        return `[Could not crawl ${url}. Error: ${e.message}]`;
    }
}

export async function POST(req: NextRequest) {
    try {
        const body: GhostBusterRequest = await req.json();

        // 1. Calculate Score (Deterministic)
        const score = calculateCALMScore(body.calmInputs);

        // 2. Deep Search (Parallel Fetch)
        const [companyData, linkedinData] = await Promise.all([
            fetchAndClean(body.companyUrl),
            fetchAndClean(body.linkedinUrl)
        ]);

        // 3. AI Research / Generation
        const model = genAI.getGenerativeModel({
            model: AI_CONFIG.forensic.primaryModel || 'gemini-1.5-flash',
            generationConfig: {
                responseMimeType: "application/json",
                temperature: 0.0
            }
        });

        // 4. Enhanced Prompt Construction
        // Pass context directly to the function
        const finalPrompt = generateDossierPrompt(body, companyData, linkedinData, body.transcript || "");

        let dossier = null;
        let finalScore = score; // Start with manual score (fallback)

        try {
            const result = await model.generateContent(finalPrompt);
            const text = result.response.text();
            dossier = JSON.parse(text);

            // Auto-Recalculate Score if AI analyzed transcript
            if (dossier?.calm_analysis) {
                finalScore = calculateCALMScore(dossier.calm_analysis);
            }

        } catch (error) {
            console.error("Gemini generation failed:", error);
            dossier = {
                calm_analysis: body.calmInputs, // Fallback to manual
                phase1: { bullseye_talking_point: "AI Generation Failed - Check Logs", wiift: "N/A", status: "Error" },
                phase2: { bullseye_talking_point: "N/A", details: "N/A", rationale: "N/A", status: "Error" },
                phase3: { seller_intro_done: false, action_item: "Manual Check Required" },
                financial_tells: ["Error generating tells"],
                departmental_pains: { accounts_receivable: "N/A", accounts_payable: "N/A", integration_erp: "N/A" },
                modified_uuku_script: "Error generating script.",
                coaching_tips: ["Check connection", "Retry generation"]
            };
        }

        return NextResponse.json({
            score: finalScore,
            dossier
        });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
