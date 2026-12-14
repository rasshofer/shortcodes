import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.ts'],
    coverage: {
      include: ['shortcodes.ts'],
      reporter: ['text', 'lcov'],
    },
  },
});
