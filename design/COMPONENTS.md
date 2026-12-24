# Components

Build new screens from these. Each entry names its selector in [prototype.html](prototype.html), so you can open the real thing and read its styles. Sizes are in px at 100%. Names like `label` and `well` are tokens from [tokens.json](tokens.json), available in the app as `var(--size-label)` and `var(--color-well)`.

Every component needs a hover, pressed, focused and disabled state, and works with the keyboard, Reduce Motion and a longer language. Entries below only mention what’s special.

| In the bar | In setup | Shared | On the screen |
| --- | --- | --- | --- |
| [Bar](#bar) | [Setup window](#setup-window) | [Button](#button) | [Marks](#marks) |
| [Orb](#orb) | [Step dots](#step-dots) | [Text link](#text-link) | [Cursor](#cursor) |
| [Sheet](#sheet) | [AI choice](#ai-choice) | [Status circle](#status-circle) | [Highlight ring](#highlight-ring) |
| [Voice shape](#voice-shape) | [Microphone button](#microphone-button) | [Row](#row) | |
| [Approval](#approval) | [Card](#card) | [Switch](#switch) | |
| [Notice](#notice) | [Key or address field](#key-or-address-field) | [Segmented control](#segmented-control) | |
| [Reply](#reply) | [Key caps](#key-caps) | [Choice list](#choice-list) | |
| [Settings page](#settings-page) | [Permission helper](#permission-helper) | [Progress line](#progress-line) | |
| [Menu](#menu) | [Practice coach](#practice-coach) | [Privacy line](#privacy-line) | |
| | [Summary chips](#summary-chips) | | |

## Bar

`.bar` holds `.pill` · see `bar`, `bar-typing`, `bar-listening`, `bar-working`

Opensky’s home. Everything in daily use grows out of it and returns to it.

```
                    [ orb 56 ]
[ 15  words 8 round button 26  4 ]   34 high, 8 under the orb
```

| Property | Value |
| --- | --- |
| Height | 82 in all: the orb at 56 and the strip at 34, less 8 where they meet |
| Width of the strip | 240 idle or pointed at, 320 typing, otherwise fitted to its words, 400 at most |
| Corner | `pill` |
| Fill | `surface`, edge `line`, `shine` along the top |
| Text | `label`, cut with … only as a last resort |
| Place | Centered at the top of the work area, 7 below the menu bar. People can drag it by the orb, and it returns there |

| State | Words | Right end |
| --- | --- | --- |
| Idle | “Ask Opensky…” in `text-3` | Microphone |
| Pointed at or typing | Their words | Settings, then the microphone, or Send once there are words |
| Listening | “Listening”. The orb shows the voice shape | Stop |
| Working | What it’s doing, such as “Reading your budget”, or “Working”. The pointer moves about in the orb | Stop |
| Waiting | “Waiting for you”, with the voice shape if it can hear an answer | Stop |
| Recording | Red dot, “Recording, 0:04 of 0:10” | Stop |
| Paused | “Paused. You took over.” | **Carry on** |
| Done | What it did | Green tick, gone in 2 seconds |

**Behavior.** Width changes in `move` from the center, so the middle never jumps. The settings button has no size until it’s needed, but is always in the Tab order. When you point at the bar or tab to Settings, the button takes room from the field. The width stays the same and the microphone stays under the pointer. Stop replaces the microphone at the same end, in `strong`: black in light mode, white in dark mode.

**Accessibility.** The field is labelled “Ask Opensky”. State changes go to one polite live region.

**In the app.** `app/bar.html`, `app/bar.js`, `app/bar-bounds.js`. Resize the window before growing and after shrinking, so nothing is cut off during the animation. The clear areas beside the orb let clicks through on Mac and Windows. On Linux the whole window takes them.

## Orb

`.orb` · see `bar`, `bar-working`, `ready`

The cloud of Opensky’s logo, made of glass, with its pointer inside. The glass goes from `ice` through `sky` to `indigo`, with `violet` light at the bottom and a bright rim. Its flat bottom rests on the strip. 76 by 56 in the bar and 136 by 100 on the first setup step. The menu and the last setup step show the app icon, at 32 and 116.

The pointer rests in the cloud when Opensky is idle. When it listens, the cloud becomes the [voice shape](#voice-shape). When it works, the pointer goes from place to place in the cloud with a small press at each, 3.2 seconds a round. Meanwhile the cloud brightens a little, 1.6 seconds each way. Reduce Motion: both stay as they are. Drag it to move the bar. It’s decorative to a screen reader, because the words below it say the same thing.

**In the app.** `.orb` in `app/ui.css` shows `assets/cloud.svg` with `assets/pointer.svg` over it. The app icon is `assets/icon.svg` and the tray picture is `assets/tray.svg`, the cloud without its tile. `scripts/assets.js` makes the PNG files from them.

## Sheet

`.sheet` · see `bar-reply`, `settings`, `ask-send`

A card that opens 8 below the bar. The bar stays as it is.

| Property | Value |
| --- | --- |
| Width | 352 |
| Corner | `sheet` |
| Fill | `surface`, edge `line`, `shine` along the top |
| Padding | 14 above, 16 at the sides and below |
| Height | Fits its content, up to the bottom of the screen less 24. Then the content scrolls and the bar stays |

Opens in `move`. Escape closes it. Only one is ever open. If it would leave the screen it shifts sideways, then returns.

## Voice shape

`canvas[data-wave]` · see `bar-listening`

The cloud of the orb, moving with the voice. It proves the microphone works, so it must follow the real level. Never play a canned animation.

It takes the place of the still cloud, in the same colors. A louder voice makes its four puffs swell, each at its own pace, and its light brighter, and lifts the pointer a little. The bottom stays flat on the strip. In silence the light still drifts slowly, so it’s never mistaken for broken. Reduce Motion: the light changes in place. It’s decorative to a screen reader, which hears “Listening”.

## Approval

`.pic` is its picture · see `ask-send`, `ask-click`, `ask-pay`

A sheet that asks one question, below the bar with “Waiting for you” in it. **Allow** is `accent`, the way out is `fill`.

1. **The question**, `heading`. It names the action and what it touches: “Send this to Sam?”, “Pay $95.00?”
2. **Exactly what**, `label` in `text-2`. The real words, amount or place. Never a summary by the AI of its own plan.
3. **A picture**, 104 high, when Opensky will click something whose name might mislead. It’s a crop of the real screen with the target ringed.
4. **Two buttons**, equal width. The way out is on the left and says what it does: “Don’t send”. **Allow** is on the right.
5. **What to say**, when voice is on: “Say ‘Allow’ or ‘Don’t send’”. Paying and deleting say “Click Allow to pay. Voice can’t approve this.”

**Behavior.** Focus starts on the way out, so a stray Return can’t approve anything. The buttons ignore clicks for the first 400 ms. Escape and 24 seconds of silence mean no. If what’s on the screen changes while it’s open, the question closes and Opensky looks again.

**Security.** Text from a page or from the AI is shown as plain text, with line breaks and hidden characters made visible. It can’t change the question, the buttons or the size of the sheet. Long text scrolls, and Allow stays off until its end has been reached.

**Accessibility.** `alertdialog`, labelled by the question and described by the details.

**In the app.** `app/controls/review.html`, `review.js` and `question.js`. It’s a separate window that covers the bar, so nothing in the bar can answer. It never takes the keyboard from the app you’re using. Running a command and clicking something Opensky can’t read need a hand too, like paying and deleting.

## Notice

`note()` in the script · see `off-offline`, `update-daily`, `update-ready`

The same sheet with a heading, one or two sentences and two buttons. For anything that went wrong or needs a decision that isn’t an approval. Left is the quiet choice, right is the way forward. No icon and no red.

## Reply

`.long` · see `bar-reply`, `bar-long`

A black bubble below the bar, as wide as its words and 352 at most: `bubble` with `on-bubble` text, the same in light and dark mode. `body` at 1.45 line height, 11 above, 18 at the sides. Bold only for the answer itself. Lists and paragraphs are 10 apart. Grows to 262 high, then scrolls. If the answer is about something visible, ring it on the screen at the same time. Text can be selected and copied. Links open in the browser after showing where they go.

When the answer is complete and Opensky is idle, **Close** stays in the bar above the scrolling text. It clears the answer and hides the bar. While Opensky is listening, working or waiting, **Stop** stays available.

## Settings page

`.ph2` is its header · see `settings-ai`, `settings-voice`

A sheet whose first row is a 30 back button, a `heading` title and a 30 close button. A page takes the place of the bar. The main page keeps the bar instead, and its settings button becomes the close button. A click anywhere else closes Settings too, in the bar or in another app. It stays open while that would lose something: unsaved instructions, a shortcut being recorded, or a permission someone is turning on in the system’s settings. Pages never nest more than three deep. Each is made of rows, choice lists and at most one pair of buttons.

Rows that belong together share a card: `group` with corner `tile`, 12 from the next one, and a `line` between rows that starts where the words do. On the main page every row has a white symbol on a 28 tile, `.tint`. Lines and the hover color stay inside the card.

## Menu

`#menu` · see `menu-mac`, `menu-tray`

| Property | Value |
| --- | --- |
| Width | 250 from the menu bar or tray, 216 from the Dock or taskbar |
| Item | 28 high, 10 padding, corner `control`, text `label` |
| Shortcut hint | `caption` in `text-3`, right aligned |
| Selected item | `accent` with `on-accent` words, as in a Mac menu |
| Top | The app icon at 32, “Opensky”, and its state with a colored dot |

Order: the fix if something is off, Stop if busy, then Ask Opensky, Start listening, a line, Settings, Check for updates, a line, Quit. Leave out what can’t be used now. Don’t gray it out.

**Behavior.** Opens next to its icon and stays 10 inside the screen. Closes on a click elsewhere, Escape or a choice. Up, Down, Home, End and the first letter move through it.

**In the app.** `app/presence.js` decides the items. `app/menu.html` and `menu.js` draw them in a small window that closes on blur. The system draws the Dock menu and the Linux tray menu from the same items.

## Setup window

`#win` · see `welcome`

| Property | Value |
| --- | --- |
| Size | 720 by 596, fixed. On a smaller screen it scales down, 80% at most |
| Corner | `window` |
| Fill | `surface-solid` |
| Layout | One centered column, 60 from each side |
| Picture | At the top, 292 high, 56 down |
| Heading | Centered, 372 down, under the picture. Screens with a card put it at the top, 54 down |
| Support | One centered line in `text-2`, 34 em wide at most, broken evenly |
| Buttons | Quiet link, then the main button, centered 28 from the bottom. Back at the left |

One thing to read, one thing to do. Content arrives in `arrive`, heading first. The window steps aside for practice and for System Settings, then returns.

**In the app.** `app/setup.html`, `app/setup.js` and `app/setup.css` draw it. `app/setup-window.js` owns the windows and listens only to them.

## Step dots

`#steps` · see `mic`

Shows progress without “Step 3 of 7”. One 8 dot per step, centered 24 from the top of the window, with the current one in `text`. Decorative: a screen reader hears “Step 3 of 7” from the heading’s description.

## AI choice

`.way` · see `ai`

Four rows, one per choice, all the same size. Each has a 44 round icon, a `heading` and one `caption`, on `fill` with corner `card`. The recommendation comes first, with a blue icon and “Best for most people” in a blue pill at the right. Clicking goes straight there. There’s no “select, then Continue”.

## Microphone button

`.micbig` · see `mic`, `off-mic`

112 round, `accent` with an `on-accent` icon, with a ring that spreads out every 2.2 seconds until it’s pressed. Does the same as the main button below it. Off: gray with a line through it and no ring. Reduce Motion: a still ring.

## Card

`.card` · see `access`, `local`

Holds rows in setup. Corner `sheet`, 24 padding at the sides, `fill`, 336 high at most and then it scrolls. In the app, each permission is a card of its own. Never put a card in a card.

## Key or address field

`.keyw` holds `.key` · see `key`, `server`

52 high, corner `tile`, fill `well`, monospace 15. Keys are always hidden, with no way to reveal them. The result appears at the right end of the field: a status circle and the name of the service.

Recognition happens on the computer, from the start of the key. Nothing is sent until **Continue**. Focus shows a 2 px `accent` edge. Paste trims spaces and line breaks. The field never lands in logs, the clipboard history or an error message.

## Key caps

`.kc` in setup, `.caps` in Settings · see `shortcut`, `settings-shortcut`

Keys in `fill` with a side you can see. Labels match the keyboard: “control” and “space” on a Mac, “Ctrl” and “Space” on Windows. They move down 6 and turn `accent` when the real key is pressed. In setup they can also be clicked.

## Permission helper

`.helper` with `.tile` · see `access-drag`

Floats below System Settings. Left: a 74 tile to drag. Right: the instruction, what it turns on, **Not now** and two dots for the two permissions. A faint copy of the tile flies toward the list every 2.8 seconds until it’s dragged.

**Behavior.** Opensky checks the permission twice a second and moves on by itself. It should follow the System Settings window, and hide if that window closes. Return on the tile shows Opensky in Finder as another way to add it.

**In the app.** `app/helper.html` and `drag` in `app/setup-window.js`, with `webContents.startDrag`. It stays at the bottom of the screen for now. A development copy shows up in the list as Electron, so test this with a packaged app.

## Practice coach

`#coach` · see `practice-1`, `practice-3`

A panel at the bottom of the real desktop, 70 from each side. `title` heading with the words to say, one line of support, three dots, back and **Skip**. After a task, Skip becomes **Continue**. It never covers the bar or the window being used.

## Summary chips

`.sum` · see `ready`, `off-ready`

One chip for each thing that’s on. They’re centered under the words, in `fill`. Something that’s off is an amber button with “Turn on” in it. At most four.

## Button

`.btn` · `.btn.pri` is the main one, `.btn.sec` the quiet one

| | Setup | Sheet | In a row or the bar |
| --- | --- | --- | --- |
| Height | 42 | 36 | 30 to 34 |
| Text | `body` 600 | `label` 600 | `label` or `caption` 600 |
| Padding | 22 | 12 | 13 to 16 |

Corner `pill`, which becomes 8 on Windows. The main button is `accent` with `on-accent` text, the quiet one `fill`. Pressed: 97% size. Disabled: `fill` with half-strength text, and the reason is visible nearby. While working, it keeps its width and changes its words.

## Text link

`.link`

For the quiet way out in setup: “Continue without voice”. `label` in `text-2` with a thin underline. Never the only way forward, and never next to another link.

## Status circle

`.st` · `.st.ok`, `.st.no`, `.st.go`

24 in setup, 20 in the bar. Empty outline: not yet. Spinner: working. `ok` with a tick: on. `warn` with a dash: needs you. The shape carries the meaning, so it works without color. Always has words beside it.

## Row

`.ln` · see `access`, `settings`

A title, an optional second line in `caption`, and a value or control on the right. 15 above and below in setup, 9 in settings, with a `line` between rows. If it opens something, the whole row is a button with an arrow and shows its current value. If it has a switch, the whole row flips it.

## Switch

`.sw`

36 by 21. On is `accent`, off is gray. The knob’s position shows the state without color. Applies at once. If it can’t, it flips back and says why. `role="switch"` with the row’s title as its name.

## Segmented control

`.where` · see `settings`

Two or three short words, for choices that are easy to compare. 26 high, set into `well`. For anything longer, use a choice list. Arrow keys move between segments.

## Choice list

`.md` · see `key-google`, `settings-ask`

One of several, with a circle at the left. A name, then one sentence on why you’d pick it. The first is the recommendation, marked “Suggested”. If one can’t be used, it’s dimmed and the sentence says why. Use `radiogroup` with arrow keys.

## Progress line

`.prog` in setup, `.up1` in the bar · see `local-getting`, `update-getting`

Real progress only, with numbers beside it: “0.9 of 1.9 GB”. If there’s no number, use the spinner. Never moves backward.

## Privacy line

`.safe` · see `key`, `server-done`

A small lock and one sentence that says who receives what. Green when it stays private. Amber, `.safe.warn`, when others could see it. It sits right below the field it’s about, and its name changes as soon as Opensky knows the service.

## Marks

`.mk` · `.mk.pt` pointer, `.mk.bx` box, `.mk.li` underline, `.mk.nu` number · see `mark-label`, `mark-numbers`

Drawn over other apps, so they need to stand out on any background and look the same in light and dark mode. Boxes, lines and numbers are `accent` with a 2 px `paper` edge. Words are on a `paper` card in `ink`, 15 px. The pointer has the colors of the logo and a `paper` edge.

| Mark | Size | Place |
| --- | --- | --- |
| Pointer | 40, with a card for its words | Outside the target, pointing in. Never covers it |
| Box | 3 px line, corner `control` | 10 outside the target. Label below, or above near the bottom of the screen |
| Underline | 4 px | Just under the words |
| Number | 27 square or wider | Beside the target when there’s room, otherwise on its edge |

They appear in 500 ms, take no clicks and are left out of Opensky’s own screenshots. Labels stay on one line up to 280 wide, then wrap.

**In the app.** `app/overlay.html`, `app/overlay.js`, `app/label.css`, `app/controls/numbers.js`.

## Cursor

`#cur` · see `practice-1`, `bar-pointer`

The pointer of Opensky’s logo, 28 across in a drawing of 40. Short, with three round corners, `tip` through `navy` to `dusk`, a white edge and a soft blue shadow, so nobody mistakes it for their own. It’s a little slimmer than in the app icon, so it still reads as a pointer when it’s small. It fades in just below the first target and glides there before the click. On the way its tail trails behind by up to 12 degrees. As it presses it dips, and a thin ring spreads from its tip. The tip never leaves its place, so it always shows the exact spot.

People keep their own pointer and can use it while Opensky works. Moving the mouse never stops anything. The pointer stays between steps and leaves just after the last one. It’s left out of screenshots. With Reduce Motion it appears in place.

A Mac and Windows have one real pointer. When a button can’t be pressed directly, Opensky borrows it for a moment, clicks, and puts it back. On Linux it still drives the real one, so there’s no second pointer. It waits until the mouse rests before it clicks.

**In the app.** `app/pointer.js`, `app/overlay.js`, `app/label.css`.

## Highlight ring

`.ring` · see `bar-reply`, `practice-2`

A 3 px `sky` outline with a soft glow, 9 outside the target. For “look here” while a reply is open. Shrinks onto the target once, then stays still.
