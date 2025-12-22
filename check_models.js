const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config({ path: '.env.local' });

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function checkModels() {
    const candidates = ["gemini-2.5-flash", "gemini-2.0-flash-exp", "gemini-1.5-flash"];

    console.log("Checking model availability...");

    for (const m of candidates) {
        process.stdout.write(`Testing ${m}... `);
        try {
            const model = genAI.getGenerativeModel({ model: m });
            const result = await model.generateContent("Test");
            console.log(`✅ AVAILABLE`);
        } catch (e) {
            console.log(`❌ FAILED (${e.message.split('\n')[0]})`);
        }
    }
}

checkModels();
