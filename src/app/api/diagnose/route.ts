import { NextResponse } from "next/server";
import { HfInference } from "@huggingface/inference";

export async function POST(req: Request) {
  try {
    const { symptoms, location } = await req.json();

    if (!symptoms || !location) {
      return NextResponse.json({ error: "Symptoms and location are required." }, { status: 400 });
    }

    const hfApiKey = process.env.HUGGINGFACE_API_KEY;
    if (!hfApiKey) {
      return NextResponse.json({ 
        error: "Server Error: Hugging Face API key is missing." 
      }, { status: 500 });
    }

    const hf = new HfInference(hfApiKey);

    const systemPrompt = `You are MedCore, a highly specialized Medical AI. The user is located in ${location}. Analyze their symptoms and provide the output STRICTLY as a JSON object with exactly these four keys:
"diagnosis": (A differential diagnosis, top 3 conditions with brief explanations),
"doctors": (Recommendations on which type of local doctor or specialist to consult in ${location}, and mention a couple of famous hospitals there),
"medicines": (General over-the-counter medicine suggestions relevant to their symptoms, including a rough estimate of expected prices in the local currency of ${location}),
"disclaimer": (A strong disclaimer that this is not professional medical advice).
Do NOT include any markdown formatting like \`\`\`json outside the object, just return the raw JSON object.`;

    const out = await hf.chatCompletion({
      model: "Qwen/Qwen2.5-72B-Instruct",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Symptoms: ${symptoms}` }
      ],
      max_tokens: 800,
      temperature: 0.1,
    });

    let diagnosisRaw = out.choices[0]?.message?.content || "{}";
    
    // Strip markdown code blocks if the LLM adds them
    if (diagnosisRaw.startsWith("```json")) {
      diagnosisRaw = diagnosisRaw.replace(/```json/g, "").replace(/```/g, "").trim();
    } else if (diagnosisRaw.startsWith("```")) {
      diagnosisRaw = diagnosisRaw.replace(/```/g, "").trim();
    }

    let parsedResult;
    try {
      parsedResult = JSON.parse(diagnosisRaw);
    } catch (e) {
      // Fallback if the LLM didn't return perfect JSON
      parsedResult = {
        diagnosis: diagnosisRaw,
        doctors: "Could not parse specific doctors from AI response.",
        medicines: "Could not parse specific medicines from AI response.",
        disclaimer: "This is not medical advice."
      };
    }

    return NextResponse.json({ result: parsedResult });

  } catch (error: any) {
    console.error("Hugging Face SDK Error:", error);
    return NextResponse.json({ 
      error: error.message || "Failed to connect to the Hugging Face Medical AI. Please try again." 
    }, { status: 500 });
  }
}
