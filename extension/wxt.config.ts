import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'wxt';

// See https://wxt.dev/api/reference/wxt/interfaces/inlineconfig.html
export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  vite: () => ({
    plugins: [tailwindcss()],
  }),
  // A function so it runs after WXT has loaded .env into process.env.
  manifest: () => {
    const apiUrl = new URL(process.env.WXT_API_URL ?? 'http://localhost:3000');
    return {
      name: 'Bookmark Manager',
      description: 'Save the current tab to Bookmark Manager.',
      permissions: ['tabs'],
      // Lets the side panel call the API with the app's session cookie.
      host_permissions: [`${apiUrl.origin}/*`],
      action: { default_title: 'Save to Bookmark Manager' },
      commands: {
        'open-side-panel': {
          suggested_key: { default: 'Alt+Shift+B', mac: 'Alt+Shift+B' },
          description: 'Open Bookmark Manager side panel',
        },
      },
    };
  },
});
