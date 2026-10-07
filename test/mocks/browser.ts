import { vi } from 'vitest';

export class MockElement extends EventTarget {
	readonly style = {
		cssText: '',
		cursor: 'default',
		top: '',
		left: '',
		width: '',
		height: '',
		display: '',
	};
	id = '';
	readonly remove = vi.fn();
	readonly appendChild = vi.fn();
	readonly getBoundingClientRect = vi.fn(() => ({
		top: 10,
		left: 20,
		width: 100,
		height: 50,
	}));

	constructor(readonly outerHTML = '<div></div>') {
		super();
	}
}

export const createMockBrowserDocument = () => {
	const overlay = new MockElement();
	const body = new MockElement();
	const document = Object.assign(new EventTarget(), {
		body,
		createElement: vi.fn(() => overlay),
	});
	const addEventListener = vi.spyOn(document, 'addEventListener');
	const removeEventListener = vi
		.spyOn(document, 'removeEventListener')
		.mockImplementation((type, listener, options) => {
			// NodeのEventTargetでもブラウザと同じcapture解除になるようoptionsを正規化する。
			const normalizedOptions = typeof options === 'boolean' ? { capture: options } : options;
			EventTarget.prototype.removeEventListener.call(
				document,
				type,
				listener,
				normalizedOptions
			);
		});

	const hover = (target: EventTarget | null): void => {
		const registration = addEventListener.mock.calls.find(([type]) => type === 'mouseover');
		const listener = registration?.[1];
		if (typeof listener !== 'function') {
			throw new Error('No mouseover listener registered');
		}

		const event = new Event('mouseover');
		Object.defineProperty(event, 'target', { value: target });
		listener.call(document, event);
	};

	const click = (): Event => {
		const event = new Event('click', { cancelable: true });
		document.dispatchEvent(event);
		return event;
	};

	const pressKey = (key: string): Event => {
		const event = Object.assign(new Event('keydown', { cancelable: true }), { key });
		document.dispatchEvent(event);
		return event;
	};

	return { document, overlay, addEventListener, removeEventListener, hover, click, pressKey };
};
