import fs from 'fs';
import path from 'path';

interface StateIndexEntry {
	start: number;
	count: number;
}

interface CityCountryIndexEntry {
	start: number;
	count: number;
	states: { [stateCode: string]: StateIndexEntry };
}

interface StateCountryIndexEntry {
	start: number;
	count: number;
}

const ASSETS_DIR = path.resolve(__dirname, '..', 'assets');

function buildCityIndex() {
	const cityPath = path.join(ASSETS_DIR, 'city.json');
	const raw: string[][] = JSON.parse(fs.readFileSync(cityPath, 'utf-8'));

	// Sort by countryCode (index 1), then stateCode (index 2), then name (index 0)
	raw.sort((a, b) => {
		if (a[1] < b[1]) return -1;
		if (a[1] > b[1]) return 1;
		if (a[2] < b[2]) return -1;
		if (a[2] > b[2]) return 1;
		if (a[0] < b[0]) return -1;
		if (a[0] > b[0]) return 1;
		return 0;
	});

	// Build index
	const index: { [countryCode: string]: CityCountryIndexEntry } = {};
	let i = 0;
	while (i < raw.length) {
		const countryCode = raw[i][1];
		const countryStart = i;
		const states: { [stateCode: string]: StateIndexEntry } = {};

		while (i < raw.length && raw[i][1] === countryCode) {
			const stateCode = raw[i][2];
			const stateStart = i;

			while (i < raw.length && raw[i][1] === countryCode && raw[i][2] === stateCode) {
				i++;
			}

			states[stateCode] = { start: stateStart, count: i - stateStart };
		}

		index[countryCode] = { start: countryStart, count: i - countryStart, states };
	}

	// Write sorted city.json back
	fs.writeFileSync(cityPath, JSON.stringify(raw, null, 3));
	console.log(`Wrote sorted city.json (${raw.length} cities)`);

	// Write city-index.json
	const indexPath = path.join(ASSETS_DIR, 'city-index.json');
	fs.writeFileSync(indexPath, JSON.stringify(index, null, 2));
	console.log(`Wrote city-index.json (${Object.keys(index).length} countries)`);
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
