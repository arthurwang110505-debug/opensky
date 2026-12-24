# Opensky design

This is how Opensky looks, reads and behaves, and why. Follow it for anything a person can see or hear. It’s written for people and coding agents alike, and `npm run check` enforces the parts a test can check.

| File | What it’s for |
| --- | --- |
| [DESIGN.md](DESIGN.md) | The rules, the foundations and the decisions |
| [design/FLOWS.md](design/FLOWS.md) | Every step a person can take, including when things go wrong |
| [design/SCREENS.md](design/SCREENS.md) | A picture of every screen, with its name |
| [design/COMPONENTS.md](design/COMPONENTS.md) | Measurements, states, behavior and accessibility of each part |
| [design/prototype.html](design/prototype.html) | Every screen, working. Open it in a browser |
| [design/tokens.json](design/tokens.json) | Colors, sizes, corners and timing. `npm run design` turns it into [app/tokens.css](app/tokens.css) |

**Where things stand.** The prototype is the design, and the app follows it on Mac and Windows. Linux uses the same windows but hasn’t been tested with them yet. [What’s built](#whats-built) lists the gaps.

## The idea

Opensky is for people who don’t want to learn another app. They say what they want, see it happen and stay in charge.

Opensky is a small glass cloud at the top of the screen, with its pointer inside. It’s the logo itself. A rounded strip below it says what’s happening. Anything longer opens under that. The surfaces are plain, light gray with white cards in light mode and near black in dark mode, so the words and the cloud stand out. While Opensky listens, the cloud puffs up with your voice. While it works, the pointer moves about in it, and you see the same pointer on your screen.

The layout follows [OpenAI Skydive](https://openai.com/index/meet-skydive/), so people who know one can use the other: an orb on top, a strip, a black answer, white notes. The rest feels like macOS: cards of rows in Settings, small colored symbols, calm motion. The logo is made the way Skydive’s is, soft and round with a pointer inside, but the cloud and the drawing are Opensky’s own.

## Rules

Cite these by number in reviews.

1. **One main button per screen.** It’s blue and says what happens next: “Turn on microphone”, not “OK”. In setup it sits at the bottom in the middle, in a sheet on the right.
2. **Never a dead end.** Every refusal, wrong click, lost connection and expired key has a screen that says what happened and offers the next step. Setup can always be finished.
3. **Opensky picks, people can change it.** Show one recommendation, with “Suggested” on it. Keep the rest one level down. Nobody should have to know what a model is.
4. **Ask only when a mistake would cost something.** Opening, finding, reading and filling in never ask. The question names the action, and the line under it shows exactly what will be sent, moved or paid. Silence means no.
5. **Anything you can click, you can say,** except approving a payment or a deletion. Anything you can say, you can type. Any visible button can be reached with the keyboard.
6. **Stop is always one step away** while Opensky is listening, working, recording or waiting. It’s a black circle, white in dark mode, at the right end of the bar every time.
7. **Say where things go.** When a voice, screen, key or message leaves the computer, name who receives it on the same screen.
8. **Whole rows are buttons.** If a row has a switch or a “Turn on”, clicking anywhere on it works, including the circle.
9. **Small until needed.** The bar is 240 by 82 with its orb, and its strip is 34 high. It grows only to show something, and shrinks back.
10. **No raw values.** Colors, text sizes and corners come from the tokens. If none fits, change the tokens in their own commit and say why.
11. **Nothing smaller than 13 px,** nothing below 4.5:1 contrast for words, and no meaning carried by color alone.
12. **Feel native.** Use each system’s words, corner shapes, menus and keys. Never draw a fake system dialog in the real app.

## Words

Write as if you’re helping a friend who is good at their job and has no interest in computers.

| Do | Don’t |
| --- | --- |
| “Let Opensky hear you” | “Grant microphone permission” |
| “Click and type” | “Accessibility” (unless pointing at that exact label in System Settings) |
| “Google didn’t accept your key” | “Error 401: invalid credentials” |
| “Not sent. Your message to Sam is still here.” | “Operation cancelled” |
| “Allow” | “Allow once”, “Confirm”, “OK” |

- Headings have at most six words. They say where you are or what happened, with no full stop. Questions keep their question mark.
- One sentence of support, two at most. If it needs three, the screen is doing too much.
- Name the thing, then the way out: “Your server isn’t answering. Check that it’s on and on the same network.”
- Use the names people see: “this Mac”, “this PC”, “this computer” on Linux. “Menu bar” and “Dock” on a Mac, “tray” and “taskbar” on Windows.
- Buttons are verbs. The quiet choice says what will happen too: “Type instead”, “Don’t send”, “Not now”.
- Sentence case everywhere. Curly quotes. No exclamation marks, no emoji, no “please” and no “oops”.
- Say “Opensky”, not “we” or “I”. Only a reply from the AI says “I”.
- Examples come from ordinary life: a budget, a folder of screenshots, a message to Sam. Someone should understand the example in one second.
- Every string goes through `tr()` and needs a translation in [app/i18n.js](app/i18n.js). Leave room for text 40% longer. Names and typed text use `dir="auto"`.

## Foundations

### Color

Opensky follows the system: white surfaces with dark words in light mode, near black surfaces with white words in dark mode. The colors below are names in [tokens.json](design/tokens.json). A color with two values there has one for each mode. Two things look the same in both: an answer is black, and a note on the screen is white.

| Use | Token |
| --- | --- |
| Words to read first, then supporting words, then hints | `text`, `text-2`, `text-3` |
| Bar, sheets and menus | `surface`, a little see-through |
| Setup, and every surface when people ask for less transparency | `surface-solid` |
| A card of rows, on a surface | `group` |
| The chosen part of a segmented control, and key caps | `raised` |
| The light along the top edge of a surface | `shine` |
| Fields set into a surface | `well` |
| Quiet buttons and their hover | `fill`, `fill-hover` |
| The main button | `accent` with `on-accent` text |
| Stop, and Send while you type | `strong` with `on-strong` |
| An answer | `bubble` with `on-bubble` text |
| Switches that are on, the field you’re typing in, boxes and numbers on the screen | `accent` |
| A note on the screen | `paper` with `ink` text |
| The pointer | From `ice` through `sky` to `indigo`, with a `paper` edge |
| The tile behind a symbol in Settings and setup | `tint-blue`, `tint-green`, `tint-orange`, `tint-pink`, `tint-violet`, `tint-gray` |
| It worked | `ok` with a tick |
| It needs you | `warn` with a dash |
| Recording or destroying | `stop`, always with words |

`sky`, `ice`, `indigo`, `violet` and `snow` belong to the logo and the orb. `tip`, `navy` and `dusk` are the pointer. `dawn` is the first light on the first setup screen. Never put words on them. A symbol’s tile is a decoration too: its color never carries a meaning, and the words are beside it.

Red is rare on purpose. If something is merely off, it’s amber and there’s a way to turn it on.

### Type

Use the system font: San Francisco on a Mac, Segoe UI on Windows, the desktop’s own on Linux. It’s already on the computer, covers every language and looks at home.

| Token | Size | Weight | Used for |
| --- | --- | --- | --- |
| `display` | 30 | 700 | One heading per setup screen |
| `title` | 26 | 600 | Practice, the recommended choice |
| `heading` | 17 | 600 | Headings in sheets and cards |
| `lead` | 16 | 400 | The sentence under a display heading |
| `body` | 15 | 400 | Cards in setup |
| `label` | 14 | 400, 600 on buttons | Bar, sheets, settings, menus |
| `caption` | 13 | 400 | Second lines. The smallest allowed |

Headings tighten slightly (−0.012 to −0.022 em). Numbers that change or line up use tabular figures. Keys and addresses use the system monospace font.

### Space, corners and depth

Space in steps of 4: `4, 8, 12, 16, 20, 24, 40`. Setup is one centered column, 60 px from each side. Text in a sheet starts 16 px in.

Corners get smaller as things nest: window 26, sheet 24, card 20, tile 12, control 10. Windows and Linux use tighter corners (8, 12, 8, 8, 6), set by the `.win` class. Don’t write platform corners by hand.

Opensky’s surfaces have a 1 px `line` edge, a `shine` along the top and one soft shadow below. Inside a surface, only things that move or press have a shadow: key caps, a switch and the chosen part of a segmented control.

### Motion

| Token | Time | Used for |
| --- | --- | --- |
| `quick` | 200 ms | Hover, press, a menu opening |
| `move` | 400 ms | The bar changing width, a switch |
| `arrive` | 700 ms | A setup screen arriving, 70 ms between parts |

Everything uses `ease-out`: it starts fast and settles slowly, as windows do on a Mac. Nothing bounces, spins for decoration or delays a click. Motion always explains something: where the bar went, that Opensky is busy, what it pressed.

With Reduce Motion on, things appear in place, the pointer in the cloud stays in its place, and the voice shape shows level without travelling.

### Icons

Draw icons on a 24 px grid with a 1.8 px rounded line and no fill. A symbol beside a setting is white on a small colored tile. Always pair an icon with words, except for these five: microphone, stop, back, close and settings. Those still need an accessible name.

## Accessibility

A screen isn’t finished until all of this is true.

- Every control has a role, a name and a visible focus outline (2 px `accent`, 3 px away).
- Tab follows reading order. Return presses the main button, except in an approval, where focus starts on the way out. Escape closes the top layer, and during a task it stops Opensky.
- Changes of state are announced politely: “Listening”, “Working”, “Done”, the question, the reply. Progress isn’t announced more than once every few seconds.
- Click targets are at least 30 px high in the bar and 38 px in setup.
- Reduce Transparency and Increase Contrast swap `surface` for `surface-solid`.
- At 200% text size, sheets grow downward and scroll. Nothing is cut off.
- Dragging always has another way. In the permission step, people can press Return on the tile.
- Sound is never the only signal.

## Each system

| | macOS | Windows 11 | Linux |
| --- | --- | --- | --- |
| Lives in | Menu bar, Dock or both | Tray, taskbar or both | Tray, where the desktop has one |
| Setup closes with | Round button, top left | Square ×, top right | Square ×, top right |
| Shortcut | ⌃ Space | Ctrl + Space | Ctrl + Space. On GNOME with Wayland, people add it in Settings |
| Microphone | Asks once, then only in System Settings | No prompt, a switch in Settings | Not built in yet |
| Seeing and clicking | Two permissions, dragged into a list | None | One “Share your screen” dialog |
| Menus | Opensky’s own menu. The Dock menu is drawn by macOS | Opensky’s own menu | Drawn by the desktop |

The system’s own prompts in the prototype only show what people will see. Never redraw them in the app.

## Change something

This works the same for a person or an agent.

1. **Find it.** Look in [SCREENS.md](design/SCREENS.md) for the picture and its name, then in [FLOWS.md](design/FLOWS.md) for what comes before and after.
2. **Reuse first.** Build from [COMPONENTS.md](design/COMPONENTS.md). A new component needs a reason the existing ones don’t cover.
3. **Draw it in the prototype.** Edit `design/prototype.html`. For a new screen, add a line to `SCREENS`: a name, a title, one sentence on why it’s there and a function that opens it. Include the screens for “no”, “not now” and “it failed”.
4. **Explain it.** Add the new name to FLOWS.md. If a component changed, update its entry in COMPONENTS.md.
5. **Build the files.** Run `npm run design`, then `npm run design:screens -- <name>` to photograph it. Look at the picture.
6. **Build it in the app** with the names from `app/tokens.css`. Match the picture.
7. **Run `npm run check`** and put before and after pictures in the pull request.

Changing a rule or token needs its own pull request. Say what it fixes, and update the decision list below.

### What the tests check

[test/design.test.js](test/design.test.js) fails when:

- `app/tokens.css`, the prototype or SCREENS.md don’t match their sources
- a screen has no picture, no reason or no place in FLOWS.md
- a component in COMPONENTS.md no longer exists in the prototype
- a color pair falls below its contrast in light or dark mode, or a text size below 13 px
- an app style file gains a raw color, text size or corner. [legacy.json](design/legacy.json) holds the number each older file may still have. It can only go down

Tests can’t judge whether a screen is clear. Reviewers do, with the rules above.

## The audit behind this

Checked in December 2026 against the earlier app and the first version of this prototype.

| Found | Now |
| --- | --- |
| Voice didn’t work until you installed Whisper yourself | Speech is included on Mac and Windows. Setup proves it works before asking for anything else |
| Setup asked people to choose between AI connections they’d never heard of | One recommendation and three alternatives |
| Nearly every click needed approval, so people would stop reading | Asks only when a mistake would cost something |
| While waiting for approval, Opensky stopped listening | Say “Allow” or the other button |
| “No” at a system prompt left people stuck | Every refusal has its own way back |
| A 360 by 62 bar covered what people were working on | A strip 240 by 34 under the orb, wider when you type. Clicks beside the orb reach the window behind. Pointing at the microphone keeps it in place |
| On Windows, only in the tray. On a Mac, always in two places | People choose |
| 18 text sizes and 26 corner sizes | 7 and 7, from the tokens |
| White text on two blues that were too light to read | One darker `accent` for anything with words |
| Text at 11 and 12 px | 13 px or larger |
| Menus offered “Start listening” while already busy, or with the microphone off | Menus show only what works now, and put the fix first |
| “Change” three times in a row in Settings | The whole row opens, and shows its current value |
| A power bill as the example, which needed explaining | A budget spreadsheet in a browser |

## Decisions

| Decision | Why |
| --- | --- |
| The look follows Skydive, in light and dark mode | Night blue in both modes looked out of place on a light desktop. People who have seen Skydive know where to look |
| The logo and the pointer stay Opensky’s own | Nobody should think OpenAI made this |
| The pointer of the logo, everywhere | The same short, round shape in the app icon, in the orb and on the screen tells people who is clicking. The one before it had thin, sharp corners and looked unfriendly |
| Settings looks like System Settings | People already know how to read cards of rows with a symbol beside each |
| Setup is plain, with one picture per step | The moving landscape took attention away from the one thing to do |
| ChatGPT is the recommended AI | Most people already have an account, and there’s no key to find |
| Speech turns into text on the computer by default | Private, free and works with every AI. Live models can hear you directly if you choose one |
| Google keys start with Gemini 4 Live | It follows the screen as you talk. Setup says your voice goes to Google |
| OpenAI, OpenRouter and Vercel keys start with GPT-6.1 Terra | Sees the screen well and answers quickly |
| On-device AI starts with Qwen3-VL 2B | Small enough for most computers. Larger ones are in Settings |
| Your own server is a main choice, not an advanced one | People who run one look for it first |
| Opensky asks before moving, sending, buying, deleting, sharing or recording, and not for normal clicks and typing | People stop reading questions they see all day. “Every click and keystroke” is in Settings |
| Paying and deleting need a click or a key | A video playing on the computer could say “Allow” |
| The button says “Allow” | “Allow once” suggests there’s a hidden “always” |
| Opensky waits 24 seconds, then cancels | Nobody should come back to find something was sent |
| Practice happens on the real desktop | Dark mode and tidying screenshots are useful, and easy to undo |
| Opensky never restarts by itself to update | It could be in the middle of something |
| Updates are on for everyone, after one message that names GitHub | Most people never look for one, and a notification is easy to miss. Nobody should learn later that Opensky contacted someone |
| A waiting update installs when Opensky quits | Nobody has to do anything, and nothing gets interrupted |

## What’s built

| Part | In the app today | Still needed |
| --- | --- | --- |
| The new look, on every screen, in light and dark | Yes | Look at it on a real Mac, Windows and Linux desktop |
| Built-in speech on Mac and Windows | Yes | Test on a real Windows PC. Linux |
| Setup with voice first and practice | Yes | – |
| Dragging Opensky into System Settings | Built | Test with a signed app. **+** in the list works too |
| Approval by voice | Yes | – |
| Asking only when it matters | Yes | – |
| ChatGPT connector installed for you | Yes | Test on a computer that never had it |
| Private AI on this computer | Yes | Measure on a Windows PC without a graphics card |
| GPT-6.1 Terra, Gemini and others with a key | Yes | – |
| Your own server on the home network | Yes | – |
| Tray, taskbar and Dock choice | Yes | Test on Windows |
| Pointer, box, underline and numbers | Yes | – |
| [Cursor](design/COMPONENTS.md#cursor) and [highlight ring](design/COMPONENTS.md#highlight-ring) | No | The app uses the pointer mark for both |
| The helper follows the System Settings window | No | It stays at the bottom of the screen |
| Keys encrypted on the computer | Yes | – |

Update this table in the same pull request that builds something.
