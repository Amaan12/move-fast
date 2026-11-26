import { Prec } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { Editor, Plugin } from 'obsidian';
import {
	moveVerticallyByLines,
	moveViewVerticallyByLines,
	normalizeLineCount,
} from './editorMovement';
import { findMatchingMovementCommand, MOVEMENT_COMMANDS } from './hotkeys';
import {
	DEFAULT_SETTINGS,
	MoveFastSettings,
	MoveFastSettingTab,
} from './settings';

export default class MoveFastPlugin extends Plugin {
	settings: MoveFastSettings = { ...DEFAULT_SETTINGS };

	async onload(): Promise<void> {
		await this.loadSettings();

		for (const cmd of MOVEMENT_COMMANDS) {
			this.addCommand({
				id: cmd.id,
				name: cmd.name,
				repeatable: true,
				hotkeys: [{ modifiers: cmd.modifiers, key: cmd.key }],
				editorCallback: (editor: Editor) => {
					moveVerticallyByLines(
						editor,
						this.settings.lineCount,
						cmd.forward,
						cmd.select,
					);
				},
			});
		}

		// Handle held key repeats in CodeMirror so holding a movement hotkey
		// repeats consistently even if Obsidian's command manager skips repeats.
		this.registerEditorExtension(
			Prec.highest(
				EditorView.domEventHandlers({
					keydown: (evt: KeyboardEvent, view: EditorView) => {
						if (!evt.repeat || evt.defaultPrevented) {
							return false;
						}
						const matched = findMatchingMovementCommand(
							this.app,
							this.manifest.id,
							evt,
						);
						if (!matched) {
							return false;
						}
						evt.preventDefault();
						evt.stopPropagation();
						moveViewVerticallyByLines(
							view,
							this.settings.lineCount,
							matched.forward,
							matched.select,
						);
						return true;
					},
				}),
			),
		);

		this.addSettingTab(new MoveFastSettingTab(this.app, this));
	}

	async loadSettings(): Promise<void> {
		const loaded = (await this.loadData()) as Partial<MoveFastSettings> | null;
		this.settings = {
			...DEFAULT_SETTINGS,
			...loaded,
			lineCount: normalizeLineCount(loaded?.lineCount),
		};
	}

	async saveSettings(): Promise<void> {
		await this.saveData(this.settings);
	}
}
