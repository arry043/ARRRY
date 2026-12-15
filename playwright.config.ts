import { existsSync } from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

const localChromePath =
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const useLocalChrome =
  !process.env.CI && existsSync(localChromePath);

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:3015',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        ...(useLocalChrome
          ? {
              launchOptions: {
                executablePath: localChromePath,
              },
            }
          : {}),
      },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
  webServer: {
    command: './node_modules/.bin/next start -p 3015 -H 127.0.0.1',
    port: 3015,
    reuseExistingServer: false,
    timeout: 30000,
  },
});
