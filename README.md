# Move Fast

Move the editor cursor up or down by multiple lines at once in Obsidian (desktop only).

## Features

- **Move up** (default hotkey: `Ctrl+Up`)
- **Move down** (default hotkey: `Ctrl+Down`)
- **Select up** (default hotkey: `Ctrl+Shift+Up`)
- **Select down** (default hotkey: `Ctrl+Shift+Down`)
- Moves by visual lines (so wrapped bullet points and paragraphs step line-by-line)
- Configurable jump size (default: `5` lines) in **Settings → Move Fast**
- Rebindable hotkeys in **Settings → Hotkeys**

## Local testing

1. Build the plugin:
   ```bash
   npm install
   npm run build
   ```
2. Copy `main.js` and `manifest.json` into your vault's plugin folder:
   ```text
   <Your-Vault>/.obsidian/plugins/move-fast/
   ```
3. In Obsidian, go to **Settings → Community plugins**, disable Restricted Mode if needed, and enable **Move Fast**.
