import fs from 'fs';
import path from 'path';

interface StateCountryIndexEntry {
	start: number;
	count: number;
}

type CountryCityData = { [state: string]: Array<[string, number, number]> };
type GroupedCityData = { [country: string]: CountryCityData };

const ASSETS_DIR = path.resolve(__dirname, '..', 'assets');
const CITIES_DIR = path.join(ASSETS_DIR, 'cities');

function buildCityIndex() {
	const cityPath = path.join(ASSETS_DIR, 'city.json');

	let grouped: GroupedCityData;

	if (fs.existsSync(cityPath)) {
		const parsed = JSON.parse(fs.readFileSync(cityPath, 'utf-8'));

		if (Array.isArray(parsed)) {
			// Flat format: string[][] — [name, countryCode, stateCode, latStr, lngStr]
			const raw: string[][] = parsed;
			grouped = {};

			for (let i = 0; i < raw.length; i++) {
				const entry = raw[i];
				const name = entry[0];
				const countryCode = entry[1];
				const stateCode = entry[2];
				const lat = parseFloat(entry[3]) || 0;
				const lng = parseFloat(entry[4]) || 0;

				if (!grouped[countryCode]) {
					grouped[countryCode] = {};
				}
				if (!grouped[countryCode][stateCode]) {
					grouped[countryCode][stateCode] = [];
				}
				grouped[countryCode][stateCode].push([name, lat, lng]);
			}
		} else {
			// Already in grouped format
			grouped = parsed as GroupedCityData;
		}
	} else {
		// No monolithic city.json — read back from per-country files
		grouped = {};
		if (fs.existsSync(CITIES_DIR)) {
			const files = fs.readdirSync(CITIES_DIR).filter((f) => {
				return f.endsWith('.json') && f !== '_manifest.json';
			});
			for (const file of files) {
				const cc = file.replace('.json', '');
				grouped[cc] = JSON.parse(fs.readFileSync(path.join(CITIES_DIR, file), 'utf-8'));
			}
		}
	}

	// Sort cities within each state by name
	const countryKeys = Object.keys(grouped).sort();

	// Ensure cities/ output directory exists
	if (!fs.existsSync(CITIES_DIR)) {
		fs.mkdirSync(CITIES_DIR, { recursive: true });
	}

	let totalCities = 0;
	for (const cc of countryKeys) {
		const sorted: CountryCityData = {};
		const stateKeys = Object.keys(grouped[cc]).sort();
		for (const sc of stateKeys) {
			sorted[sc] = grouped[cc][sc].sort((a, b) => {
				if (a[0] < b[0]) return -1;
				if (a[0] > b[0]) return 1;
				return 0;
			});
			totalCities += sorted[sc].length;
		}
		// Write per-country file
		fs.writeFileSync(path.join(CITIES_DIR, `${cc}.json`), JSON.stringify(sorted));
	}

	// Write manifest (list of country codes with city data)
	fs.writeFileSync(path.join(CITIES_DIR, '_manifest.json'), JSON.stringify(countryKeys));

	console.log(`Wrote ${countryKeys.length} per-country city files + _manifest.json (${totalCities} cities total)`);

	// Clean up legacy files
	const cityIndexPath = path.join(ASSETS_DIR, 'city-index.json');
	if (fs.existsSync(cityIndexPath)) {
		fs.unlinkSync(cityIndexPath);
		console.log('Removed city-index.json (no longer needed)');
	}
}

function buildStateIndex() {
	const statePath = path.join(ASSETS_DIR, 'state.json');
	const raw: Array<{ name: string; isoCode: string; countryCode: string; latitude?: string | null; longitude?: string | null }> =
		JSON.parse(fs.readFileSync(statePath, 'utf-8'));

	// Sort by countryCode, then name
	raw.sort((a, b) => {
		if (a.countryCode < b.countryCode) return -1;
		if (a.countryCode > b.countryCode) return 1;
		if (a.name < b.name) return -1;
		if (a.name > b.name) return 1;
		return 0;
	});

	// Build index
	const index: { [countryCode: string]: StateCountryIndexEntry } = {};
	let i = 0;
	while (i < raw.length) {
		const countryCode = raw[i].countryCode;
		const start = i;

		while (i < raw.length && raw[i].countryCode === countryCode) {
			i++;
		}

		index[countryCode] = { start, count: i - start };
	}

	// Write sorted state.json back
	fs.writeFileSync(statePath, JSON.stringify(raw, null, 3));
	console.log(`Wrote sorted state.json (${raw.length} states)`);

	// Write state-index.json
	const indexPath = path.join(ASSETS_DIR, 'state-index.json');
	fs.writeFileSync(indexPath, JSON.stringify(index, null, 2));
	console.log(`Wrote state-index.json (${Object.keys(index).length} countries)`);
}

buildCityIndex();
buildStateIndex();
