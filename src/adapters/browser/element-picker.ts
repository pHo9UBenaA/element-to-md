import type { ElementPickerPort, PickerError } from '../../ports/element-picker';
import type { Result } from '../../shared/result';
import { failure, success } from '../../shared/result';

const OVERLAY_ID = '__element-to-md-overlay__';
const OVERLAY_Z_INDEX = '2147483647';

const createOverlay = (): HTMLDivElement => {
	const overlay = document.createElement('div');
	overlay.id = OVERLAY_ID;
	overlay.style.cssText = [
		'position: fixed',
		'pointer-events: none',
		`z-index: ${OVERLAY_Z_INDEX}`,
		'border: 2px solid #4285f4',
		'background: rgba(66, 133, 244, 0.1)',
		'transition: all 0.05s ease-out',
		'display: none',
	].join(';');
	return overlay;
};

const positionOverlay = (overlay: HTMLDivElement, rect: DOMRect): void => {
	overlay.style.top = `${rect.top}px`;
	overlay.style.left = `${rect.left}px`;
	overlay.style.width = `${rect.width}px`;
	overlay.style.height = `${rect.height}px`;
	overlay.style.display = 'block';
};

export const createBrowserElementPicker = (): ElementPickerPort => ({
	pickElement: (): Promise<Result<string, PickerError>> => {
		return new Promise((resolve) => {
			const overlay = createOverlay();
			document.body.appendChild(overlay);

			const previousCursor = document.body.style.cursor;
			document.body.style.cursor = 'crosshair';

			let currentTarget: Element | null = null;

			const cleanup = () => {
				document.removeEventListener('mouseover', onMouseOver, true);
				document.removeEventListener('click', onClick, true);
				document.removeEventListener('keydown', onKeyDown, true);
				overlay.remove();
				document.body.style.cursor = previousCursor;
			};

			const onMouseOver = (event: MouseEvent): void => {
				const target = event.target;
				if (!(target instanceof Element) || target === overlay) return;
				currentTarget = target;
				positionOverlay(overlay, target.getBoundingClientRect());
			};

			const onClick = (event: MouseEvent): void => {
				event.preventDefault();
				event.stopPropagation();
				event.stopImmediatePropagation();

				if (!currentTarget) {
					cleanup();
					resolve(failure({ type: 'picker-failed', message: 'No element selected' }));
					return;
				}

				const html = currentTarget.outerHTML;
				cleanup();
				resolve(success(html));
			};

			const onKeyDown = (event: KeyboardEvent): void => {
				if (event.key === 'Escape') {
					event.preventDefault();
					event.stopPropagation();
					cleanup();
					resolve(failure({ type: 'cancelled', message: 'User pressed Escape' }));
				}
			};

			document.addEventListener('mouseover', onMouseOver, true);
			document.addEventListener('click', onClick, true);
			document.addEventListener('keydown', onKeyDown, true);
		});
	},
});
