import cityList from './assets/city.json';
import cityIndex from './assets/city-index.json';
import { compare, convertSliceToObjects } from './utils';
import { ICity } from './interface';

const KEYS = [
	"name",
	"countryCode",
	"stateCode",
	"latitude",
	"longitude"
];

// Per-country cache to avoid re-converting the same slice
const countryCache = new Map<string, ICity[]>();

// Full list cache (only populated if getAllCities is called)
let allCitiesCache: ICity[] | null = null;

const cityIndexTyped = cityIndex as { [countryCode: string]: { start: number; count: number; states: { [stateCode: string]: { start: number; count: number } } } };

// Get a list of all cities.
function getAllCities(): ICity[] {
	if (allCitiesCache) {
		return allCitiesCache;
	}

	const cityJSON: string[][] = cityList;
	allCitiesCache = convertSliceToObjects(KEYS, cityJSON, 0, cityJSON.length);
	return allCitiesCache;
}

// Get a list of cities belonging to a specific country.
function getCitiesOfCountry(countryCode: string): ICity[] | undefined {
	if (!countryCode) return [];

	const entry = cityIndexTyped[countryCode];
	if (!entry) return [];

	const cached = countryCache.get(countryCode);
	if (cached) return cached;

	const cities = convertSliceToObjects(KEYS, cityList, entry.start, entry.count);
	cities.sort(compare);
	countryCache.set(countryCode, cities);
	return cities;
}

// Get a list of cities belonging to a specific state and country.
function getCitiesOfState(countryCode: string, stateCode: string): ICity[] {
	if (!stateCode) return [];
	if (!countryCode) return [];

	const countryEntry = cityIndexTyped[countryCode];
	if (!countryEntry) return [];

	const stateEntry = countryEntry.states[stateCode];
	if (!stateEntry) return [];

	const cities = convertSliceToObjects(KEYS, cityList, stateEntry.start, stateEntry.count);
	return cities.sort(compare);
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
