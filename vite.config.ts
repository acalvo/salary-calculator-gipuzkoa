/// <reference types="node" />
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [
    sveltekit({
      adapter: adapter(),
      // Production lives at albertocalvo.com/sueldo: CI builds with BASE_PATH=/sueldo.
      paths: { base: (process.env.BASE_PATH ?? '') as '' | `/${string}` },
    }),
  ],
  test: {
    include: ['src/**/*.test.ts'],
  },
});
