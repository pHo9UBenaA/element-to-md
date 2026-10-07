import { copyFile, mkdir, readdir, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
	type BuildOptions,
	build as esbuild,
	context as esbuildContext,
	type Platform,
} from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const SRC_DIR_NAME = 'src';
const DIST_DIR_NAME = 'dist';
const ASSETS_DIR_NAME = 'assets';
const ENTRYPOINTS: readonly string[] = ['background.ts', 'content.ts'];
const BUILD_TARGET = 'chrome120';
const BUILD_PLATFORM: Platform = 'browser';

const SRC_PATH = join(__dirname, SRC_DIR_NAME);
const DIST_PATH = join(__dirname, DIST_DIR_NAME);
const ASSETS_PATH = join(SRC_PATH, ASSETS_DIR_NAME);

const copyDirectory = async (sourceDir: string, destinationDir: string): Promise<void> => {
	const entries = await readdir(sourceDir, { withFileTypes: true });
	await mkdir(destinationDir, { recursive: true });
	await Promise.all(
		entries.map(async (entry) => {
			const sourcePath = join(sourceDir, entry.name);
			const destinationPath = join(destinationDir, entry.name);
			if (entry.isDirectory()) {
				await copyDirectory(sourcePath, destinationPath);
				return;
			}
			await copyFile(sourcePath, destinationPath);
		})
	);
};

const clearDist = async () => {
	await rm(DIST_PATH, { recursive: true, force: true });
};

const createBuildOptions = (minify: boolean): BuildOptions => ({
	entryPoints: ENTRYPOINTS.map((entry) => join(SRC_PATH, entry)),
	bundle: true,
	minify,
	target: BUILD_TARGET,
	format: 'esm',
	outdir: DIST_PATH,
	outbase: SRC_DIR_NAME,
	platform: BUILD_PLATFORM,
});

const run = async (minify: boolean, watch: boolean) => {
	process.stdout.write('Clearing dist directory...\n');
	await clearDist();

	process.stdout.write('Copying static files...\n');
	await copyDirectory(ASSETS_PATH, DIST_PATH);

	if (watch) {
		process.stdout.write('Starting watch build...\n');
		const buildContext = await esbuildContext(createBuildOptions(minify));
		await buildContext.watch();
		process.stdout.write('Watching for changes. Press Ctrl+C to stop.\n');
		return;
	}

	process.stdout.write('Building...\n');
	await esbuild(createBuildOptions(minify));
};

const args = process.argv.slice(2);
const minify = args.includes('--minify');
const watch = args.includes('--watch');

try {
	await run(minify, watch);
} catch (error) {
	console.error(error);
	process.exitCode = 1;
}
