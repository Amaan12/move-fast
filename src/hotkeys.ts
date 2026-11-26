import { App, Hotkey, Modifier, Platform } from 'obsidian';

export interface MovementCommandSpec {
	id: string;
	name: string;
	modifiers: Modifier[];
	key: string;
	forward: boolean;
	select: boolean;
}

export const MOVEMENT_COMMANDS: MovementCommandSpec[] = [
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

interface InternalHotkeyManager {
	customKeys?: Record<string, Hotkey[]>;
	defaultKeys?: Record<string, Hotkey[]>;
}

function getEffectiveHotkeys(app: App, pluginId: string, cmd: MovementCommandSpec): Hotkey[] {
	const fullId = `${pluginId}:${cmd.id}`;
	const manager = (app as unknown as { hotkeyManager?: InternalHotkeyManager }).hotkeyManager;
	if (manager) {
		if (manager.customKeys && Object.prototype.hasOwnProperty.call(manager.customKeys, fullId)) {
			return manager.customKeys[fullId] ?? [];
		}
		if (manager.defaultKeys && Object.prototype.hasOwnProperty.call(manager.defaultKeys, fullId)) {
			return manager.defaultKeys[fullId] ?? [];
		}
	}
	return [{ modifiers: cmd.modifiers, key: cmd.key }];
}

function matchesHotkey(evt: KeyboardEvent, hk: Hotkey): boolean {
	const mods = hk.modifiers ?? [];
	const needCtrl = mods.includes('Ctrl') || (!Platform.isMacOS && mods.includes('Mod'));
	const needMeta = mods.includes('Meta') || (Platform.isMacOS && mods.includes('Mod'));
	const needShift = mods.includes('Shift');
	const needAlt = mods.includes('Alt');

	if (
		evt.ctrlKey !== needCtrl ||
		evt.metaKey !== needMeta ||
		evt.shiftKey !== needShift ||
		evt.altKey !== needAlt
	) {
		return false;
	}

	const expectedKey = hk.key === 'Space' ? ' ' : hk.key;
	return evt.key.toLowerCase() === expectedKey.toLowerCase();
}

/**
 * Finds the Move Fast command whose currently active hotkey matches `evt`.
 */
export function findMatchingMovementCommand(
	app: App,
	pluginId: string,
	evt: KeyboardEvent,
): MovementCommandSpec | undefined {
	for (const cmd of MOVEMENT_COMMANDS) {
		const hotkeys = getEffectiveHotkeys(app, pluginId, cmd);
		if (hotkeys.some((hk) => matchesHotkey(evt, hk))) {
			return cmd;
		}
	}
	return undefined;
}
