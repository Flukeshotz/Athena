import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI, SchemaType, HarmCategory, HarmBlockThreshold } from '@google/generative-ai';
import { writeFile, unlink } from 'fs/promises';
import path from 'path';
import os from 'os';
import { ANTIGRAVITY_SYSTEM_INSTRUCTION } from '@/lib/rubric'; // Switched import
import { AI_CONFIG } from '@/lib/ai-config';

// Initialize Gemini Client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: NextRequest) {
    let tempFilePath: string | null = null;

    try {
        const formData = await req.formData();
        const file = formData.get('file') as File;

        // Segment Logic Removed: The new Antigravity Prompt is universal/hardcoded.
        // If segment variations are needed, they should be reinjected later.

        if (!file) {
            return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
        }

        // 1. File Handling (Buffers -> Temp File for Gemini Upload)
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        tempFilePath = path.join(os.tmpdir(), `upload-${Date.now()}-${file.name}`);
        await writeFile(tempFilePath, buffer);

        // 2. Configure Model (Deterministic Inference)
        // DYNAMIC SELECTION IMPLEMENTED IN RETRY LOOPER BELOW
        // const model = genAI.getGenerativeModel({...}); REMOVED

        // 3. System Prompt (Direct Mapping)
        const systemInstruction = ANTIGRAVITY_SYSTEM_INSTRUCTION;

        // 4. Upload File to Gemini (Using File API for large context)
        // For simplicity in this specialized route, we'll use inline data for audio < 20MB
        // But recommended approach is FileManager for larger files.
        // Assuming file is small enough for inline base64 for now to reduce latency of upload API call
        // Converting buffer to base64
        const base64Data = buffer.toString('base64');
        const mimeType = file.type === 'application/pdf' ? 'application/pdf' :
            file.type.startsWith('audio/') ? file.type : 'text/plain';

        const promptParts = [
            { text: systemInstruction },
            {
                inlineData: {
                    mimeType: mimeType,
                    data: base64Data
                }
            }
        ];

        // 5. Execute Inference with Retry Logic (Exponential Backoff + Fallback)
        const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

        async function generateWithRetry(modelName: string, parts: any[], maxRetries = 3) {
            const model = genAI.getGenerativeModel({
                model: modelName,
                generationConfig: {
                    temperature: 0.0,
                    topK: 1,
                    topP: 0.1,
                    // @ts-ignore
                    seed: 42,
                    maxOutputTokens: 8192,
                    responseMimeType: "application/json",
                }
            });

            let attempt = 0;
            while (attempt <= maxRetries) {
                try {
                    return await model.generateContent(parts);
                } catch (error: any) {
                    const isOverloaded = error.message?.includes('429') ||
                        error.message?.includes('503') ||
                        error.message?.includes('overloaded') ||
                        error.status === 429 ||
                        error.status === 503 ||
                        error.message?.includes('fetch failed');

                    if (isOverloaded && attempt < maxRetries) {
                        const waitTime = 2000 * Math.pow(2, attempt); // 2s, 4s, 8s (Faster backoff)
                        console.warn(`[${modelName}] Overloaded. Retrying in ${waitTime}ms (Attempt ${attempt + 1}/${maxRetries})...`);
                        await delay(waitTime);
                        attempt++;
                    } else {
                        throw error;
                    }
                }
            }
        }

        let result: any;
        try {
            console.log(`Attempting Primary Model: ${AI_CONFIG.forensic.primaryModel}`);
            result = await generateWithRetry(AI_CONFIG.forensic.primaryModel, promptParts);
        } catch (primaryError) {
            console.warn(`Primary model failed. Attempting Fallback: ${AI_CONFIG.forensic.fallbackModel}`);
            try {
                result = await generateWithRetry(AI_CONFIG.forensic.fallbackModel, promptParts);
            } catch (fallbackError) {
                console.error("All models failed.");
                throw primaryError; // Throw original error for clarity
            }
        }

        if (!result || !result.response) {
            throw new Error("Model generation returned no result.");
        }

        const responseText = result.response.text();

        // 6. JSON & Schema Validation
        const firstOpen = responseText.indexOf('{');
        // Find last valid closing brace, but handle truncation by just taking everything after firstOpen
        // We will try to parse logic with auto-balancing

        let analysisJson;
        try {
            if (firstOpen === -1) {
                throw new Error("No JSON object found in response");
            }

            // Attempt 1: Standard Extraction
            const lastClose = responseText.lastIndexOf('}');
            if (lastClose !== -1) {
                const candidate = responseText.substring(firstOpen, lastClose + 1);
                try {
                    analysisJson = JSON.parse(candidate);
                } catch (e) {
                    // Parse failed, fall through to repair
                }
            }

            // Attempt 2: Heuristic Repair for Truncated JSON
            if (!analysisJson) {
                let candidate = responseText.substring(firstOpen);

                // 1. Remove trailing comma if present (common before truncation)
                candidate = candidate.replace(/,\s*$/, '');

                // 2. Fix unclosed strings
                const quoteCount = (candidate.match(/"/g) || []).length;
                // If odd number of quotes, the last string is unclosed
                if (quoteCount % 2 !== 0) {
                    // Check if it's an unclosed key or value.
                    // A brutal fix is to close the quote then the structure.
                    candidate += '"';
                }

                // 3. Balance braces and brackets
                const openBraces = (candidate.match(/{/g) || []).length;
                const closeBraces = (candidate.match(/}/g) || []).length;
                const openBrackets = (candidate.match(/\[/g) || []).length;
                const closeBrackets = (candidate.match(/\]/g) || []).length;

                // Close arrays first (inner), then objects (outer) usually
                // BUT, this depends on the stack.
                // Simple stack-based balancer:
                const stack: string[] = [];
                for (const char of candidate) {
                    if (char === '{') stack.push('}');
                    else if (char === '[') stack.push(']');
                    else if (char === '}' || char === ']') {
                        // Check if matches top of stack
                        if (stack.length > 0 && stack[stack.length - 1] === char) {
                            stack.pop();
                        }
                    }
                }

                // Append missing closing characters in reverse order
                while (stack.length > 0) {
                    candidate += stack.pop();
                }

                try {
                    analysisJson = JSON.parse(candidate);
                } catch (e) {
                    // Attempt 3: Desperate measures - just get chapter_audits?
                    // If still failing, return partial if possible or extract regex
                    // Fix ES2018 lint error: remove 's' flag or ensure tsconfig supports it, but simpler to just use [\s\S]*?
                    const chapterMatch = candidate.match(/"chapter_audits"\s*:\s*\[([\s\S]*?)\]/);
                    if (chapterMatch) {
                        // Construct a valid object with just chapters
                        const partial = `{ "chapter_audits": [${chapterMatch[1]}] }`;
                        try {
                            // Recursively repair the partial string if needed?
                            // For now, let's try strict parse of the extraction
                            // Likely the array itself is truncated.

                            // Recover what we can from the array items
                            const items = chapterMatch[1].split('},{');
                            const recoveredItems: any[] = items.map((item: string) => {
                                let clean = item.trim();
                                if (!clean.startsWith('{')) clean = '{' + clean;
                                if (!clean.endsWith('}')) clean = clean + '}';
                                try { return JSON.parse(clean); } catch { return null; }
                            }).filter((i: any) => i !== null);

                            if (recoveredItems.length > 0) {
                                analysisJson = {
                                    chapter_audits: recoveredItems,
                                    smart_scope_analysis: { scope_verdict: "Soft Brush-off (Recovered)", reasoning: "JSON Truncated", is_in_hurry: false },
                                    excel_row: { "Analyst Name": "Athena (Repaired)" }
                                };
                            }
                        } catch (e2) { }
                    }
                }
            }

        } catch (e) {
            console.error("JSON Parse Error. Raw Text:", responseText);
            throw new Error(`Invalid JSON from Athena. Raw: ${responseText.slice(0, 200)}...`);
        }

        return NextResponse.json(analysisJson);

    } catch (error: any) {
        console.error('Analysis Error:', error);
        return NextResponse.json(
            { error: error.message || 'Athena processing failed' },
            { status: 500 }
        );
    } finally {
        // Cleanup
        if (tempFilePath) {
            try { await unlink(tempFilePath); } catch (e) { /* ignore */ }
        }
    }
}
