import { describe, expect, it } from 'vitest';
import { pickAndCopy } from '../../../src/application/pick-and-copy';
import { createMockPickAndCopyDeps } from '../../mocks/ports';

describe('pickAndCopy', () => {
	it('picks an element, converts to markdown, and copies to clipboard', async () => {
		const { mocks, ...deps } = createMockPickAndCopyDeps();
		mocks.pickElement.mockResolvedValue({ ok: true, data: '<h1>Hello</h1>' });
		mocks.writeText.mockResolvedValue({ ok: true, data: undefined });

		const result = await pickAndCopy(deps);

		expect(result).toEqual({ ok: true, data: undefined });
		expect(mocks.writeText).toHaveBeenCalledWith('# Hello');
	});

	it('returns failure when user cancels pick', async () => {
		const { mocks, ...deps } = createMockPickAndCopyDeps();
		mocks.pickElement.mockResolvedValue({
			ok: false,
			error: { type: 'cancelled', message: 'User pressed Escape' },
		});

		const result = await pickAndCopy(deps);

		expect(result).toEqual({
			ok: false,
			error: { type: 'cancelled', message: 'User pressed Escape' },
		});
		expect(mocks.writeText).not.toHaveBeenCalled();
	});

	it('returns failure when picker fails', async () => {
		const { mocks, ...deps } = createMockPickAndCopyDeps();
		mocks.pickElement.mockResolvedValue({
			ok: false,
			error: { type: 'picker-failed', message: 'Cannot access page' },
		});

		const result = await pickAndCopy(deps);

		expect(result).toEqual({
			ok: false,
			error: { type: 'picker-failed', message: 'Cannot access page' },
		});
		expect(mocks.writeText).not.toHaveBeenCalled();
	});

	it('returns failure when clipboard write fails', async () => {
		const { mocks, ...deps } = createMockPickAndCopyDeps();
		mocks.pickElement.mockResolvedValue({ ok: true, data: '<p>Text</p>' });
		mocks.writeText.mockResolvedValue({
			ok: false,
			error: { type: 'clipboard-write-failed', message: 'Permission denied' },
		});

		const result = await pickAndCopy(deps);

		expect(result).toEqual({
			ok: false,
			error: { type: 'clipboard-write-failed', message: 'Permission denied' },
		});
	});
});
