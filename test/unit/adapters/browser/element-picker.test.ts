import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createBrowserElementPicker } from '../../../../src/adapters/browser/element-picker';
import { createMockBrowserDocument, MockElement } from '../../../mocks/browser';

const setupPicker = () => {
	const browser = createMockBrowserDocument();
	vi.stubGlobal('document', browser.document);
	return { ...browser, selection: createBrowserElementPicker().pickElement() };
};

describe('createBrowserElementPicker', () => {
	beforeEach(() => {
		vi.stubGlobal('Element', MockElement);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('ignores non-Element mouseover targets and preserves the current selection', async () => {
		const { hover, click, selection } = setupPicker();
		const target = new MockElement('<p>Hello</p>');
		hover(target);

		expect(() => hover(new EventTarget())).not.toThrow();
		click();

		expect(await selection).toEqual({ ok: true, data: '<p>Hello</p>' });
	});

	it('ignores null mouseover targets', async () => {
		const { hover, click, selection } = setupPicker();

		expect(() => hover(null)).not.toThrow();
		click();

		expect(await selection).toEqual({
			ok: false,
			error: { type: 'picker-failed', message: 'No element selected' },
		});
	});

	it('highlights the hovered element and cleans up after selection', async () => {
		const {
			document,
			overlay,
			addEventListener,
			removeEventListener,
			hover,
			click,
			selection,
		} = setupPicker();
		const target = new MockElement('<h1>Title</h1>');
		expect(document.body.style.cursor).toBe('crosshair');
		expect(document.body.appendChild).toHaveBeenCalledWith(overlay);

		hover(target);
		expect(overlay.style).toMatchObject({
			top: '10px',
			left: '20px',
			width: '100px',
			height: '50px',
			display: 'block',
		});
		expect(click().defaultPrevented).toBe(true);

		expect(await selection).toEqual({ ok: true, data: '<h1>Title</h1>' });
		expect(overlay.remove).toHaveBeenCalledOnce();
		expect(document.body.style.cursor).toBe('default');
		expect(removeEventListener.mock.calls).toEqual(addEventListener.mock.calls);
		expect(click().defaultPrevented).toBe(false);
	});

	it('selects the latest hovered element', async () => {
		const { hover, click, selection } = setupPicker();

		hover(new MockElement('<p>First</p>'));
		hover(new MockElement('<p>Second</p>'));
		click();

		expect(await selection).toEqual({ ok: true, data: '<p>Second</p>' });
	});

	it('ignores the overlay when updating the selection', async () => {
		const { overlay, hover, click, selection } = setupPicker();

		hover(new MockElement('<p>Hello</p>'));
		hover(overlay);
		click();

		expect(await selection).toEqual({ ok: true, data: '<p>Hello</p>' });
		expect(overlay.getBoundingClientRect).not.toHaveBeenCalled();
	});

	it('returns picker-failed and cleans up when clicked without a selection', async () => {
		const { document, overlay, addEventListener, removeEventListener, click, selection } =
			setupPicker();

		click();

		expect(await selection).toEqual({
			ok: false,
			error: { type: 'picker-failed', message: 'No element selected' },
		});
		expect(overlay.remove).toHaveBeenCalledOnce();
		expect(document.body.style.cursor).toBe('default');
		expect(removeEventListener.mock.calls).toEqual(addEventListener.mock.calls);
	});

	it('cancels and cleans up when Escape is pressed', async () => {
		const { document, overlay, addEventListener, removeEventListener, pressKey, selection } =
			setupPicker();

		expect(pressKey('Escape').defaultPrevented).toBe(true);

		expect(await selection).toEqual({
			ok: false,
			error: { type: 'cancelled', message: 'User pressed Escape' },
		});
		expect(overlay.remove).toHaveBeenCalledOnce();
		expect(document.body.style.cursor).toBe('default');
		expect(removeEventListener.mock.calls).toEqual(addEventListener.mock.calls);
		expect(pressKey('Escape').defaultPrevented).toBe(false);
	});

	it('continues selection when a key other than Escape is pressed', async () => {
		const { overlay, hover, click, pressKey, selection } = setupPicker();

		expect(pressKey('Enter').defaultPrevented).toBe(false);
		expect(overlay.remove).not.toHaveBeenCalled();
		hover(new MockElement('<p>Hello</p>'));
		click();

		expect(await selection).toEqual({ ok: true, data: '<p>Hello</p>' });
	});
});
