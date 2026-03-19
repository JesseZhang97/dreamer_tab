import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  manifest: {
    name: 'Dreamer Tab',
    description: 'A beautiful new tab with tab groups, shortcuts, and LLM integration',
    version: '1.0.0',
    permissions: ['tabs', 'tabGroups', 'storage', 'clipboardWrite', 'favicon'],
    host_permissions: ['http://localhost:4747/*', 'http://127.0.0.1:4747/*'],
  },
  vite: () => ({
    plugins: [tailwindcss()],
  }),
});
