import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig } from 'vitest/config';

const getSetupFiles = (dir: string): string[] => {
	try {
		const entries = readdirSync(dir, { withFileTypes: true });
		const setupFiles: string[] = [];
		for (const entry of entries) {
			if (!entry.isFile() || !entry.name.endsWith('.ts')) continue;
			setupFiles.push(join(dir, entry.name));
		}
		return setupFiles;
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
