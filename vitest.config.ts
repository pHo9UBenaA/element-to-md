import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig } from 'vitest/config';

const getSetupFiles = (dir: string): string[] => {
	try {
		const entries = readdirSync(dir, { withFileTypes: true });
		return entries
			.filter((entry) => entry.isFile() && entry.name.endsWith('.ts'))
			.map((entry) => join(dir, entry.name));
	} catch {
		return [];
	}
};

export default defineConfig({
	test: {
		setupFiles: getSetupFiles('./test/setup'),
		include: ['./test/**/*.{spec,test}.{ts,tsx}'],
		mockReset: true,
		clearMocks: true,
		reporters: ['minimal'],
		coverage: {
			provider: 'v8',
			include: ['src/**/*.ts'],
			exclude: ['src/background.ts', 'src/content.ts', 'src/adapters/**'],
			reporter: ['text-summary', 'lcov'],
			thresholds: {
				branches: 90,
			},
		},
	},
});
