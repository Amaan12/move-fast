import { App, PluginSettingTab, Setting } from 'obsidian';
import { DEFAULT_LINE_COUNT, normalizeLineCount } from './editorMovement';
import type MoveFastPlugin from './main';

export interface MoveFastSettings {
	lineCount: number;
}

export const DEFAULT_SETTINGS: MoveFastSettings = {
	lineCount: DEFAULT_LINE_COUNT,
};

export class MoveFastSettingTab extends PluginSettingTab {
	plugin: MoveFastPlugin;

	constructor(app: App, plugin: MoveFastPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		new Setting(containerEl)
			.setName('Lines per jump')
			.setDesc('Number of lines to move up or down per command.')
			.addText((text) => {
				text
					.setPlaceholder(String(DEFAULT_LINE_COUNT))
					.setValue(String(this.plugin.settings.lineCount))
					.onChange(async (value) => {
						const trimmed = value.trim();
						if (!/^\d+$/.test(trimmed)) {
							return;
						}
						const parsed = Number(trimmed);
						if (parsed < 1) {
							return;
						}
						this.plugin.settings.lineCount = normalizeLineCount(parsed);
						await this.plugin.saveSettings();
					});

				text.inputEl.type = 'number';
				text.inputEl.min = '1';
				text.inputEl.addEventListener('blur', () => {
					text.setValue(String(this.plugin.settings.lineCount));
				});
			});
	}
}
