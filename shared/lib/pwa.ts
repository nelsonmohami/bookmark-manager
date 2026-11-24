/** Asks the service worker to drop cached pages and API data (call on sign out). */
export async function clearOfflineUserData() {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
  const registration = await navigator.serviceWorker.getRegistration();
  registration?.active?.postMessage("CLEAR_USER_DATA");
}
