const { WhisperGateway } = require("./vercel");
const { validModel, hasCapability } = require("./providers");

const base = "https://api.groq.com/openai/v1";
async function groqModels(key, request = fetch) {
  if (!key) return [];
  const response = await request(base + "/models", {
    headers: { Authorization: "Bearer " + key },
    signal: AbortSignal.timeout(8000),
    redirect: "error",
  });
  if (!response.ok) throw Error("Groq model list unavailable.");
  const { data } = await response.json();
  return data
    .filter(
      (m) =>
        validModel("groq", m?.id) &&
        m.active !== false &&
        hasCapability(m.input_modalities, "image") &&
        hasCapability(m.output_modalities, "text") &&
        hasCapability(m.supported_features, "tools"),
    )
    .map(({ id }) => ({ id }))
    .sort((a, b) => a.id.localeCompare(b.id));
}

class Groq extends WhisperGateway {
  static stream = true;
  static label = "Groq";
  static endpoint = base + "/chat/completions";
  payload(messages, dialogue) {
    return {
      ...super.payload(messages, dialogue),
      // Only one tool call can run per reply, and Groq allows several.
      ...(dialogue ? {} : { parallel_tool_calls: false }),
    };
  }
  // Short answers matter more than long thinking for one click at a time.
  // Groq refuses a level the model doesn't have, so leave the others alone.
  options() {
    return {
      ...super.options?.(),
      ...(this.model.startsWith("qwen/qwen3")
        ? { reasoning_effort: "none" }
        : {}),
    };
  }
}
module.exports = { Groq, groqModels };
