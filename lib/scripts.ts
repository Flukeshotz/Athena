
export interface ScriptContent {
    use_case: string;
    user_reference: string;
    kpi: string;
    unit_impact: string;
}

export interface ObjectionHandler {
    diffuse: string;
    clarify: string;
    respond: string;
}

export interface KnowledgeItem {
    type: 'script' | 'objection' | 'probing';
    category: string; // e.g., 'elevator_pitch', 'collections', 'deduction'
    methodology: 'Data Centric Pitch' | 'DCR' | 'Discovery';
    content?: ScriptContent; // For Data Centric Pitch
    handlers?: ObjectionHandler; // For DCR
    questions?: string[]; // For Probing
    verbatim_script?: string;
    trigger_keywords?: string[];
}

export const KNOWLEDGE_BASE: Record<string, KnowledgeItem[]> = {
    enterprise: [
        // COLLECTIONS
        {
            type: 'script',
            category: 'collections',
            methodology: 'Data Centric Pitch',
            content: {
                use_case: 'Collections',
                user_reference: 'NOV',
                kpi: 'Doubling dunning volume',
                unit_impact: '$170M in freed working capital'
            },
            verbatim_script: "NOV ran 76,000 automated follow-ups, doubling dunning and freeing $170M in working capital."
        },
        {
            type: 'script',
            category: 'collections',
            methodology: 'Data Centric Pitch',
            content: {
                use_case: 'Collections',
                user_reference: 'Nidec',
                kpi: 'Cut past dues by 50%',
                unit_impact: '10x more emails, 4x more calls'
            },
            verbatim_script: "Nidec cut past dues by 50% with AI agents driving 10 times more emails and 4 times more calls."
        },
        {
            type: 'script',
            category: 'collections',
            methodology: 'Data Centric Pitch',
            content: {
                use_case: 'Collections',
                user_reference: 'Red Bull',
                kpi: 'Recovered $6.2M from past dues',
                unit_impact: 'Doubling call volume'
            },
            verbatim_script: "Red Bull recovered $6.2M from past dues by doubling call volume and tripling email reach with our AI agents."
        },
        {
            type: 'probing',
            category: 'collections',
            methodology: 'Discovery',
            questions: [
                "Does your team spend any time at all on prioritizing the accounts for collections?",
                "What kind of data do collectors rely on when determining account risk or urgency?",
                "What if you knew the accounts that are not going to pay before the due date? What kind of impact would that have?"
            ]
        },

        // CASH APP
        {
            type: 'script',
            category: 'cash_app',
            methodology: 'Data Centric Pitch',
            content: {
                use_case: 'Cash Application',
                user_reference: "L'Oréal",
                kpi: 'Hit 96% auto-posting',
                unit_impact: 'Million invoices processed'
            },
            verbatim_script: "L'Oréal hit 96% auto-posting for over a million invoices by pulling and matching remittance data from emails, portals, and checks."
        },
        {
            type: 'script',
            category: 'cash_app',
            methodology: 'Data Centric Pitch',
            content: {
                use_case: 'Cash Application',
                user_reference: 'DXP',
                kpi: '90% payment auto-posting',
                unit_impact: 'Eliminated bank key-in fees'
            },
            verbatim_script: "DXP hit 90% payment auto-posting and eliminate bank key-in fees by pulling and matching payment data directly from banks."
        },
        {
            type: 'script',
            category: 'cash_app',
            methodology: 'Data Centric Pitch',
            content: {
                use_case: 'Cash Application',
                user_reference: 'Bluelinx',
                kpi: 'Auto-matches 90% of invoices',
                unit_impact: 'Saves nearly $200K in lockbox fees'
            },
            verbatim_script: "Bluelinx now auto-matches 90% of invoices from emails, portals, and other sources and saves nearly $200K in lockbox fees."
        },
        {
            type: 'probing',
            category: 'cash_app',
            methodology: 'Discovery',
            questions: [
                "Does your team spends any time all to capture remittances from emails, checks or portals?",
                "What does the process look like when remittance information is missing or delayed from any of these channels?",
                "What impact would you expect if remittances where matched with payemnts and cash was posted on the same day?"
            ]
        },

        // DEDUCTION
        {
            type: 'script',
            category: 'deduction',
            methodology: 'Data Centric Pitch',
            content: {
                use_case: 'Deduction Management',
                user_reference: 'Danone',
                kpi: 'Recovered over $25M in invalid deductions',
                unit_impact: 'Analyzed a million claims'
            },
            verbatim_script: "Danone recovered over $25M in invalid deductions by analyzing a million claims based on past trends."
        },
        {
            type: 'script',
            category: 'deduction',
            methodology: 'Data Centric Pitch',
            content: {
                use_case: 'Deduction Management',
                user_reference: 'Red Bull',
                kpi: 'Flags twice the invalid claims',
                unit_impact: 'Recovers $7.5M in invalid deductions'
            },
            verbatim_script: "Red Bull now flags twice the invalid claims based on past trends and recovers $7.5M in invalid deductions."
        },
        {
            type: 'probing',
            category: 'deduction',
            methodology: 'Discovery',
            questions: [
                "Does your team spend any time at all in downloading claims from customer portals?",
                "I know that there can be multiple reasons for deductions, how are you currently assigning codes to them?",
                "What impact would it make if every deduction had backup documents, reason codes and a validity analysis automatically attached to them?"
            ]
        },

        // CREDIT
        {
            type: 'script',
            category: 'credit',
            methodology: 'Data Centric Pitch',
            content: {
                use_case: 'Credit Risk',
                user_reference: 'Chevron Phillips',
                kpi: 'Zero bad debt for four years',
                unit_impact: 'Doubling reviews, cutting approval time in half'
            },
            verbatim_script: "Chevron Phillips has had zero bad debt for four years by doubling reviews while cutting approval time in half."
        },
        {
            type: 'probing',
            category: 'credit',
            methodology: 'Discovery',
            questions: [
                "Does your team regularly re-evaluate customer credit risk after the initial onboarding?",
                "What happens when a potential risk is identified and orders are blocked?",
                "What impact do you think it would have if you could predict the blocked order?"
            ]
        },

        // EIPP
        {
            type: 'script',
            category: 'eipp',
            methodology: 'Data Centric Pitch',
            content: {
                use_case: 'EIPP',
                user_reference: 'Konica Minolta',
                kpi: 'Saved $5.5M in card fees',
                unit_impact: '83% rise in e-payment adoption'
            },
            verbatim_script: "Konica Minolta saved $5.5M in card fees by driving an 83% rise in e-payment adoption with Compliance agent globally."
        },
        {
            type: 'probing',
            category: 'eipp',
            methodology: 'Discovery',
            questions: [
                "Do a lot of your customers pay via credit card?",
                "How does your team typically keep track of the fees incurred across various payment channels?",
                "How significant would the effect be if you could migrate most of your customers to ePayments without incurring a surcharge?",
                "Are you currently using a portal where your customers can check and pay the invoices?",
                "How do your customers typically access invoices?",
                "What impact would it have if your customers had a central portal to access and pay the invoices?"
            ]
        },

        // R2R
        {
            type: 'script',
            category: 'r2r',
            methodology: 'Data Centric Pitch',
            content: {
                use_case: 'Record to Report',
                user_reference: 'Konica Minolta',
                kpi: 'Reduced close time from 30 days to 7 days',
                unit_impact: '1% fix in Journal Entries cuts close time by a day'
            },
            verbatim_script: "Konica Minolta reduced close time from 30 days to 7 days and obsereved that even 1% fix in Journal Entries can cut close time by a day"
        },
        {
            type: 'probing',
            category: 'r2r',
            methodology: 'Discovery',
            questions: [
                "1) Are you currently matching intercompany transactions manually?",
                "2) Do you have recurring post-close surprises tied to intercompany mismatches?",
                "3) Do your auditors usually bring up intercompany as a red flag?",
                "1) What does your intercompany reconciliation process look like today?",
                "2) When mismatches happen, how long does it usually take to track down the root cause?",
                "3) How does your team currently ensure both sides of a transaction are aligned before the close?",
                "1) Would it help if the system flagged one-sided transactions as they happen?",
                "2) Are intercompany issues more process-driven, or are they due to system gaps across entities?",
                "3) How confident are you in the completeness and accuracy of intercompany balances before audit season?"
            ]
        },

        // AP
        {
            type: 'script',
            category: 'accounts_payable',
            methodology: 'Data Centric Pitch',
            content: {
                use_case: 'Accounts Payable',
                user_reference: 'Caliber Collision',
                kpi: 'Automated 8 million invoices',
                unit_impact: 'Saved over $2M annually'
            },
            verbatim_script: "More than 200 customers like Caliber Collision automated 8 million invoices and saved over $2M annually by eliminating manual invoice entry and flagging duplicates."
        },
        {
            type: 'probing',
            category: 'accounts_payable',
            methodology: 'Discovery',
            questions: [
                "Does your team spend any time in extracting invoice data from emails or PDFs?",
                "Do you run into any situations where duplicate invoices or overpayments slip through your AP process?",
                "How do you currently measure AP efficiency — for example, cycle time, cost per invoice, or error rates?",
                "If your team could automatically do invoice entry and flag risky invoices before they got close to approval? Do you think it will add a positive impact?"
            ]
        }
    ],
    midmarket: [
        // COLLECTIONS
        {
            type: 'script',
            category: 'collections',
            methodology: 'Data Centric Pitch',
            content: {
                use_case: 'Collections',
                user_reference: 'Teletrac Navman',
                kpi: 'Reduce DSO by 45 days',
                unit_impact: 'Identifying low-risk customers'
            },
            verbatim_script: "Teletrac Navman reduce DSO by 45 days by identifying low-risk customers and automating dunning emails."
        },
        {
            type: 'script',
            category: 'collections',
            methodology: 'Data Centric Pitch',
            content: {
                use_case: 'Collections',
                user_reference: 'Yaskawa',
                kpi: 'Reduced DSO by 5.5 days',
                unit_impact: '90% Collection Effectiveness Index'
            },
            verbatim_script: "Yaskawa reduced DSO by 5.5 days by prioritizing aging invoices achieving 90% Collection Effectiveness Index."
        },
        {
            type: 'probing',
            category: 'collections',
            methodology: 'Discovery',
            questions: [
                "Does your team spend any time on priotizing the accounts for collections?",
                "What kind of data do collectors rely on when determining account risk or urgency?",
                "What if you knew the accounts that are not going to pay before the due date? What kind of impact would that have?"
            ]
        },

        // CASH APP
        {
            type: 'script',
            category: 'cash_app',
            methodology: 'Data Centric Pitch',
            content: {
                use_case: 'Cash Application',
                user_reference: 'Kichler',
                kpi: 'Achieve 90% automated cash application',
                unit_impact: 'Remittance prediction'
            },
            verbatim_script: "Kichler achieve 90% automated cash application by using AI agents for remittance prediction"
        },
        {
            type: 'probing',
            category: 'cash_app',
            methodology: 'Discovery',
            questions: [
                "Do you capture less than 100% remittances from emails, checks or portals automatically?",
                "What does the process look like when remittance information is missing or delayed from any of these channels?",
                "What impact would you expect if remittances where matched with payemnts and cash was posted on the same day?"
            ]
        },

        // DEDUCTION
        {
            type: 'script',
            category: 'deduction',
            methodology: 'Data Centric Pitch',
            content: {
                use_case: 'Deduction',
                user_reference: 'Blackhawk',
                kpi: 'Reduced 96% open deductions',
                unit_impact: 'Resolve them 95% faster'
            },
            verbatim_script: "Blackhawk reduced 96% open deductions across 42 BUs and resolve them 95% faster using our AI agents."
        },
        {
            type: 'probing',
            category: 'deduction',
            methodology: 'Discovery',
            questions: [
                "Does your team spend any time in downloading claims from customer portals?",
                "I know that there can be multiple reasons for deductions, how are you currently assigning codes to them?",
                "What impact would it make if every deduction had backup documents and reason codes automatically attached to them?"
            ]
        },

        // CREDIT
        {
            type: 'script',
            category: 'credit',
            methodology: 'Data Centric Pitch',
            content: {
                use_case: 'Credit',
                user_reference: 'Yaskawa',
                kpi: 'Achieved zero bad debt',
                unit_impact: 'Boosted FTE productivity by 30%'
            },
            verbatim_script: "Yaskawa achieved zero bad debt by tripling credit reviews which boosted FTE productivity by 30%."
        },
        {
            type: 'probing',
            category: 'credit',
            methodology: 'Discovery',
            questions: [
                "Does your team regularly re-evaluate customer credit risk after the initial onboarding?",
                "What happens when a potential risk is identified and orders are blocked?",
                "What impact do you think it would have if you could predict  he blocked order"
            ]
        },
        // AP
        {
            type: 'script',
            category: 'accounts_payable',
            methodology: 'Data Centric Pitch',
            content: {
                use_case: 'Accounts Payable',
                user_reference: 'Caliber Collision',
                kpi: 'Automated 80% of the invoices',
                unit_impact: 'Saved over $2M annually'
            },
            verbatim_script: "Caliber Collision automated 80% of the invoices and saved over $2M annually by eliminating manual invoice entry and flagging duplicates."
        },
        {
            type: 'probing',
            category: 'accounts_payable',
            methodology: 'Discovery',
            questions: [
                "Do you have teams extracting invoice data from emails or PDFs?",
                "How do you currently ensure that duplicate invoices or overpayments don’t slip through your AP process?",
                "What kind of impact would it make if you could automatically do invoice entry and flag risky invoices before they ever got close to approval?"
            ]
        }
    ]
};
