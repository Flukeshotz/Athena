
const { GoogleGenerativeAI } = require("@google/generative-ai");

async function listModels() {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    console.log("Fetching models...");
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        // There isn't a direct public listModels method on the client instance easily accessible in all versions, 
        // but we can try to infer or just test the 3.0 string.
        // Actually, the SDK headers might allow listing if using the admin API, but that's complex.
        // Instead, let's just try to generate with 'gemini-2.0-flash-exp' and 'gemini-1.5-pro' and see if they error.

        const modelsToTest = ["gemini-1.5-pro", "gemini-1.5-flash", "gemini-2.0-flash-exp", "gemini-1.5-pro-002"];

        for (const m of modelsToTest) {
            try {
                const testModel = genAI.getGenerativeModel({ model: m });
                const result = await testModel.generateContent("Hello");
                console.log(`[PASS] ${m}`);
            } catch (e) {
                console.log(`[FAIL] ${m}: ${e.message.split(' ')[0]}...`); // Short error
            }
        }

    } catch (e) {
        console.error(e);
    }
}

listModels();
