const test = require("node:test");
const assert = require("node:assert/strict");
const { Groq, groqModels } = require("../app/groq");
const { Agnes, agnesModels } = require("../app/agnes");
const { services } = require("../app/ai");
const {
  availableKey,
  saveConfig,
  readKey,
  credentials,
  defaults,
} = require("../app/providers");

const reply = (message) => Response.json({ choices: [{ message }] });
const storage = {
  isEncryptionAvailable: () => true,
  encryptString: (s) => Buffer.from(s),
  decryptString: (b) => b.toString(),
};
const clients = {
  groq: {
    Client: Groq,
    base: "https://api.groq.com/openai/v1",
    key: "gsk_synthetic",
    label: "Groq",
    variable: "GROQ_API_KEY",
    models: groqModels,
  },
  agnes: {
    Client: Agnes,
    base: "https://apihub.agnes-ai.com/v1",
    key: "sk-synthetic-agnes",
    label: "Agnes AI",
    variable: "AGNES_API_KEY",
    models: agnesModels,
  },
};
function client(id, request, overrides = {}) {
  return new clients[id].Client(
    clients[id].key,
    {
      model: defaults[id],
      preferences: "",
      arm() {},
      cancel() {},
      status() {},
      frame: async () => "data:image/jpeg;base64,AA==",
      act: assert.fail,
      error: assert.fail,
      done: assert.fail,
      ...overrides,
    },
    request,
  );
}
// The first request of a turn, as the service would get it.
async function sent(id, overrides, ...questions) {
  const bodies = [];
  const session = client(
    id,
    async (url, options) => {
      assert.equal(url, clients[id].base + "/chat/completions");
      assert.equal(options.redirect, "error");
      assert.equal(options.headers.Authorization, "Bearer " + clients[id].key);
      bodies.push(JSON.parse(options.body));
      return reply({ content: "A browser window" });
    },
    { done() {}, ...overrides },
  );
  for (const question of questions) await session.ask(question);
  return bodies;
}

test("Groq gets the model, image and tool, one call at a time and without thinking", async () => {
  const [body] = await sent("groq", {}, "What is on my screen?");
  assert.equal(body.model, "qwen/qwen3.8-27b");
  assert.equal(body.stream, true);
  assert.equal(body.parallel_tool_calls, false);
  assert.equal(body.reasoning_effort, "none");
  assert.equal(body.messages.at(-1).content[1].type, "image_url");
  assert.equal(body.tools[0].function.name, "desktop");
});

test("Groq's thinking level goes only to models known to have it", async () => {
  const [body] = await sent("groq", { model: "other/vision" }, "What is this?");
  assert.equal(body.reasoning_effort, undefined);
  assert.equal(body.parallel_tool_calls, false);
});

test("a question about the conversation sends Groq no tools and no tool settings", async () => {
  const [, body] = await sent(
    "groq",
    {},
    "What is on my screen?",
    "What did I just ask?",
  );
  assert.equal(body.tools, undefined);
  assert.equal(body.parallel_tool_calls, undefined);
  assert.doesNotMatch(JSON.stringify(body.messages), /image_url/);
});

test("Agnes gets the model, image and tool with thinking off", async () => {
  const [body] = await sent("agnes", {}, "What is on my screen?");
  assert.equal(body.model, "agnes-3.0-flash");
  assert.equal(body.stream, true);
  assert.deepEqual(body.chat_template_kwargs, { enable_thinking: false });
  assert.equal(body.reasoning_effort, undefined);
  assert.equal(body.parallel_tool_calls, undefined);
  assert.equal(body.messages.at(-1).content[1].type, "image_url");
  assert.equal(body.tools[0].function.name, "desktop");
});

const headers = { "Content-Type": "text/event-stream" };
const chunk = (delta, finish_reason = null) =>
  "data: " +
  JSON.stringify({ choices: [{ index: 0, delta, finish_reason }] }) +
  "\n\n";
const call = (index, id, steps) => ({
  tool_calls: [
    {
      index,
      id,
      type: "function",
      function: { name: "desktop", arguments: JSON.stringify({ steps }) },
    },
  ],
});
const click = [{ action: "click", x: 867, y: 844, effect: "none" }];

