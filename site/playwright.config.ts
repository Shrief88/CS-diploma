// Browser tests (npm run test:e2e) against the built site. Run `npm run build` first:
// the web server only previews dist/, it doesn't build.
import { defineConfig, devices } from '@playwright/test';

// Not Astro's default 4321, so a running `astro dev` is never mistaken for the built site.
const port = 4327;
const CI = !!process.env.CI;

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  reporter: CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${port}`,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `npm run preview -- --port ${port} --ignore-lock`,
    url: `http://localhost:${port}/`,
    reuseExistingServer: !CI,
  },
});
