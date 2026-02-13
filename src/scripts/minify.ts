import fs from 'fs';
import path from 'path';

const minifyFile = (filePath: string) => {
	try {
		const content: string = fs.readFileSync(filePath, 'utf-8');
		fs.writeFileSync(filePath, JSON.stringify(JSON.parse(content)));
		console.log(`Minified ${filePath}`);
	} catch (error) {
		console.error(`Error minifying ${filePath}:`, error);
	}
};

const minify = () => {
	const srcAssets = path.resolve(process.cwd(), 'src/assets');
	const outDirs = [
		path.resolve(process.cwd(), 'lib/assets'),
		path.resolve(process.cwd(), 'lib/cjs/assets')
	];

	outDirs.forEach((outDir) => {
		// Copy per-country city files (tsc won't copy them — dynamic require)
		const srcCities = path.join(srcAssets, 'cities');
		const destCities = path.join(outDir, 'cities');
		if (fs.existsSync(srcCities)) {
			fs.mkdirSync(destCities, { recursive: true });
			fs.readdirSync(srcCities).forEach((file) => {
				if (file.endsWith('.json')) {
					fs.copyFileSync(path.join(srcCities, file), path.join(destCities, file));
				}
			});
		}

		// Minify top-level JSON files
		fs.readdirSync(outDir).forEach((file) => {
			if (file.endsWith('.json')) {
				minifyFile(path.join(outDir, file));
			}
		});

		// Minify per-country city files
		if (fs.existsSync(destCities)) {
			fs.readdirSync(destCities).forEach((file) => {
				if (file.endsWith('.json')) {
					minifyFile(path.join(destCities, file));
				}
			});
		}
	});
};

minify();
