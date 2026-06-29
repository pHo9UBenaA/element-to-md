chrome.action.onClicked.addListener(async (tab) => {
	if (tab.id === undefined) return;

	try {
		await chrome.scripting.executeScript({
			target: { tabId: tab.id },
			files: ['content.js'],
		});
	} catch (error) {
		console.error('Failed to inject content script:', error);
	}
});
