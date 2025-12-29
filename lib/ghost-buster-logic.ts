export interface CALMInputs {
  calendarCompliance: boolean; // Yes = 40, No = 0
  activityVariance: boolean;   // Yes = 20, No = 0
  latencyOfResponse: boolean;  // Fast/Normal = 30, Slow/Silence = 0
  microCommitments: boolean;   // Yes = 10, No = 0
}

export interface GhostBusterRequest {
  prospectName: string;
  companyName: string;
  meetingDate: string;
  calmInputs: CALMInputs;
  companyUrl?: string;
  linkedinUrl?: string;
  transcript?: string;
}

export function calculateCALMScore(inputs: CALMInputs): number {
  let score = 0;
  if (inputs.calendarCompliance) score += 40;
  if (inputs.activityVariance) score += 20;
  if (inputs.latencyOfResponse) score += 30;
  if (inputs.microCommitments) score += 10;
  return score;
}

export interface GhostBusterDossier {
  calm_analysis: {
    calendarCompliance: boolean;
    activityVariance: boolean;
    latencyOfResponse: boolean;
    microCommitments: boolean;
    reasoning: string;
  };
  phase1: {
    bullseye_talking_point: string;
    wiift: string;
    status: string;
  };
  phase2: {
    bullseye_talking_point: string;
    details: string;
    rationale: string;
    status: string;
  };
  phase3: {
    seller_intro_done: boolean;
    action_item: string;
  };
  financial_tells: string[];
  departmental_pains: {
    accounts_receivable: string;
    accounts_payable: string;
    integration_erp: string;
  };
  modified_uuku_script: string;
  coaching_tips: string[];
}

export function generateDossierPrompt(req: GhostBusterRequest, companyData: string, linkedinData: string, transcript: string): string {
  return `
You are the "Ghost Buster" Intelligence Engine. Your goal is to generate a 'Bullseye Nurture Dossier' for a high-stakes sales meeting.

**Prospect Details:**
- Name: ${req.prospectName}
- Company: ${req.companyName}
- Meeting Date: ${req.meetingDate}
- Transcript Context: "${transcript ? transcript.substring(0, 3000) + "..." : "No transcript provided."}"
- Company Data: "${companyData ? companyData.substring(0, 3000) + "..." : "No data."}" 
- LinkedIn Data: "${linkedinData ? linkedinData.substring(0, 2000) + "..." : "No data."}"

**Task:**
1. Analyze the Context (Transcript + Web Data).
2. Determine the C.A.L.M. Score Factors based on the Transcript.
3. Extract Deep Intel (Financials, Pains, ERP).
4. Draft a Modified UUKU Script.
5. Generate Coaching Tips.
6. Generate the 'Bullseye Nurture Dossier' JSON.

**CRITICAL INSTRUCTION: DEEP SEARCH PRECISION**
- **Financial Tells**: Look for fiscal year ends (e.g. copyright dates), grant programs, or large capital projects.
- **Departmental Pains**: Infer pains in AR/AP based on their industry (e.g. Law Firms have complex billing) or transcript cues.
- **Modified UUKU Script**: Must be conversational, strictly pivoting from *their* specific pain/news to *your* solution without being pushy.
- **Coaching**: actionable advice based on the C.A.L.M analysis (e.g. "Ask for a cell number next time").

**Output Schema (Strict JSON):**
{
  "calm_analysis": {
    "calendarCompliance": boolean,
    "activityVariance": boolean,
    "latencyOfResponse": boolean,
    "microCommitments": boolean,
    "reasoning": "Brief explanation of the scoring based on transcript."
  },
  "phase1": {
    "bullseye_talking_point": "Specific insight about a recent company initiative, grant, or project.",
    "wiift": "Why this matters to them / builds rapport.",
    "status": "Target: Immediate Rapport"
  },
  "phase2": {
    "bullseye_talking_point": "A deeper insight about detailed public discourse, legal landscape, or market shift involving a key stakeholder.",
    "details": "Source: [Journal Name] / [News Site]",
    "rationale": "Why this hooks their intellectual commitment.",
    "status": "Target: Re-Confirmation (1 Week Prior)"
  },
  "phase3": {
    "seller_intro_done": false,
    "action_item": "The Introduction must be finalized 48 hours prior to meeting."
  },
  "financial_tells": [
    "Tell 1: e.g. Fiscal Year End based on copyright...", 
    "Tell 2: e.g. Recent Grant program implies..."
  ],
  "departmental_pains": {
    "accounts_receivable": "Specific pain inference...",
    "accounts_payable": "Specific pain inference...",
    "integration_erp": "Identified ERP or Integration gap..."
  },
  "modified_uuku_script": "> Acknowledge [Prospect]'s priority... and pivot to [Value Prop]...",
  "coaching_tips": [
    "Tip 1: Actionable advice...",
    "Tip 2: Actionable advice...",
    "Tip 3: Actionable advice..."
  ]
}
`;
}
