import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: 'e2e', timeout: 30000, fullyParallel: false, workers: 1, reporter: 'list',
  use: { baseURL: 'http://localhost:5199' },
  webServer: [
    { command: 'npx vite --port 5199 --strictPort', url: 'http://localhost:5199', reuseExistingServer: true, timeout: 60000 },
    { command: 'npm run build && npx vite preview --port 5198 --strictPort', url: 'http://localhost:5198', reuseExistingServer: true, timeout: 120000 },
  ],
  projects: [
    { name: 'desktop-mouse', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
    { name: 'tablet-touch-landscape', testIgnore: /offline/, use: { ...devices['Desktop Chrome'], viewport: { width: 1180, height: 820 }, hasTouch: true, isMobile: true } },
    { name: 'tablet-touch-portrait', testIgnore: /offline/, use: { ...devices['Desktop Chrome'], viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true } },
  ],
});
