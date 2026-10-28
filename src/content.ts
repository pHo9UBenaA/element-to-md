import { createBrowserClipboard } from './adapters/browser/clipboard';
import { createBrowserElementPicker } from './adapters/browser/element-picker';
import { pickAndCopy } from './application/pick-and-copy';

const TOAST_SUCCESS_DURATION_MS = 2000;
const TOAST_ERROR_DURATION_MS = 3000;
const TOAST_FADE_DURATION_MS = 200;

const showToast = (message: string, kind: 'success' | 'error'): void => {
	const isError = kind === 'error';
	const toast = document.createElement('div');
	toast.style.cssText = [
		'position: fixed',
		'bottom: 20px',
		'right: 20px',
		'padding: 12px 20px',
		'border-radius: 8px',
		'font-family: system-ui, sans-serif',
		'font-size: 14px',
		'color: white',
		'z-index: 2147483647',
		'pointer-events: none',
		'opacity: 0',
		`transition: opacity ${TOAST_FADE_DURATION_MS}ms ease-in-out`,
		`background: ${isError ? '#d93025' : '#1e8e3e'}`,
	].join(';');
	toast.textContent = message;

	document.body.appendChild(toast);
	requestAnimationFrame(() => {
		toast.style.opacity = '1';
	});

	const durationMs = isError ? TOAST_ERROR_DURATION_MS : TOAST_SUCCESS_DURATION_MS;
	setTimeout(() => {
		toast.style.opacity = '0';
		setTimeout(() => toast.remove(), TOAST_FADE_DURATION_MS);
	}, durationMs);
};

const run = async (): Promise<void> => {
	const pageState = window as Window & { __elementToMdRunning?: boolean };
	if (pageState.__elementToMdRunning) return;
	pageState.__elementToMdRunning = true;

	try {
		const result = await pickAndCopy({
			elementPickerPort: createBrowserElementPicker(),
			clipboardPort: createBrowserClipboard(),
		});

		if (result.ok) {
			showToast('Copied as Markdown', 'success');
		} else if (result.error.type !== 'cancelled') {
			showToast(`Failed: ${result.error.message}`, 'error');
		}
	} finally {
		pageState.__elementToMdRunning = false;
	}
};

void run();
