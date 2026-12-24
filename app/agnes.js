const { WhisperGateway } = require("./vercel");
const { validModel } = require("./providers");

const base = "https://apihub.agnes-ai.com/v1";
async function agnesModels(key, request = fetch) {
  if (!key) return [];
  const response = await request(base + "/models", {
    headers: { Authorization: "Bearer " + key },
    signal: AbortSignal.timeout(8000),
    redirect: "error",
  });
  if (!response.ok) throw Error("Agnes AI model list unavailable.");
  const { data } = await response.json();
  // The list has names only. Chat models are agnes-3.0-flash and the like, and
  // all of them can see. agnes-image-… and agnes-video-… make pictures instead.
  return data
    .filter((m) => validModel("agnes", m?.id) && /^agnes-\d/.test(m.id))
    .map(({ id }) => ({ id }))
    .sort((a, b) => a.id.localeCompare(b.id));
}

class Agnes extends WhisperGateway {
  static stream = true;
  static label = "Agnes AI";
  static endpoint = base + "/chat/completions";
  // Short answers matter more than long thinking for one click at a time.
  options() {
    return {
      ...super.options?.(),
      chat_template_kwargs: { enable_thinking: false },
    };
  }
}
module.exports = { Agnes, agnesModels };
