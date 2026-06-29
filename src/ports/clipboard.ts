import type { Result } from '../shared/result';

export type ClipboardError = {
	readonly type: 'clipboard-write-failed';
	readonly message: string;
};

export type ClipboardPort = {
	readonly writeText: (text: string) => Promise<Result<void, ClipboardError>>;
};
