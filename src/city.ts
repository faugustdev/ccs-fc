import manifest from './assets/cities/_manifest.json';
import { compare } from './utils';
import { ICity } from './interface';

type CountryCityData = { [state: string]: Array<[string, number, number]> };

// Raw data cache per country (loaded on demand)
const dataCache = new Map<string, CountryCityData>();

// Result caches
const countryCache = new Map<string, ICity[]>();
const stateCache = new Map<string, ICity[]>();
let allCitiesCache: ICity[] | null = null;

function loadCountryData(countryCode: string): CountryCityData | null {
	const cached = dataCache.get(countryCode);
	if (cached !== undefined) return cached;

	try {
		// eslint-disable-next-line global-require, import/no-dynamic-require
		const data = require(`./assets/cities/${countryCode}.json`);
		dataCache.set(countryCode, data);
		return data;
	} catch {
		dataCache.set(countryCode, {} as CountryCityData);
		return null;
	}
}

function tupleToCity(tuple: [string, number, number], countryCode: string, stateCode: string): ICity {
	return {
		name: tuple[0],
		countryCode,
		stateCode,
		latitude: String(tuple[1]),
		longitude: String(tuple[2]),
	};
}

// Get a list of all cities.
function getAllCities(): ICity[] {
	if (allCitiesCache) {
		return allCitiesCache;
	}

	const result: ICity[] = [];
	for (let i = 0; i < manifest.length; i++) {
		const cc = manifest[i];
		const data = loadCountryData(cc);
		if (!data) continue;
		const states = Object.keys(data);
		for (let j = 0; j < states.length; j++) {
			const sc = states[j];
			const tuples = data[sc];
			for (let k = 0; k < tuples.length; k++) {
				result.push(tupleToCity(tuples[k], cc, sc));
			}
		}
	}
	allCitiesCache = result;
	return result;
}

// Get a list of cities belonging to a specific country.
function getCitiesOfCountry(countryCode: string): ICity[] | undefined {
	if (!countryCode) return [];

	const cached = countryCache.get(countryCode);
	if (cached) return cached;

	const data = loadCountryData(countryCode);
	if (!data) return [];

	const result: ICity[] = [];
	const states = Object.keys(data);
	for (let i = 0; i < states.length; i++) {
		const sc = states[i];
		const tuples = data[sc];
		for (let j = 0; j < tuples.length; j++) {
			result.push(tupleToCity(tuples[j], countryCode, sc));
		}
	}
	result.sort(compare);
	countryCache.set(countryCode, result);
	return result;
}

// Get a list of cities belonging to a specific state and country.
function getCitiesOfState(countryCode: string, stateCode: string): ICity[] {
	if (!stateCode) return [];
	if (!countryCode) return [];

	const cacheKey = `${countryCode}-${stateCode}`;
	const cached = stateCache.get(cacheKey);
	if (cached) return cached;

	const data = loadCountryData(countryCode);
	if (!data) return [];

	const tuples = data[stateCode];
	if (!tuples) return [];

	const result: ICity[] = [];
	for (let i = 0; i < tuples.length; i++) {
		result.push(tupleToCity(tuples[i], countryCode, stateCode));
	}
	result.sort(compare);
	stateCache.set(cacheKey, result);
	return result;
}

function sortByStateAndName(cities: ICity[]): ICity[] {
	return cities.sort((a, b) => {
		const result = compare<ICity>(a, b, (entity) => {
			return `${entity.countryCode}-${entity.stateCode}`;
		});
		if (result !== 0) return result;
		return compare(a, b);
	});
}

export default {
	getAllCities,
	getCitiesOfState,
	getCitiesOfCountry,
	sortByStateAndName,
};
