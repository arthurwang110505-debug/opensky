# Linux and Omarchy

Tapumo on Linux x64 supports **X11**, and **Omarchy with Hyprland** on one active display. On X11 with several displays, Tapumo works on the one you’re using. You can also use the [GNOME desktop portal on Wayland](#gnome-on-wayland) or try a limited local mode on [niri and Sway](#niri-and-sway). Run it as your regular user.

## 1. Install the desktop tools

**On Omarchy**, check the [wlrctl AUR package](https://aur.archlinux.org/packages/wlrctl) before installing it. You may already have some of these tools.

```sh
sudo pacman -S --needed grim wtype xorg-xwayland
yay -S --needed wlrctl
```

**On X11**, install `xdotool` instead. The optional [One window only](commands.md#keep-other-windows-private) mode needs a 100% display scale and a window visible to the X11 and AT-SPI helpers. Wayland sessions use their existing sharing controls.

**On GNOME with Wayland**, install the portal dependencies if your Ubuntu installation lacks them.

```sh
sudo apt install python3-gi gir1.2-gst-plugins-base-1.0 gstreamer1.0-pipewire
```

For the tray icon, your desktop needs a status notifier host. To save an API key, unlock Secret Service or KWallet.

## 2. Install Tapumo

There are no ready-made Tapumo downloads yet. [Get the source](../README.md#build-from-source), then build both packages in the repository:

```sh
npm ci --ignore-scripts
npm run dist:linux
```

They appear in `dist/`. Choose one of them below.

### AppImage with in-app updates

Keep the AppImage in a writable directory. Run these commands from that directory.

```sh
chmod +x Tapumo-0.9.11-linux-x64.AppImage
./Tapumo-0.9.11-linux-x64.AppImage
```

The AppImage keeps itself up to date if it’s in a folder you can write to. Once a day, it gets new versions from GitHub and installs them when you quit. A message tells you before the first check. You can turn it off under **Settings → More → Updates**, or choose **Check for updates** there or in the tray. For the Omarchy bindings below, use the full path to the AppImage in place of `tapumo`.

### tar.gz with manual updates

If your distribution can’t run AppImages, unpack the archive and link the executable. For each update, build or download the new archive. If `~/.local/bin/tapumo` already exists, check where it points before updating it.

```sh
mkdir -p ~/.local/opt ~/.local/bin
tar -xzf Tapumo-0.9.11-linux-x64.tar.gz -C ~/.local/opt
ln -s ~/.local/opt/Tapumo-0.9.11-linux-x64/tapumo ~/.local/bin/tapumo
~/.local/bin/tapumo
```

Keep the executable and its resources together. Add `~/.local/bin` to your desktop session’s `PATH` if needed.

## 3. Set up shortcuts on Omarchy

Hyprland can intercept Ctrl + Space and Esc. Run `omarchy menu keybindings --print` to check for conflicts, then copy the [Tapumo shortcuts and window rules](../packaging/omarchy/tapumo.lua) into `~/.config/hypr/bindings.lua`. These rules use Omarchy’s Lua configuration and keep the bar floating.

| Shortcut | Terminal command | What it does |
| --- | --- | --- |
| Super + Alt + O | `tapumo` | Open Tapumo or bring the bar back. |
| Super + Alt + Esc | `tapumo --stop` | End the session and hide the bar. |

If Tapumo is outside your `PATH`, use the absolute path in both bindings. Try the stop shortcut before asking a model to control your desktop.

**Check the screen on Hyprland or X11.** When setup offers **Check screen**, press it to test one picture locally. Tapumo discards the picture. You can also use **Settings → Access → Check my computer**. On Hyprland, use one active display and make sure `hyprctl` and `grim` are available.

**Type in a native Wayland app on Hyprland.** In an app running through XWayland, `wtype` can enter different characters. Open the target app in Wayland mode or type that step yourself. Leave Tapumo’s own bar on XWayland. While a native Wayland app has focus, click **Allow** to approve a step. The X11 approval shortcut won’t reach that window.

## GNOME on Wayland

Open the AppImage or run `tapumo` from the extracted archive. Install the portal dependencies listed above first.

Tapumo asks GNOME for permission through the desktop portal. It doesn’t need root, a shell extension or access to raw input devices.

1. When setup reaches **Let Tapumo help on screen**, press **Choose a screen**. Later, use **Settings → Access → Check my computer** or run a command.
2. In GNOME’s dialog, choose a display and turn on **Allow Remote Interaction**. Keep **Remember This Selection** checked to skip the dialog next time.
3. Click **Share**. GNOME shows an orange indicator in the top bar while Tapumo can see and control your desktop. Click it to stop sharing. Stop in Tapumo ends sharing too, and so does finishing the permission check. Otherwise it ends after 90 seconds without a command. GNOME keeps the indicator up for at least 5 seconds, even if sharing ended sooner.

**Set a shortcut.** GNOME doesn’t let Tapumo register Ctrl + Space. In GNOME **Settings → Keyboard → View and Customize Shortcuts → Custom Shortcuts**, add one that runs `tapumo`, and another that runs `tapumo --stop`. Use the full path if it isn’t in your `PATH`.

**Take back control.** Click or press any key while Tapumo works. Moving the mouse doesn’t interrupt it, except during a click.

Tapumo waits for GNOME to confirm the pointer position before clicking. Questions, marks and recordings need exactly one Electron display that matches the one you chose in position and size. Tapumo allows for larger text and scaled monitors, where the two count in different units. If the match is missing or ambiguous, it stops.

**Typing in other languages.** GNOME can only press keys on your active keyboard layout. For other characters, Tapumo pastes the text and then puts your clipboard back. If you copy something in the meantime, it keeps your new copy. If it can’t save what’s on the clipboard first, it doesn’t paste.

**If typing pauses while something moves.** GNOME doesn’t say which window has the keyboard, so Tapumo makes sure the whole shared screen still looks the same before it types. A video or animation anywhere on it can pause the request. Pause the video, then choose **Carry on**. A single change, such as a notification, doesn’t pause it if you left the mouse and keyboard alone. Tapumo can look again, click the box and type.

**If Electron reports a sandbox error**, keep the sandbox enabled. Ask your system administrator to check the sandbox policy for your installation.

## niri and Sway

This experimental mode accepts `scroll`, `screenshot`, `open` and `label` in the bar on **one active display**. It skips connection setup, automatic listening and model requests. Quit any running copy of Tapumo first.

Use the full path to the AppImage in place of `tapumo` if you installed that version. Check that `XDG_CURRENT_DESKTOP` includes `niri` or `sway` and that `niri msg` or `swaymsg` works in the current session. Install `wlrctl` for scrolling and `grim` and `wl-clipboard` for screenshots.

```sh
TAPUMO_WAYLAND_LOCAL=1 tapumo --ozone-platform=wayland
```

1. From the tray, choose **Ask Tapumo**. Try `label Hello` or `open calculator`. Esc hides the focused bar. Use **Stop** in the tray or run `tapumo --ozone-platform=wayland --stop`. Global Esc is unavailable.
2. Focus a scrollable page and summon the bar again from the tray or a compositor shortcut bound to the launch command. Type `scroll down` and place the pointer on the visible part of the page outside the bar before pressing Enter. Tapumo waits for focus to return to the original window. **Scrolling goes to the pointer**, which can be over a different window.
3. Hide private content before trying `screenshot`. It copies the whole display to the clipboard without a portal prompt. Clipboard history may keep the image. At fractional scales, the image from `grim` can differ from the display mode by a pixel.

Tapumo exits if you request this mode without an identifiable niri or Sway Wayland session. Check `WAYLAND_DISPLAY`, the compositor socket and any stale Hyprland environment variables. Quit and relaunch without `TAPUMO_WAYLAND_LOCAL` to return to normal setup.

Keyboard commands including `type` and `press` are disabled because a focus change could send a key to another window. The helpers cannot verify the global pointer position or detect all physical input. Clicks, pointer movement, recording and numbered controls are unavailable.

## 4. Open Tapumo from a launcher

In a regular session, **Settings → Open at login** is optional. It writes `~/.config/autostart/tapumo.desktop`, or uses `$XDG_CONFIG_HOME` if you set it. The entry runs the AppImage when Tapumo is an AppImage, otherwise the installed executable, and adds `--login`. A login start waits in the tray without the bar, microphone or screen sharing. Press the shortcut or choose **Ask Tapumo** to begin. Turning the setting off removes the file.

An update can save the AppImage under a new name and remove the old one. Tapumo then points its own entry to the new file, or does so the next time it opens. It does that only if the old file is gone and you haven’t changed the `Exec` line.

Each entry Tapumo writes carries `X-Tapumo-Managed=true`. Tapumo only changes or removes a regular file with that marker. Tapumo leaves symlinks and files without that marker alone. If it finds one, it shows the setting as off and asks you to move the entry before it creates its own. An entry you disabled with `Hidden=true` or `X-GNOME-Autostart-enabled=false` counts as off, and turning the setting off removes it.

If the entry cannot be read, for example because something that is not a folder sits at `~/.config/autostart`, Settings still opens. The toggle is disabled and shows the path to fix, and turning the setting on or off never replaces what is in the way.

Choosing **Quit Tapumo** in the tray stops the app and its shortcut. If you enabled **Open at login**, Tapumo starts again the next time you sign in. On Omarchy, the [shortcut from step 3](#3-set-up-shortcuts-on-omarchy) can start it at any time.

For a desktop launcher that works while Tapumo is closed, save `~/.local/share/applications/tapumo.desktop` and point `Exec` at your AppImage or `tapumo` binary. Rename the AppImage to `Tapumo.AppImage` first, so an update keeps that name:

```ini
[Desktop Entry]
Type=Application
Name=Tapumo
Comment=Control your desktop by voice or text
Exec=/home/you/Applications/Tapumo.AppImage
Icon=tapumo
Terminal=false
```

Most desktops then list **Tapumo** in their launcher and let you pin it. With the Omarchy bindings from step 3, **Super + Alt + O** already runs `tapumo`, which launches it when it isn’t running and shows the bar when it is.

The experimental niri and Sway mode skips login settings. If you use that mode, disable regular autostart first and bind the command [above](#niri-and-sway) in your compositor. A second launch in a different mode will leave the running session alone.

## 5. Check your setup

For niri or Sway, use the four commands [above](#niri-and-sway). On other supported desktops, close private windows and open a blank document. Try these commands in the Tapumo bar.

| Type in the bar | What to check |
| --- | --- |
| `label Hello` | A temporary label appears on the desktop. |
| `screenshot` | Paste the captured image into a local image editor. |
| `type Hello` | The word “Hello” appears in the document when focus returns. |
| `scroll down` | Point at a scrollable page and check that it moves. |

If you use display scaling, check that the pointer lands where you expect. **Stop if a click is off target.** On Linux, Tapumo can’t reliably detect when you start typing. Press **Stop** or click the bar first.

## If something doesn’t work

- **The AppImage prints `dlopen(): error loading libfuse.so.2`.** It couldn’t load the FUSE library. You can [verify the Linux archive](#2-install-tapumo) and [run the tar.gz version](#targz-with-manual-updates) without mounting an AppImage.

- **Tapumo starts but no window opens on Hyprland.** Try starting it with `tapumo --ozone-platform=x11` (or pass the same flag to the AppImage). Tapumo normally selects X11 before opening windows. This flag makes the choice at launch. Keep the Chromium sandbox enabled.

- **The bar or pointer is misplaced.** The bar uses XWayland for positioning. On Hyprland, Tapumo reads the display size and cursor position with `hyprctl` and moves the pointer with the Lua dispatcher. See [Omarchy bindings](https://github.com/basecamp/omarchy/blob/master/config/hypr/bindings.lua) and [Hyprland dispatchers](https://wiki.hypr.land/configuring/core/dispatchers/).
- **Typing, clicking or capture fails.** On Hyprland, `wtype` sends keystrokes, `wlrctl` handles clicks and scrolling, and `grim` captures screenshots. Screen recording uses Electron and may require desktop portal support.
- **An app won’t open.** Check the [app mappings](../app/linux.js). For example, `open files` uses `xdg-open`, `open calculator` needs `gnome-calculator` and `open notes` needs Obsidian.