for (const id of Object.keys(clients)) {
  const { label, base, key, variable, models } = clients[id];

  test(`${label} runs a streamed tool call once and never sends two pictures`, async () => {
    const actions = [],
      answers = [],
      pictures = [];
    await client(
      id,
      async (_, options) => {
        pictures.push(options.body.match(/"image_url":/g).length);
        return pictures.length > 1
          ? reply({ content: "Saved" })
          : new Response(
              chunk({ role: "assistant", content: "" }) +
                chunk(call(0, "call_0", click)) +
                chunk({}, "tool_calls") +
                "data: [DONE]\n\n",
              { headers },
            );
      },
      {
        act: async (steps) => {
          actions.push(steps);
          return "Executed";
        },
        done: (answer) => answers.push(answer),
      },
    ).ask("Click Save");
    assert.deepEqual(actions, [click]);
    assert.deepEqual(answers, ["Saved"]);
    // Groq takes at most three pictures in one request, and Agnes four.
    assert.deepEqual(pictures, [1, 1]);
  });

  test(`${label} sends no input for a cut-off reply or two calls at once`, async () => {
    for (const [body, expected] of [
      [chunk(call(0, "call_0", click)), new RegExp(label + " ended early")],
      [
        chunk(call(0, "call_0", click)) +
          chunk(call(1, "call_1", click)) +
          chunk({}, "tool_calls") +
          "data: [DONE]\n\n",
        /Unsupported tool request/,
      ],
    ]) {
      const errors = [];
      await client(id, async () => new Response(body, { headers }), {
        error: (message) => errors.push(message),
      }).ask("Click Save");
      assert.equal(errors.length, 1);
      assert.match(errors[0], expected);
    }
  });

  test(`${label} failures name ${label} and keep the reply private`, async () => {
    const errors = [];
    for (const status of [401, 402, 403, 429, 500])
      await client(id, async () => new Response("private " + key, { status }), {
        error: (message) => errors.push(message),
      }).ask("What is this?");
    assert.deepEqual(errors, [
      `Check your ${label} API key.`,
      `${label} needs more credits.`,
      `${label} returned 403. Check model availability.`,
      `${label} rate limit reached. Try again shortly.`,
      `${label} returned 500.`,
    ]);
  });

  test(`${label} lists models only with a key and never follows a redirect`, async () => {
    assert.deepEqual(
      await models("", () => assert.fail("no request without a key")),
      [],
    );
    await models(key, async (url, init) => {
      assert.equal(url, base + "/models");
      assert.equal(init.redirect, "error");
      assert.equal(init.headers.Authorization, "Bearer " + key);
      assert(init.signal);
      return Response.json({ data: [] });
    });
    await assert.rejects(
      models("bad", async () => ({ ok: false, status: 401 })),
      new RegExp(label + " model list unavailable"),
    );
  });

  test(`${label} saves its own key, rejects others and removes it cleanly`, () => {
    const prefs = {
      provider: id,
      key,
      preferences: "",
      model: defaults[id],
    };
    const before = { deepseekSecret: "deepseek-secret" };
    const config = saveConfig(before, prefs, storage, {});
    assert.equal(config.deepseekSecret, before.deepseekSecret);
    assert.equal(readKey(id, config, storage, {}), key);
    assert(!JSON.stringify(credentials(config, {})).includes(key));
    const env = { [variable]: "from-environment" };
    assert.equal(readKey(id, config, storage, env), "from-environment");
    assert.deepEqual(credentials(config, env)[id], {
      saved: true,
      env: variable,
    });
    assert.throws(
      () => saveConfig({}, { ...prefs, key: "" }, storage, {}),
      new RegExp(`Enter your ${label} API key`),
    );
    const after = saveConfig(
      config,
      { ...prefs, key: "", remove: true },
      storage,
      {},
    );
    assert.equal(readKey(id, after, storage, {}), "");
    assert.equal(after.deepseekSecret, before.deepseekSecret);
  });
}

