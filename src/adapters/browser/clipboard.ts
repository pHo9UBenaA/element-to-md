import type { ClipboardPort } from '../../ports/clipboard';
import { failure, success } from '../../shared/result';

export const createBrowserClipboard = (): ClipboardPort => ({
	writeText: async (text) => {
		try {
			await navigator.clipboard.writeText(text);
			return success(undefined);
		} catch (error) {
			return failure({
				type: 'clipboard-write-failed',
				message: error instanceof Error ? error.message : 'Unknown clipboard error',
			});
		}
	},
});
