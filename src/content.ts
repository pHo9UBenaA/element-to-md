import { createBrowserClipboard } from './adapters/browser/clipboard';
import { createBrowserElementPicker } from './adapters/browser/element-picker';
import { pickAndCopy } from './application/pick-and-copy';

const TOAST_DURATION_SUCCESS = 2000;
const TOAST_DURATION_ERROR = 3000;

const showToast = (message: string, isError: boolean): void => {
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
		'transition: opacity 0.2s ease-in-out',
		`background: ${isError ? '#d93025' : '#1e8e3e'}`,
	].join(';');
	toast.textContent = message;

	document.body.appendChild(toast);
	requestAnimationFrame(() => {
		toast.style.opacity = '1';
	});

	const duration = isError ? TOAST_DURATION_ERROR : TOAST_DURATION_SUCCESS;
	setTimeout(() => {
		toast.style.opacity = '0';
		setTimeout(() => toast.remove(), 200);
	}, duration);
};

const run = async (): Promise<void> => {
	const result = await pickAndCopy({
		elementPickerPort: createBrowserElementPicker(),
		clipboardPort: createBrowserClipboard(),
	});

	if (result.ok) {
		showToast('Copied as Markdown', false);
	} else if (result.error.type !== 'cancelled') {
		showToast(`Failed: ${result.error.message}`, true);
	}
};

void run();
