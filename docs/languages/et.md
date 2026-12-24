[← Keeled](README.md) · Eesti · [English](../../README.md)

<p align="center">
  <a href="https://github.com/arthurwang110505-debug/opensky"><img src="../social.png" width="600" alt="Tapumo"></a>
</p>

# Tapumo — Parim avatud lähtekoodiga alternatiiv OpenAI Skydive’ile

**Tapumo on tasuta tehisintellekti abil töötav töölauaabiline macOS-i, Windowsi ja Linuxi jaoks.** Ütle või kirjuta, milliseid rakendusi avada, kuhu klõpsata ja mida eri akendesse sisestada. Kasuta [ChatGPT](#models)-d Codexi kaudu või vali [Gemini Live](#models). Võrguühenduseta saad töötada [Ollama](#local) ja [Whisper](#local)iga.

Tapumo põhineb Saad Kamali projektil [Opensky](https://github.com/saadkamal/opensky). Demovideotes on näha Opensky.

**[Allalaadimine](#install)** · [Ostlemine häälkäskudega · 33 s](https://saadkamal.github.io/opensky/#demo) · [Alustamine](#start) · [Tapumo ja OpenAI Skydive’i võrdlus](#compare)

<p align="center">
  <a href="https://saadkamal.github.io/opensky/#demo"><img src="../demo/opensky.gif" width="640" alt="Ostlemine häälkäskudega · 33 s"></a>
</p>

**„Kas saad arvustusi näidata?“** Opensky leiab roosa kaamera lehelt ühe arvustuse ja märkab, et see käib valge mudeli kohta.

[Kohalikud käsud](#commands) · [Ühendused ja mudelid](#models) · [Kasutamine võrguühenduseta](#local) · [Kui kiiresti Tapumo reageerib?](#latency) · [Kulud](#cost) · [Käivitamine lähtekoodist](#build-from-source)

<a id="install"></a>

## Allalaadimine

**Tapumo jaoks ei ole veel valmis paigaldusfaile.** [Käivitamine lähtekoodist](#build-from-source) · [Linux / Omarchy](../linux.md)

X11 vajab tööriista `xdotool`. Hyprlandis kasuta korraga ainult üht aktiivset ekraani. [Omarchy / Hyprland](../linux.md)

[GNOME / Wayland](../linux.md#gnome-on-wayland)

Otsi uuendusi tegumirea ikoonist või menüüst **Settings → More → Updates**. Tapumo laadib uued versioonid kord päevas GitHubist alla ja paigaldab need, kui selle sulged. `tar.gz`-arhiivi uuendad ise.

## Ostlemine häälkäskudega

Demos leiab Opensky JB Hi-Fi poest roosa Instax Mini 13 kaamera, avab arvustuse ja lisab kaamera soovi korral ostukorvi. Salvestus tehti Linuxis ChatGPT ja GPT-6.3 Astra režiimiga Fast. Tegelik katse kestis 73 sekundit. 33-sekundilisest klipist lõigati pausid välja ning lisati sünteetiline jutustus ja muusika.

[![Vaata subtiitritega](../demo/shopping-preview.jpg)](https://saadkamal.github.io/opensky/#demo)

[**Vaata subtiitritega · 33 s**](https://saadkamal.github.io/opensky/#demo) · [MP4](https://saadkamal.github.io/opensky/demo/shopping.mp4)

[![2048 → LibreOffice → Excalidraw → ESA/Webb · 3:40](../demo/stargazing-preview.jpg)](https://saadkamal.github.io/opensky/#stargazing)

[**2048 → LibreOffice → Excalidraw → ESA/Webb · 3:40**](https://saadkamal.github.io/opensky/#stargazing)

<a id="start"></a>

## Alustamine

1. Ava Tapumo ja järgi seadistust. See proovib mikrofoni, aitab valida tehisaru ja küsib vajalikku ligipääsu.
2. Kontot pole? Vali **Decide later** ja vii seadistus lõpuni. Seejärel kirjuta ribale `label Tere` ja vajuta <kbd>Enter</kbd>. Korraks ilmub silt. [`open downloads`](../commands.md) avab allalaadimiste kausta.
3. Tapumo küsib enne, kui midagi saadab, ostab, kustutab, teisaldab või salvestab. Vajuta või ütle **Allow**. Maksmiseks või kustutamiseks tuleb klõpsata või vajutada klahve.

<kbd>Ctrl</kbd> + <kbd>Space</kbd> · **Ask Tapumo**

Hääl on Macis ja Windowsis kaasas. Seal muudetakse kõne vaikimisi tekstiks sinu arvutis. Otsevestluses läheb sinu hääl sellele tehisarule. Ka ChatGPT kuuleb sind otse, kui **Turn speech into text on this computer** on väljas, nagu see Linuxis alguses on. Enne rääkimist vaata **Settings → Voice**. Kui mikrofon on väljas, ava **Settings → Access**.

> [!IMPORTANT]
> Nupp **Stop** lõpetab seansi. Kui süsteemiülesed kiirklahvid toimivad, peidab kaks vajutust klahvile <kbd>Esc</kbd> ühe sekundi jooksul ka käsuriba.
>
> Gemini Live ja MiniCPM Live saavad heli ja põhiekraani pilti ka siis, kui sa ei räägi. MiniCPM töötleb neid kohapeal. Valikuga **Start listening when Tapumo opens** algab jagamine käivitamisel. Sulge privaatsed aknad. [SECURITY.md](../../SECURITY.md)

### Tapumo eesti keeles

Vali menüüs **Settings → Voice → Language** eesti keel ja proovi käsku `Keri alla`. Häälkäskude keeletugi sõltub mudelist. Keele vahetamiseks kasuta valikut **Automatic**. Võrguühenduseta kõnetuvastuseks paigalda mitmekeelne Whisper. [Whisper](../benchmarks/whisper.md)

`Keri alla` · `Keri üles` · `Ava kalkulaator` · `Ava brauser`

| **Ask Tapumo** | **Settings** |
| --- | --- |
| ![Ask Tapumo](../screenshots/bar-reply.png) | ![Settings](../screenshots/settings-main.png) |
| **Your AI** | **Access** |
| ![Your AI](../screenshots/setup-ai.png) | ![Access](../screenshots/setup-access.png) |

[**Voice**](../screenshots/settings-voice.png) · [**Ask before**](../screenshots/settings-ask.png) · [**More**](../screenshots/settings-more.png)

<a id="commands"></a>

## Kohalikud käsud

Lõpeta jagamine nupuga **Stop**. Sisesta korraga üks käsk. Tuvastatud käsud täidetakse kohapeal, muud päringud võidakse saata teenusepakkujale.

| Käsk | Tulemus |
| --- | --- |
| `open calculator` · `open files` · `open browser` | Avab kalkulaatori, failihalduri või brauseri. |
| `scroll down` · `scroll up 400` | Kerib hiirekursori all olevat sisu. |
| `click` · `type Hello` | Klõpsab kursori asukohas või kirjutab aktiivsesse aknasse „Hello“. |
| `press primary+a` | Valib kõik klahvidega ⌘A või Ctrl+A. |
| `label Look here` | Kuvab korraks sildi. |
| `screenshot` | Asendab lõikepuhvri sisu ekraanipildiga. |
| `record 3` | Salvestab kausta Videos või Movies helita WebM-video pikkusega 1–15 sekundit. |

Saad proovida ka neid ingliskeelseid käske. [`open downloads` · `next tab` · `zoom in` · `a little more`](../commands.md)

<a id="compare"></a>

## Tapumo ja OpenAI Skydive’i võrdlus

| | Tapumo | [OpenAI Skydive](https://openai.com/index/meet-skydive/) |
| --- | --- | --- |
| Allalaadimine | [macOS · Windows · Linux](#install) | [ChatGPT · macOS 26+](https://learn.chatgpt.com/docs/features/skydive) |
| Ühendused ja mudelid | [ChatGPT · Gemini Live · OpenRouter](#models) · [Ollama · Whisper](#local) | OpenAI · ChatGPT |
| [Kulud](#cost) | $0 · [MIT](../../LICENSE) | [ChatGPT Pro · Business Premium](https://learn.chatgpt.com/docs/features/skydive) |

**Kas mul on vaja ChatGPT-d?** Ei. Sisseehitatud käsud töötavad ilma kontota. Pilveteenused võivad olla tasulised.

**Kas hääljuhtimine töötab ka võrguühenduseta?** Jah. **Keep it on this Mac** / **this PC** — Privaatne ja tasuta pärast üht 1.9 GB allalaadimist. [Kasutamine võrguühenduseta](#local)

**Mida saan Tapumolt paluda?** „Näita mulle mikrofoni vaigistamise nuppu.“

[Tapumo vs. OpenAI Skydive (English)](../../README.md#tapumo-vs-openai-skydive) · [FAQ (English)](../../README.md#frequently-asked-questions)

<a id="models"></a>

## Ühendused ja mudelid

| **Settings → Your AI** | Ühendused ja mudelid |
| --- | --- |
| **Use ChatGPT** | Kasutab sinu ChatGPT paketti. |
| **Keep it on this Mac** / **this PC** | Privaatne ja tasuta pärast üht 1.9 GB allalaadimist. |
| **Use an API key** | OpenAI · Google · OpenRouter · Vercel · DeepSeek · TrustedRouter · Groq · Agnes AI |
| **Connect your own server** | [Ollama](../local.md#ollama) · [MonstarX Studio](../local.md#monstarx-studio) · LM Studio · vLLM · Azure OpenAI |

| **Use an API key** | **Model** | **Live conversation** |
| --- | --- | --- |
| [OpenAI API](https://platform.openai.com/api-keys) | `gpt-6.1-terra` | `gpt-realtime-2.1` |
| [Google AI Studio](https://aistudio.google.com/apikey) | `gemini-4-neon` | `gemini-4-live` |
| [OpenRouter API](https://openrouter.ai/settings/keys) | `openai/gpt-6.1-terra` | `google/gemini-3.8-live` |
| [Vercel AI Gateway](https://vercel.com/d?to=%2F%5Bteam%5D%2F%7E%2Fai-gateway%2Fapi-keys) | `openai/gpt-6.1-terra` | – |
| [DeepSeek API](https://platform.deepseek.com/api_keys) | `deepseek-flash` | – |
| [TrustedRouter API](https://trustedrouter.com/console/api-keys) | `anthropic/claude-haiku-5.5` | – |
| [Groq API](https://console.groq.com/keys) | `qwen/qwen3.8-27b` | – |
| [Agnes AI API](https://platform.agnes-ai.com/settings/apiKeys) | `agnes-3.0-flash` | – |

`GEMINI_API_KEY` · `OPENROUTER_API_KEY` · `TRUSTEDROUTER_API_KEY` · `AI_GATEWAY_API_KEY` · `DEEPSEEK_API_KEY` · `GROQ_API_KEY` · `AGNES_API_KEY` · `OPENAI_API_KEY`

[What leaves your computer? (English)](../../SECURITY.md#what-leaves-your-computer)

<a id="local"></a>

## Kasutamine võrguühenduseta

- **Keep it on this Mac** / **this PC** — Privaatne ja tasuta pärast üht 1.9 GB allalaadimist.
- **Connect your own server** — Linuxis või oma mudeli jaoks käivita server ja sisesta selle aadress. Hääl vajab Linuxis Whisperit.

```sh
git clone https://github.com/saadkamal/monstarx-studio.git
cd monstarx-studio
npm run setup:opensky -- whisper
npm run opensky -- whisper
```

[Ollama](../local.md#ollama) · [MonstarX Studio](../local.md#monstarx-studio) · [Whisper](../local.md#add-voice-with-whisper)

<a id="latency"></a>

## Kui kiiresti Tapumo reageerib?

Vahetasin sünteetilise häälkäsu ajal sinise tausta punaseks. Kõik kaheksa API-katset, neli mudeli kohta, tuvastasid punase. Teine aeg on mediaan kõne lõpust esimese toimingutaotluseni enne klõpsu.

| Gemini Live | Ühendus | Kõne lõpp → toiming |
| --- | ---: | ---: |
| Gemini 4 Live · Google AI Studio | 0.83 s | **1.31 s** |
| Gemini 3.8 Live · OpenRouter | 3.47 s | **1.16 s** |

[OpenAI Skydive](https://learn.chatgpt.com/docs/features/skydive) · Ma ei leidnud kogu seanssi võimaldavat avalikku OpenAI API-t. Gemini Live võtab toimingute ajal vastu heli ja kuni ühe kaadri sekundis. [Gemini Live](https://aistudio.google.com/docs/live-api/capabilities#sending-video)

Minu 48 GB mäluga M3 Maxil kulus käsu „Scroll down“ lõpust kerimistaotluseni 369 ms ja uuesti proovides 309 ms. Whisper oli juba laaditud ja ekraanipilti polnud vaja. Seitsme juhtelemendi katses mõõtsin aega mälus olevast pildist märgi kontrollini, ka ebaõnnestumistel.

| Mudel | Mediaan | Tabamused |
| --- | ---: | ---: |
| Qwen3-VL 2B · Ollama | **1.14 s** | 7/7 |
| Gemma 3 4B · Ollama | 1.58 s | 1/7 |
| Qwen4 35B-A3B · MonstarX Studio | 1.77 s | 7/7 |
| Qwen3-VL 4B · Ollama | 2.33 s | 7/7 |
| Qwen3-VL 8B · Ollama | 4.94 s | 7/7 |

**MiniCPM Live**. Tuvastas värvimuutuse kõigil kuuel katsel. Tekstivastuse mediaan oli 1,31 s. Eraldi seansis vähendas Memory Saver suurimat mälukasutust 11,47-lt 9,89 GiB-ni.

[Arhitektuur](https://saadkamal.github.io/opensky/inside-opensky/) · [Mõõtmine](../latency.md) · [Algandmed](../benchmarks/)

<a id="cost"></a>

## Kulud

Rakendus on tasuta. Kohalikud käsud ja mudelid ei tekita API-kulu. Arvestasin tunnis 30 kuuesekundilise käsuga, igaühe kohta ühe toimingu ja järelpäringuga ning uue seansiga iga kolme käsu järel.

| API · USD | 1 h | 5 h | 8 h |
| --- | ---: | ---: | ---: |
| OpenAI · GPT-Realtime-2.1 mini | $0.22 | $1.10 | $1.76 |
| OpenAI · GPT-Realtime-2.1 | $1.33 | $6.63 | $10.61 |
| Vercel AI Gateway · Gemini 4 Neon Fast | $0.92 | $4.58 | $7.34 |
| OpenRouter · Gemini 4 Neon | $0.55 | $2.76 | $4.41 |
| Gemini Live · 10 min / h | $0.63 | $3.15 | $5.04 |
| Gemini Live · 60 min / h | $3.08 | $15.39 | $24.63 |

Gemini Live’i kahe rea vahel erineb vaid ekraani ja mikrofoni jagamise aeg. [Hinnad ja eeldused](../costs.md)

## Probleemide lahendamine

- Kui riba ei ilmu, vali **Ask Tapumo** ja kontrolli kiirklahvi. Hyprlandis seadista ka `tapumo --stop`.
- Kui klõpsud ei tööta, proovi tavalist akent ja kontrolli jaotist **Settings → Access**. Macis ava rakendus pärast loa andmist uuesti.

<a id="build-from-source"></a>

## Käivitamine lähtekoodist

Rakendus, testid ja paketid valmisid [GPT-6.3 Astra](https://developers.openai.com/api/docs/models/gpt-6.3-astra) abil Codexis.

Kasuta Node.js 24 ja npm-i. Linuxis paigalda esmalt töölaua tööriistad.

```sh
git clone https://github.com/arthurwang110505-debug/opensky.git
cd opensky
npm ci
npm start
```

| Käsk | Tulemus |
| --- | --- |
| `npm run check` | Kontrollib vormingut ja käivitab kohalikud testid. |
| `npm run smoke` | Testib kasutajaliidest tehisandmetega. |
| `npm run test:gemini` | Mõõdab API viivitust. Võib olla tasuline. [Gemini Live](../latency.md#run-it-yourself) |
| `npm run test:local -- ollama` | Testib mudelit näidispiltidega. [Ollama](../latency.md#local-models) |
| `npm run pack` · `npm run dist` | Loovad rakenduse kausta või levitamiseks mõeldud paketid. |

## Kaastöö ja litsents

Vea korral lisa operatsioonisüsteem, käsk ja tulemus. Eemalda võtmed ja isikuandmed. [Teata veast](https://github.com/arthurwang110505-debug/opensky/issues/new?template=bug.yml) · [CONTRIBUTING.md](../../CONTRIBUTING.md)

MIT-litsents lubab rakendust kasutada, muuta ja oma versiooni levitada. Tapumo kontot pole vaja. Välistel teenustel ja mudelitel on oma tingimused. [MIT](../../LICENSE) · [Autorid](../../demo/README.md#credits)
