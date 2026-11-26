import { EditorSelection } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { Editor } from 'obsidian';

export const DEFAULT_LINE_COUNT = 5;

/**
 * Normalizes a candidate line count into a positive integer (>= 1).
 */
export function normalizeLineCount(value: unknown, fallback = DEFAULT_LINE_COUNT): number {
	const parsed = typeof value === 'number' ? value : Number(value);
	if (!Number.isFinite(parsed) || parsed < 1) {
		return fallback;
	}
	return Math.floor(parsed);
}

function getEditorView(editor: Editor): EditorView | undefined {
	const candidate = (editor as unknown as { cm?: unknown }).cm;
	if (
		candidate &&
		typeof candidate === 'object' &&
		typeof (candidate as EditorView).moveVertically === 'function' &&
		typeof (candidate as EditorView).dispatch === 'function'
	) {
		return candidate as EditorView;
	}
	return undefined;
}

/**
 * Moves all selection cursors inside a CodeMirror 6 `EditorView` by `lineCount` visual lines.
 */
export function moveViewVerticallyByLines(
	view: EditorView,
	lineCount: number,
	forward: boolean,
	select: boolean,
): void {
	const steps = normalizeLineCount(lineCount);
	const { state } = view;
	const updatedRanges = state.selection.ranges.map((range) => {
		let cursor = EditorSelection.cursor(
			range.head,
			range.assoc,
			range.bidiLevel ?? undefined,
			range.goalColumn,
		);
		for (let i = 0; i < steps; i++) {
			cursor = view.moveVertically(cursor, forward);
		}
		return select
			? EditorSelection.range(
					range.anchor,
					cursor.head,
					cursor.goalColumn,
					cursor.bidiLevel ?? undefined,
				)
			: cursor;
	});

	view.dispatch({
		selection: EditorSelection.create(updatedRanges, state.selection.mainIndex),
		scrollIntoView: true,
		userEvent: 'select',
	});
}

/**
 * Moves the cursor vertically by `lineCount` visual lines (respecting wrapped lines),
 * optionally extending or shrinking the selection from its anchor.
 */
export function moveVerticallyByLines(
	editor: Editor,
	lineCount: number,
	forward: boolean,
	select: boolean,
): void {
	const view = getEditorView(editor);
	if (view) {
		moveViewVerticallyByLines(view, lineCount, forward, select);
		return;
	}

	// Fallback if the underlying CodeMirror 6 EditorView is unavailable.
	const steps = normalizeLineCount(lineCount);
	const anchor = editor.getCursor('anchor');
	const head = editor.getCursor('head');
	const maxLine = Math.max(0, editor.lineCount() - 1);
	const delta = forward ? steps : -steps;
	const targetLine = Math.min(maxLine, Math.max(0, head.line + delta));
	const targetCh = Math.min(head.ch, editor.getLine(targetLine).length);
	const nextHead = { line: targetLine, ch: targetCh };

	if (select) {
		editor.setSelection(anchor, nextHead);
	} else {
		editor.setCursor(nextHead);
	}
	editor.scrollIntoView({ from: nextHead, to: nextHead }, false);
}
