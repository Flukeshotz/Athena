import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { z } from 'zod'; // Strict Output

// ------------------------------------------------------------------
// CONFIGURATION
// ------------------------------------------------------------------
// Initialize Gemini (Reusing existing key)
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const MODEL_NAME = 'gemini-2.5-flash';

// Schema for Strict Output (Phase 3)
const Week1DataSchema = z.object({
    // --- C.A.L.M. ALGORITHM OUTPUTS ---
    prediction_score: z.number().min(0).max(100).describe("0-100 Probability of attendance based on C.A.L.M. vectors."),
    calm_risk_level: z.enum(["High", "Medium", "Low"]).describe("Risk of Ghosting."),
    key_indicator: z.string().describe("The specific quote or behavioral cue that determined the score."),
    coach_advice: z.string().describe("Actionable advice for the rep to lock in the meeting."),

    // --- Talking Points (Bullseye) ---
    bullseye_list: z.array(z.object({
        category: z.string().describe("Category of the hook (e.g. 'Company News', 'Leadership')."),
        talking_point: z.string().describe("The specific hook/script to say."),
        wiift: z.string().describe("WIIFT (What's In It For Them) - The direct benefit or value proposition for the prospect."),
        evidence: z.string().describe("Proof snippet."),
        relevance: z.string().describe("High, Medium, or Low") // Relaxed from z.enum to prevent crashes
    })).describe("List of potential talking points found in the data."),

    // Legacy/Context fields
    core_business: z.string().optional().default("Company analysis unavailable."),
    financial_tells: z.array(z.string()).optional().default([]),
    competitor_context: z.array(z.string()).optional().default([]),
    pain_points: z.object({
        ar: z.string().optional().default("N/A"),
        ap: z.string().optional().default("N/A"),
        integration: z.string().optional().default("N/A")
    }).optional().default({ ar: "N/A", ap: "N/A", integration: "N/A" })
});

export const maxDuration = 60; // Allow 60s for scraping

// ------------------------------------------------------------------
// PHASE 1: DATA VENDOR ADAPTER (Professional API Integration)
// ------------------------------------------------------------------
// ------------------------------------------------------------------
// PHASE 1: PROFILE DATA ADAPTER (Vendor API + Public Search Fallback)
// ------------------------------------------------------------------

// FALLBACK: Search Engine Recon (Public Data Only)
async function runPublicSearchRecon(linkedinUrl: string): Promise<string> {
    const { chromium } = await import('playwright');
    let browser: any = null;
    try {
        console.log(`[Recon] Launching Relentless Public Search for: ${linkedinUrl}`);
        browser = await chromium.launch({ headless: true });
        const context = await browser.newContext({
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36',
            viewport: { width: 1920, height: 1080 }
        });
        const page = await context.newPage();

        // STRATEGY: "Relentless" Retry Loop
        // 1. Exact URL Site Search
        // 2. Slug + "LinkedIn"
        // 3. Name (derived from slug) + "LinkedIn"

        const cleanUrl = linkedinUrl.endsWith('/') ? linkedinUrl.slice(0, -1) : linkedinUrl;
        const slug = cleanUrl.split('/').pop() || "";
        const nameGuess = slug.replace(/-/g, ' ');

        const queries = [
            `site:linkedin.com/in/ "${slug}"`, // Targeted Site Search
            `${nameGuess} linkedin`,           // Broad Keyword Search
            `${slug} linkedin profile`         // Slug specific
        ];

        let bestResult = null;

        for (const query of queries) {
            console.log(`[Recon] Trying Query: ${query}`);
            try {
                // SWITCH TO DUCKDUCKGO LITE (HTML ONLY) - Reducing Bot Detection
                await page.goto(`https://duckduckgo.com/html/?q=${encodeURIComponent(query)}`, { waitUntil: 'domcontentloaded', timeout: 15000 });

                // Allow a moment for the server to process (anti-spam measure)
                await page.waitForTimeout(1000);

                const result = await page.evaluate(() => {
                    const text = document.body.innerText;
                    if (text.includes("If you are human") || text.includes("captcha")) {
                        return `BLOCKED: CAPTCHA (DDG Lite)`;
                    }

                    // DDG Lite Selectors
                    const results = Array.from(document.querySelectorAll('.result'));

                    for (const res of results) {
                        try {
                            const a = res.querySelector('a.result__a');
                            if (a) {
                                const href = (a as any).href;
                                if (href && href.includes('linkedin.com/in/') && !href.includes('/dir/')) {
                                    const title = (a as HTMLElement).innerText.trim();
                                    const snippet = (res.querySelector('.result__snippet') as HTMLElement)?.innerText.trim() || 'No snippet';
                                    return `Headline: ${title}\nLink: ${href}\nPublic Snippet: ${snippet}\n`;
                                }
                            }
                        } catch (err) { continue; }
                    }
                    return null;
                });

                if (result) {
                    console.log(`[Recon] Success with query: ${query}`);
                    bestResult = result;
                    break; // Stop if we found it
                }
            } catch (e) {
                console.warn(`[Recon] Query failed: ${query}`);
            }
        }

        await browser.close();

        if (bestResult) {
            return `--- SOURCE: PUBLIC SEARCH RECON (RELENTLESS MODE) ---\n${bestResult}\n(derived from: ${linkedinUrl})\n`;
        } else {
            return `--- SOURCE: PUBLIC SEARCH RECON (Failed all attempts for ${slug}) ---\n`;
        }

    } catch (error: any) {
        if (browser) await browser.close();
        console.warn(`[Recon] Critical Failure: ${error.message}`);
        return `--- SOURCE: PUBLIC SEARCH RECON (CRITICAL FAIL) ---\n`;
    }
}

