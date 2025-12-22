
import { AI_CONFIG } from './ai-config';

export interface SemanticEvent {
    type: 'alert' | 'info';
    message: string;
    timestamp: number;
}

export class GeminiLiveClient {
    private ws: WebSocket | null = null;
    private onEventCallback: ((event: SemanticEvent) => void) | null = null;
    private isConnected = false;

    constructor() { }

    connect(onEvent: (event: SemanticEvent) => void) {
        this.onEventCallback = onEvent;

        // Construct WebSocket URL with API Key
        // NOTE: In production, this should proxy through a secure backend to hide the key.
        // Direct browser connection is for prototyping only.
        const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || '';
        if (!apiKey) {
            console.error("Gemini API Key missing for Live Client");
            return;
        }

        const model = 'gemini-2.0-flash-exp'; // Hardcoded for now until config update
        const url = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContent?key=${apiKey}`;

        try {
            this.ws = new WebSocket(url);

            this.ws.onopen = () => {
                this.isConnected = true;
                this.sendSetupMessage();
                console.log("Gemini Live WebSocket Connected");
            };

            this.ws.onmessage = async (event) => {
                if (event.data instanceof Blob) {
                    // Handle audio response (if we enabled audio output)
                    // parsing blob...
                } else {
                    // Handle text/control events
                    try {
                        const responseIdx = JSON.parse(event.data);
                        this.parseServerMessage(responseIdx);
                    } catch (e) {
                        // often binary data disguised
                    }
                }
            };

            this.ws.onclose = () => {
                this.isConnected = false;
                console.log("Gemini Live Disconnected");
            };

        } catch (error) {
            console.error("Failed to connect to Gemini Live:", error);
        }
    }

    sendSetupMessage() {
        if (!this.ws || !this.isConnected) return;

        const setup = {
            setup: {
                model: "models/gemini-2.0-flash-exp",
                generationConfig: {
                    responseModalities: ["TEXT"], // We only want text coaching tips, not audio back
                    speechConfig: {
                        voiceConfig: { prebuiltVoiceConfig: { voiceName: "Puck" } }
                    }
                },
                systemInstruction: {
                    parts: [
                        { text: "You are Athena, a rigorous Sales Coach. Listen to the audio stream. If you detect ANY objection, verify if the user handled it with Diffuse-Clarify-Respond. If they interrupt the customer, send an ALERT immediately. Keep responses under 10 words." }
                    ]
                }
            }
        };

        this.ws.send(JSON.stringify(setup));
    }

    sendAudioChunk(base64Audio: string) {
        if (!this.ws || !this.isConnected) return;

        const data = {
            realtimeInput: {
                mediaChunks: [
                    {
                        mimeType: "audio/pcm",
                        data: base64Audio
                    }
                ]
            }
        };
        this.ws.send(JSON.stringify(data));
    }

    private parseServerMessage(msg: any) {
        // Mock parsing logic as the exact protobuf-JSON mapping for Gemini Live is complex
        // We look for text content in the turn
        if (msg.serverContent?.modelTurn?.parts?.[0]?.text) {
            const text = msg.serverContent.modelTurn.parts[0].text;
            if (this.onEventCallback) {
                this.onEventCallback({
                    type: 'info',
                    message: text,
                    timestamp: Date.now()
                });
            }
        }
    }

    disconnect() {
        if (this.ws) {
            this.ws.close();
            this.ws = null;
        }
        this.isConnected = false;
    }
}
