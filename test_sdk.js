const { HfInference } = require('@huggingface/inference');

const hf = new HfInference(process.env.HF_API_KEY || "");

async function run() {
  const models = [
    "Qwen/Qwen2.5-72B-Instruct",
    "meta-llama/Llama-3.2-1B-Instruct",
    "HuggingFaceH4/zephyr-7b-beta"
  ];
  
  for (const model of models) {
    try {
      console.log("Testing:", model);
      const out = await hf.chatCompletion({
        model: model,
        messages: [{ role: "user", content: "Say hi" }],
        max_tokens: 10
      });
      console.log("SUCCESS:", out.choices[0].message.content);
      return; // Stop on first success
    } catch (e) {
      console.error(`Failed ${model}:`, e.message || e);
    }
  }
}
run();
