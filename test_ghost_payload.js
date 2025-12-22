const transcript = `00:00:03 - (3)Harsh Singh: Hello. 00:00:09 - (2)Nisha Somasunderam: Hello. Hello. ... (Truncated for brevity, full context assumed)`;

const companyUrl = "https://cassels.com/";
const linkedinUrl = "https://www.linkedin.com/in/nsoma/";

async function runTest() {
    console.log("Testing Ghost Buster with User Data...");
    try {
        const res = await fetch('http://localhost:3000/api/ghost-buster', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                companyUrl,
                linkedinUrl,
                transcript
            })
        });

        const data = await res.json();
        console.log("Response Status:", res.status);
        console.log("Response Data:", JSON.stringify(data, null, 2));
    } catch (e) {
        console.error("Test Failed:", e);
    }
}

runTest();
