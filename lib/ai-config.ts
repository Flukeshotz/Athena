export const AI_CONFIG = {
    forensic: {
        // User requested 2.5-flash explicitly. Fallback adds reliability.
        primaryModel: 'gemini-2.5-flash',
        fallbackModel: 'gemini-1.5-pro-002',
    },
    live: {
        model: 'gemini-2.0-flash-exp', // Placeholder until 2.0 is confirmed in list
        endpoint: 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContent'
    }
};
