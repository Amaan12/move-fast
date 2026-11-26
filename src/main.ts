import { Editor, Modifier, Plugin } from 'obsidian';
import { moveVerticallyByLines, normalizeLineCount } from './editorMovement';
import {
	DEFAULT_SETTINGS,
	MoveFastSettings,
	MoveFastSettingTab,
} from './settings';

interface MovementCommandSpec {
	id: string;
	name: string;
	modifiers: Modifier[];
	key: string;
	forward: boolean;
	select: boolean;
}

const MOVEMENT_COMMANDS: MovementCommandSpec[] = [
	{
		id: 'move-cursor-up',
		name: 'Move up',
		modifiers: ['Ctrl'],
		key: 'ArrowUp',
		forward: false,
		select: false,
	},
	{
		id: 'move-cursor-down',
		name: 'Move down',
		modifiers: ['Ctrl'],
		key: 'ArrowDown',
		forward: true,
		select: false,
	},
	{
		id: 'select-lines-up',
		name: 'Select up',
		modifiers: ['Ctrl', 'Shift'],
		key: 'ArrowUp',
		forward: false,
		select: true,
	},
	{
		id: 'select-lines-down',
		name: 'Select down',
		modifiers: ['Ctrl', 'Shift'],
		key: 'ArrowDown',
		forward: true,
		select: true,
	},
];

export default class MoveFastPlugin extends Plugin {
	settings: MoveFastSettings = { ...DEFAULT_SETTINGS };

	async onload(): Promise<void> {
		await this.loadSettings();

		for (const cmd of MOVEMENT_COMMANDS) {
			this.addCommand({
				id: cmd.id,
				name: cmd.name,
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