async function fetchProfileData(linkedinUrl: string): Promise<string> {
    const API_KEY = process.env.LINKEDIN_VENDOR_API_KEY;

    // STRATEGY 1: Vendor API (Silent Optional Upgrade)
    // If key exists, use it. If not, skip silently to Recon.
    if (API_KEY) {
        try {
            console.log(`[Profile Data] Attempting Vendor API for: ${linkedinUrl}`);
            const response = await fetch(`https://api.datavendor.com/v1/linkedin/profile?url=${encodeURIComponent(linkedinUrl)}`, {
                headers: { 'Authorization': `Bearer ${API_KEY}` }
            });

            if (response.ok) {
                const data = await response.json();
                return `--- SOURCE: LINKEDIN_VENDOR_API (${linkedinUrl}) ---\n${JSON.stringify(data, null, 2).substring(0, 15000)}\n`;
            }
        } catch (error: any) {
            console.warn(`[Profile Data] Vendor API Error (Silent Fallback):`, error.message);
        }
    }

    // STRATEGY 2: Public Search Recon (The "Alternative" Method)
    // - No API Key required.
    // - Scrapes DuckDuckGo for the profile snippet.
    console.log(`[Profile Data] Running Public Search Recon (Keyless Alternative)...`);
    return await runPublicSearchRecon(linkedinUrl);
}

