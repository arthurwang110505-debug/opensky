-- Copy the lines you want into ~/.config/hypr/bindings.lua.
-- Change the chords if your keymap already uses them.
o.bind("SUPER + ALT + O", "Open Tapumo", "tapumo")
o.bind("SUPER + ALT + ESCAPE", "Stop Tapumo", "tapumo --stop")

hl.window_rule({
    name = "tapumo-bar",
    match = { title = "^Tapumo$" },
    float = true,
    pin = true,
    move = { "monitor_w * 0.5 - window_w * 0.5", 40 },
})
hl.window_rule({
    name = "tapumo-annotations",
    match = { title = "^Tapumo Overlay$" },
    float = true,
    no_focus = true,
    no_initial_focus = true,
    move = { 0, 0 },
    size = { "monitor_w", "monitor_h" },
})
