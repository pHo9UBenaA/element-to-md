import { vi } from 'vitest';
import type { PickAndCopyDeps } from '../../src/application/pick-and-copy';
import type { ClipboardPort } from '../../src/ports/clipboard';
import type { ElementPickerPort } from '../../src/ports/element-picker';

export const createMockPickAndCopyDeps = (): PickAndCopyDeps & {
	mocks: {
		pickElement: ReturnType<typeof vi.fn<ElementPickerPort['pickElement']>>;
		writeText: ReturnType<typeof vi.fn<ClipboardPort['writeText']>>;
	};
} => {
	const pickElement = vi.fn<ElementPickerPort['pickElement']>();
	const writeText = vi.fn<ClipboardPort['writeText']>();

	return {
		elementPickerPort: { pickElement },
		clipboardPort: { writeText },
		mocks: { pickElement, writeText },
	};
};
