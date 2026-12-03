import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

// base './' keeps every asset path relative, so the build works at any URL,
// including https://<user>.github.io/<repo>/.
export default defineConfig({ base: './', plugins: [svelte()] });
