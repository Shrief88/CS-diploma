/// <reference types="vitest/config" />
// Unit tests (npm test). getViteConfig adds Astro's Vite plugins, so modules that
// import `astro:content` (src/lib/lectures.ts) load without mocks.
import { getViteConfig } from 'astro/config';

export default getViteConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'tests/**/*.test.ts'],
  },
});