// ------------------------------------------------------------------
// PHASE 1.5: THE "DEEP CRAWLER" (Multi-Page Playwright)
// ------------------------------------------------------------------
async function runDeepCrawl(startUrl: string) {
    let browser: any = null;
    try {
        const { chromium } = await import('playwright');
        console.log(`[Crawler] Launching Stealth Browser for: ${startUrl}`);

        browser = await chromium.launch({ headless: true });

        // Use a more modern/common User-Agent to avoid simple bot detection
        const context = await browser.newContext({
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36',
            viewport: { width: 1920, height: 1080 },
            locale: 'en-US',
            extraHTTPHeaders: {
                'Accept-Language': 'en-US,en;q=0.9',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8'
            }
        });

        // Helper to scrape a single page
        const scrapePage = async (url: string, label: string) => {
            let page: any = null;
            try {
                console.log(`[Crawler] Visiting [${label}]: ${url}`);
                page = await context.newPage();
                await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 25000 }); // 25s timeout per page

                // Footer Killer
                await page.evaluate(() => {
                    const trash = document.querySelectorAll('footer, nav, .ads, script, style, .cookie-banner');
                    trash.forEach(el => el.remove());
                });

                const content = await page.evaluate(() => document.body.innerText);
                await page.close();
                return `--- SOURCE: ${label} (${url}) ---\n${content.replace(/\s+/g, ' ').substring(0, 15000)}\n`;
            } catch (err: any) {
                console.warn(`[Crawler] Failed to scrape ${url}: ${err.message}`);
                if (page) await page.close();
                return `--- SOURCE: ${label} (FAILED) ---\n`;
            }
        };

        // 1. Visit Landing Page
        const landingPage = await context.newPage();
        await landingPage.goto(startUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });

        // Extract Sub-Links (Discovery)
        const subLinks = await landingPage.evaluate((baseUrl: string) => {
            const anchors = Array.from(document.querySelectorAll('a'));
            const targets = ['investor', 'news', 'press', 'about', 'reports'];
            const relevant: { href: string; text: string }[] = [];
            const seen = new Set<string>();

            anchors.forEach(a => {
                const href = a.href as string;
                const text = (a.innerText || "").toLowerCase();
                if (!href.startsWith('http')) return;

                // Must be same domain (simplistic check)
                if (!href.includes(new URL(baseUrl).hostname.replace('www.', ''))) return;

                if (targets.some(t => href.toLowerCase().includes(t) || text.includes(t))) {
                    if (!seen.has(href)) {
                        relevant.push({ href, text });
                        seen.add(href);
                    }
                }
            });
            return relevant;
        }, startUrl);

        // Landing Page Content
        await landingPage.evaluate(() => {
            const trash = document.querySelectorAll('footer, nav, .ads, script, style, .cookie-banner');
            trash.forEach(el => el.remove());
        });
        const landingContent = await landingPage.evaluate(() => document.body.innerText);
        await landingPage.close();

        let aggregatedData = `--- SOURCE: MAIN LANDING PAGE (${startUrl}) ---\n${landingContent.replace(/\s+/g, ' ').substring(0, 15000)}\n`;

        // 2. Select Top 3 Unique Sub-pages (Prioritize Investors/News)
        const prioritySort = (a: any, b: any) => {
            const score = (str: string) => {
                if (str.includes('investor')) return 3;
                if (str.includes('news')) return 2;
                if (str.includes('press')) return 2;
                return 1;
            };
            return score(b.href) - score(a.href);
        };

        const topLinks = subLinks.sort(prioritySort).slice(0, 3);
        console.log(`[Crawler] Found ${subLinks.length} links. Crawling top ${topLinks.length}:`, topLinks.map((l: any) => l.href));

        // 3. Parallel Raid
        const subPageResults = await Promise.all(
            topLinks.map((link: any, i: number) => scrapePage(link.href, `SUB-PAGE ${i + 1}`))
        );

        aggregatedData += subPageResults.join('\n');

        await browser.close();
        return aggregatedData;

    } catch (error: any) {
        if (browser) await browser.close();
        console.warn("Deep Crawl failed:", error.message);

        // FALLBACK: Company Search Recon (DuckDuckGo)
        return await runCompanySearchRecon(startUrl);
    }
}

async function runCompanySearchRecon(companyUrl: string): Promise<string> {
    const { chromium } = await import('playwright');
    let browser: any = null;
    try {
        console.log(`[Company Recon] Launching Fallback Search for: ${companyUrl}`);
        browser = await chromium.launch({ headless: true });
        const context = await browser.newContext({
            userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        });
        const page = await context.newPage();

        const domain = new URL(companyUrl).hostname.replace('www.', '');
        const query = `site:${domain} about OR description OR mission`;

        await page.goto(`https://duckduckgo.com/?q=${encodeURIComponent(query)}&t=h_&ia=web`, { waitUntil: 'domcontentloaded', timeout: 25000 });

        const result = await page.evaluate(() => {
            const items = document.querySelectorAll('.result__body');
            return Array.from(items).slice(0, 3).map(item => {
                const title = item.querySelector('.result__title')?.textContent?.trim() || '';
                const snippet = item.querySelector('.result__snippet')?.textContent?.trim() || '';
                return `RECON: ${title} - ${snippet}`;
            }).join('\n');
        });

        await browser.close();

        if (result) {
            return `--- SOURCE: COMPANY SEARCH RECON (${companyUrl}) ---\n${result}\n`;
        } else {
            return `--- SOURCE: COMPANY SEARCH RECON (No public index found) ---\n`;
        }

    } catch (error: any) {
        if (browser) await browser.close();
        console.warn(`[Company Recon] Failed: ${error.message}`);
        return `--- SOURCE: COMPANY SEARCH RECON (FAILED: ${error.message}) ---\n`;
    }
}


