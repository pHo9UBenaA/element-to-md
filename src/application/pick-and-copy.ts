import { convertHtmlToMarkdown } from '../domain/html-to-markdown';
import type { ClipboardError, ClipboardPort } from '../ports/clipboard';
import type { ElementPickerPort, PickerError } from '../ports/element-picker';
import type { Result } from '../shared/result';
import { failure } from '../shared/result';

export type PickAndCopyDeps = {
	readonly elementPickerPort: ElementPickerPort;
	readonly clipboardPort: ClipboardPort;
};

export type PickAndCopyError = PickerError | ClipboardError;

export const pickAndCopy = async (
	deps: PickAndCopyDeps
): Promise<Result<void, PickAndCopyError>> => {
	const pickResult = await deps.elementPickerPort.pickElement();
	if (!pickResult.ok) {
		return failure(pickResult.error);
	}

	const markdown = convertHtmlToMarkdown(pickResult.data);

	return deps.clipboardPort.writeText(markdown);
};
