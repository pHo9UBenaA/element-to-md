import type { Result } from '../shared/result';

export type PickerError = {
	readonly type: 'cancelled' | 'picker-failed';
	readonly message: string;
};

export type ElementPickerPort = {
	readonly pickElement: () => Promise<Result<string, PickerError>>;
};