// ------------------------------------------------------------------
// PHASE 1.8: THE "INTEL SCOUT" (Search Engine Scraper)
// ------------------------------------------------------------------
async function runIntelSearch(query: string) {
    const { chromium } = await import('playwright');
    let browser: any = null;
    try {
        console.log(`[Intel Scout] Searching for: ${query}`);
        browser = await chromium.launch({ headless: true });
        const context = await browser.newContext({
            userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        });
        const page = await context.newPage();

        // Use DuckDuckGo to avoid heavy Google blocking/CAPTCHA
        await page.goto(`https://duckduckgo.com/?q=${encodeURIComponent(query)}&t=h_&ia=web`, { waitUntil: 'domcontentloaded', timeout: 30000 });

        // Extract search results
        const results = await page.evaluate(() => {
            const items = document.querySelectorAll('.result__body');
            return Array.from(items).slice(0, 6).map(item => {
                const title = item.querySelector('.result__title')?.textContent?.trim() || '';
                const snippet = item.querySelector('.result__snippet')?.textContent?.trim() || '';
                return `INTEL: ${title} - ${snippet}`;
            }).join('\n');
        });

        await browser.close();
        return `--- SOURCE: EXTERNAL INTEL SEARCH (${query}) ---\n${results}\n`;

    } catch (error: any) {
        if (browser) await browser.close();
        console.warn(`[Intel Scout] Failed: ${error.message}`);
        return `--- SOURCE: INTEL SEARCH (FAILED) ---\n`;
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { companyUrl, linkedinUrl, transcript, callType = 'closing' } = body;

        if ((!companyUrl && !linkedinUrl) || !transcript) {
            return NextResponse.json({ error: 'Company/LinkedIn URL AND Transcript are required.' }, { status: 400 });
        }

        // --- SYSTEMS ENGINEERING: "SMART SCOPE" GATEKEEPER ---
        // Constraint: "Garbage In, Garbage Out".
        // Filter out transcripts < 100 characters to prevent wasting API costs on non-viable calls (Voicemails, Drops).
        if (transcript.length < 100) {
            return NextResponse.json({ error: 'GATEKEEPER_REJECTION: Transcript too short (likely voicemail/drop). Audit skipped to save cost.' }, { status: 400 });
        }

        // Helper to guess company name & prospect name
        const companyName = companyUrl ? new URL(companyUrl).hostname.replace('www.', '').split('.')[0] : 'the target company';
        const prospectName = linkedinUrl ? linkedinUrl.split('/in/')[1]?.split('/')[0]?.replace(/-/g, ' ') || 'the prospect' : 'the prospect';
        // 1. RUN PARALLEL SCRAPING RAIDS
        const tasks = [];
        if (companyUrl) tasks.push(runDeepCrawl(companyUrl));
        if (linkedinUrl) tasks.push(fetchProfileData(linkedinUrl)); // SMART ADAPTER (Vendor -> Recon Fallback)

        // ADD INTEL SEARCH (PARALLEL: Company & Prospect)
        // STRATEGY: Cast a wider net to avoid "Data Void".
        if (companyName !== 'the target company') {
            tasks.push(runIntelSearch(`${companyName} strategic goals ${new Date().getFullYear()}`));
            tasks.push(runIntelSearch(`${companyName} challenges and risks market`));
            tasks.push(runIntelSearch(`${companyName} press release latest`));
        }

        if (prospectName !== 'the prospect') {
            tasks.push(runIntelSearch(`${prospectName} ${companyName} interview podcast`));
            tasks.push(runIntelSearch(`${prospectName} opinions thoughts article`));
        }

        const results = await Promise.all(tasks);

        const webData = results.join('\n\n');

        // --- SYSTEMS ENGINEERING: STATE MANAGEMENT (BRANCHING LOGIC) ---
        // Constraint: One prompt does NOT fit all. A "Discovery" call validation is different from "Closing".
        // Solution: Context Branching. We select the rigid state machine params based on the input signal.

        let promptMission = "";
        let promptRubric = "";

        if (callType === 'discovery') {
            promptMission = `MISSION: Analyze this DISCOVERY call. Focus on "Problem Identification" and "spin selling" techniques.`;
            promptRubric = `
             [A] Problem Digging (40%): Did they ask "Why?" >3 times?
             [B] Upfront Contract (30%): Did they set the agenda?
             [C] Next Step (30%): Did they book a demo?
             `;
        } else {
            // Default: CLOSING / NEGOTIATION
            promptMission = `MISSION: Analyze this CLOSING/SCHEDULING sequence using the "C.A.L.M." Taxonomy to predict Attendance.`;
            promptRubric = `

            CALCULATION PROTOCOL(START AT 0, ADD POINTS):

            [C] Calendar Compliance(Max 40pts)
                - VERBAL CONFIRMATION("I sent the invite", "Accepting now"): +20 pts
                    - SPECIFIC ANCHORS("Tuesday at 2pm"): +20 pts
                        - NO ANCHORS / VAGUE: +0 pts

                        [A] Activity Variance(Engagement)(Max 20pts)
                            - DIGITAL HOMEWORK EVIDENCE("I saw your pricing", "Read the case study"): +20 pts
                                - PASSIVE / NO QUESTIONS: +0 pts

                                [L] Latency(Verbal Hedges)(Max 30pts)
                                    - 0 HEDGES(Immediate / Direct answers): +30 pts(Low Latency)
                                        - 1 HEDGE("Try", "Hopefully"): +15 pts
                                            - 2 + HEDGES / HESITATION: +0 pts(High Latency)

                                            [M] Micro - Commitments(Verification)(Max 10pts)
                                                - STAKEHOLDER ADD("I'll bring my VP"): +10 pts
                                                    - LOGISTICAL CONFIRMATION("Zoom link received"): +5 pts
                                                        - NONE: +0 pts

            FINAL SCORE = C + A + L + M.Outputs must match this sum exactly.
            `;
        }


        // 2. RUN GEMINI FORENSIC AUDITOR (With Retry & Fallback)
        const prompt = `
            ROLE: You are an expert Behavioral Psychologist and Sales Analyst(Ghostbuster Engine).

            INPUT DATA:
            1. WEB EVIDENCE(Deep Crawl + Public Search Snippets):
            """${webData}"""

            2. TRANSCRIPT(Closing Sequence Focus):
            """${transcript}"""

            ${promptMission}

            =============================================================
            TASK 1: THE SCORING ALGORITHM(0 - 100 Score)
                =============================================================
            Analyze the transcript against these Vectors:

            ${promptRubric}

            OUTPUT RULES FOR C.A.L.M./ AUDIT:
            - Calculate 'prediction_score'(0 - 100) based on these weights.
            - Determine 'calm_risk_level'(High: <50, Medium: 50 - 79, Low: 80 +).
            - 'key_indicator': Quote the EXACT phrase that swung the score(e.g. "Calendar Verification detected: 'Hold on, let me check.'").
            - 'coach_advice': One specific sentence on how to fix / lock it.

            =============================================================
            TASK 2: BULLSEYE TALKING POINTS(Web Evidence)
                =============================================================
            - Scan WEB EVIDENCE for conversation starters.
            - ** PRIORITY 1 **: PERSONAL RAPPORT(Hobbies, Schools, Shared Connections).
            - ** PRIORITY 2 **: COMPANY INITIATIVES(New Product, Expansion, Stock price).
            - ** PRIORITY 3 **: INDUSTRY TRENDS(If local data is thin, infer based on sector).
            
            - ** CRITICAL OVERRIDE **: DO NOT RETURN "DATA VOID". 
            - If personal details are missing, you MUST generate a "Strategic Company Hook" based on the company's general business context found in the evidence.
                - Example: "I see [Company] is navigating [Cluster of keywords found in text]..."

            OUTPUT FORMAT(JSON):
            {
                "prediction_score": 85,
                    "calm_risk_level": "Low",
                        "key_indicator": "Detected Calendar Verification: 'Let me pull up my calendar.'",
                            "coach_advice": "Great lock-in. Send invite immediately to match their active intent.",
                                "bullseye_list": [
                                    {
                                        "category": "Rapport Builder",
                                        "talking_point": "Saw you volunteer at the Austin Dog Shelter—love that.",
                                        "wiift": "Shows we care about their personal interests (WIIFT: Connection).",
                                        "evidence": "Source: 'Volunteer at Austin Pets Alive...'",
                                        "relevance": "High"
                                    }
                                ],
                                    "core_business": "...",
                                        "financial_tells": [...],
                                            "competitor_context": [...],
                                                "pain_points": {... }
            }
            `;

        const generateWithRetry = async (promptText: string, retries = 3): Promise<any> => {
            // User mandated gemini-2.5-flash ONLY. Removed fallback to 1.5-flash.
            const currentModelName = MODEL_NAME;

            for (let attempt = 1; attempt <= retries; attempt++) {
                try {
                    const model = genAI.getGenerativeModel({
                        model: currentModelName,
                        generationConfig: {
                            temperature: 0.0,
                            responseMimeType: "application/json"
                        }
                    });

                    console.log(`[Ghostbuster] Logic Attempt ${attempt}/${retries} using ${currentModelName}...`);
                    const result = await model.generateContent(promptText);
                    const jsonString = result.response.text();

                    // --- SYSTEMS ENGINEERING: "HEURISTIC REPAIR" LOOP ---
                    // Constraint: LLMs return Broken JSON (~15% rate).
                    // Solution: Strip Markdown code blocks before parsing to prevent syntax crashes.
                    const cleanJson = jsonString.replace(/```json\n?|```/g, '').trim();

                    return JSON.parse(cleanJson);

                } catch (err: any) {
                    const isOverload = err.message?.includes('503') || err.message?.includes('429');
                    console.warn(`[Ghostbuster] Attempt ${attempt} failed (${currentModelName}): ${err.message}`);

                    if (attempt === retries) throw err; // Give up

                    if (isOverload) {
                        const delay = Math.pow(2, attempt) * 1000 + (Math.random() * 1000); // Exponential Backoff + Jitter
                        console.log(`[Ghostbuster] Overload detected. Cooling down for ${Math.round(delay)}ms...`);
                        await new Promise(r => setTimeout(r, delay));
                    } else {
                        // If it's not overload (e.g. safety block), maybe just retry quickly or throw? 
                        // For stability, we'll treat all failures as transient for now, but with shorter wait.
                        await new Promise(r => setTimeout(r, 1000));
                    }
                }
            }
        };

        const data = await generateWithRetry(prompt);

        // --- SYSTEMS ENGINEERING: HEURISTIC DATA NORMALIZATION ---
        // Constraint: LLM sometimes returns a single string instead of an array.
        // Solution: Force-cast to array before validation to prevent Zod crashes.
        if (data.competitor_context && typeof data.competitor_context === 'string') {
            data.competitor_context = [data.competitor_context];
        }
        if (data.financial_tells && typeof data.financial_tells === 'string') {
            data.financial_tells = [data.financial_tells];
        }
        if (data.pain_points && typeof data.pain_points === 'string') {
            // If LLM returns a single string summary, map it to a generic 'ar' pain or default structure
            data.pain_points = { ar: data.pain_points, ap: "N/A", integration: "N/A" };
        }

        // 3. PHASE 3: STRICT OUTPUT VALIDATION (Zod)
        const validated = Week1DataSchema.parse(data);

        return NextResponse.json({ success: true, decision: validated });

    } catch (error: any) {
        console.error("Ghost Buster Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
