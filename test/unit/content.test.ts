import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { pickAndCopy } from '../../src/application/pick-and-copy';

vi.mock('../../src/application/pick-and-copy', () => ({ pickAndCopy: vi.fn() }));

const injectContentScript = async () => {
	vi.resetModules();
	await import('../../src/content');
};

describe('content script', () => {
	beforeEach(() => {
		vi.useFakeTimers();
		vi.stubGlobal('window', {});
		vi.stubGlobal('document', {
			createElement: () => ({ style: {}, remove: vi.fn() }),
			body: { appendChild: vi.fn() },
		});
		vi.stubGlobal('requestAnimationFrame', vi.fn());
	});

	afterEach(() => {
		vi.useRealTimers();
		vi.unstubAllGlobals();
	});

	it('does not start another selection when reinjected while already running', async () => {
		const selection = Promise.withResolvers<Awaited<ReturnType<typeof pickAndCopy>>>();
		vi.mocked(pickAndCopy).mockReturnValue(selection.promise);

		await injectContentScript();
		await injectContentScript();
		await injectContentScript();

		expect(pickAndCopy).toHaveBeenCalledOnce();

		selection.resolve({
			ok: false,
			error: { type: 'cancelled', message: 'User pressed Escape' },
		});
		await selection.promise;
	});

	it.each<{
		outcome: string;
		result: Awaited<ReturnType<typeof pickAndCopy>>;
	}>([
		{ outcome: 'successful copy', result: { ok: true, data: undefined } },
		{
			outcome: 'cancellation',
			result: {
				ok: false,
				error: { type: 'cancelled', message: 'User pressed Escape' },
			},
		},
		{
			outcome: 'selection failure',
			result: {
				ok: false,
				error: { type: 'picker-failed', message: 'No element selected' },
			},
		},
		{
			outcome: 'clipboard failure',
			result: {
				ok: false,
				error: { type: 'clipboard-write-failed', message: 'Permission denied' },
			},
		},
	])('allows another selection on the same page after $outcome', async ({ result }) => {
		const selection = Promise.withResolvers<Awaited<ReturnType<typeof pickAndCopy>>>();
		vi.mocked(pickAndCopy).mockReturnValue(selection.promise);

		await injectContentScript();
		selection.resolve(result);
		await selection.promise;
		await injectContentScript();

		expect(pickAndCopy).toHaveBeenCalledTimes(2);
	});
});
