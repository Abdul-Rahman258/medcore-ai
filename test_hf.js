const hfApiKey = process.env.HF_API_KEY || "";

async function testChatModel(modelName) {
  const MODEL_URL = "https://router.huggingface.co/hf-inference/v1/chat/completions";
  const response = await fetch(MODEL_URL, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${hfApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: modelName,
      messages: [{ role: "user", content: "Hello" }],
      max_tokens: 10,
    }),
  });
  const text = await response.text();
  console.log(`[${modelName}] Status: ${response.status} - Response: ${text.substring(0, 100)}`);
}

async function run() {
  await testChatModel("Qwen/Qwen2.5-72B-Instruct");
  await testChatModel("microsoft/Phi-3-mini-4k-instruct");
  await testChatModel("meta-llama/Llama-3.2-1B-Instruct");
  await testChatModel("HuggingFaceH4/zephyr-7b-beta");
}
run();