test("a key for another service is refused before it's saved", () => {
  const save = (provider, key) =>
    saveConfig(
      {},
      { provider, key, preferences: "", model: defaults[provider] },
      storage,
      {},
    );
  for (const [provider, key, message] of [
    ["agnes", "sk-or-v1-abc", /OpenRouter/],
    ["agnes", "vck_abc", /Vercel/],
    ["agnes", "AIzaSyExample", /Google/],
    ["agnes", "sk-proj-abc", /OpenAI/],
    ["agnes", "sk-tr-v1-abc", /TrustedRouter/],
    ["agnes", "gsk_abc", /Choose Groq/],
    ["groq", "sk-0123456789", /beginning with gsk_/],
    ["groq", "sk-tr-v1-abc", /TrustedRouter/],
    ["groq", "vck_abc", /Vercel/],
    ["deepseek", "gsk_abc", /Choose Groq/],
    ["api", "gsk_abc", /Choose Groq/],
  ])
    assert.throws(() => save(provider, key), message, provider + " " + key);
  // Your own server can use any kind of key.
  const custom = {
    provider: "custom",
    baseUrl: "https://gateway.example.com/v1",
    key: "gsk_abc",
    preferences: "",
    model: "any",
  };
  const config = saveConfig({}, custom, storage, {});
  assert.equal(readKey("custom", config, storage, {}), "gsk_abc");
});

test("Groq's list keeps active models that see and use tools", async () => {
  const sees = {
    active: true,
    input_modalities: ["text", "image"],
    output_modalities: ["text"],
    supported_features: ["tools", "reasoning"],
  };
  const list = await groqModels("gsk_synthetic", async () =>
    Response.json({
      data: [
        null,
        { ...sees, id: 17 },
        { ...sees, id: "bad id" },
        { ...sees, id: "qwen/qwen3.8-27b" },
        { ...sees, id: "retired/vision", active: false },
        { ...sees, id: "text/only", input_modalities: ["text"] },
        { ...sees, id: "no/tools", supported_features: ["reasoning"] },
        { ...sees, id: "draws/pictures", output_modalities: ["image"] },
        { ...sees, id: "broken/list", input_modalities: "image" },
        { id: "whisper-large-v3", active: true },
        { ...sees, id: "a/vision" },
      ],
    }),
  );
  assert.deepEqual(list, [{ id: "a/vision" }, { id: "qwen/qwen3.8-27b" }]);
});

test("Agnes's list leaves out models that make pictures or video", async () => {
  const list = await agnesModels("sk-synthetic", async () =>
    Response.json({
      data: [
        null,
        { id: 17 },
        { id: "agnes-3.0 flash" },
        { id: "agnes-3.0-pro" },
        { id: "agnes-3.0-flash" },
        { id: "agnes-image-2.1-flash" },
        { id: "agnes-video-v2.0" },
        { id: "agnes-sys1-1.0" },
        { id: "other-3.0" },
      ],
    }),
  );
  assert.deepEqual(list, [{ id: "agnes-3.0-flash" }, { id: "agnes-3.0-pro" }]);
});

test("adding a Groq or Agnes key never reroutes an existing connection", () => {
  const added = { GROQ_API_KEY: "gsk_x", AGNES_API_KEY: "sk-x" };
  for (const [id, name] of [
    ["gemini", "GEMINI_API_KEY"],
    ["api", "OPENAI_API_KEY"],
    ["openrouter", "OPENROUTER_API_KEY"],
    ["vercel", "AI_GATEWAY_API_KEY"],
    ["deepseek", "DEEPSEEK_API_KEY"],
    ["trustedrouter", "TRUSTEDROUTER_API_KEY"],
  ])
    assert.equal(availableKey({}, { ...added, [name]: "x" }), id);
  assert.equal(availableKey({}, added), "groq");
  assert.equal(availableKey({}, { AGNES_API_KEY: "sk-x" }), "agnes");
});

test("setup warns about services that may learn from what people send", () => {
  assert.deepEqual(
    services.filter((s) => s.learns).map((s) => s.name),
    ["Google", "Agnes AI"],
  );
});
