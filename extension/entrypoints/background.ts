async function openSidePanel() {
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  if (tab?.windowId === undefined) return;
  await browser.sidePanel.open({ windowId: tab.windowId });
}

export default defineBackground(() => {
  // Toolbar icon opens the panel. Persists, but set it on every start so a
  // reload is enough.
  browser.sidePanel
    .setPanelBehavior({ openPanelOnActionClick: true })
    .catch((error: unknown) => console.error(error));

  // _execute_action only pretends to click the toolbar icon, and Chrome does
  // not open the side panel for that. A named command can call sidePanel.open,
  // which counts as a user gesture.
  browser.commands.onCommand.addListener((command) => {
    if (command === 'open-side-panel') {
      openSidePanel().catch((error: unknown) => console.error(error));
    }
  });
});
