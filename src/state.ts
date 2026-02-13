import stateList from './assets/state.json';
import stateIndex from './assets/state-index.json';
import { findStateByCodeAndCountryCode, compare } from './utils';
import { IState } from './interface';

const stateIndexTyped = stateIndex as { [countryCode: string]: { start: number; count: number } };

// Get a list of all states.
export function getAllStates(): IState[] {
	return stateList;
}

// Get a list of states belonging to a specific country.
export function getStatesOfCountry(countryCode: string = ''): IState[] {
	if (!countryCode) return [];

	const entry = stateIndexTyped[countryCode];
	if (!entry) return [];

	const states = stateList.slice(entry.start, entry.start + entry.count);
	return states.sort(compare);
}

export function getStateByCodeAndCountry(stateCode: string, countryCode: string): IState | undefined {
	if (!stateCode) return undefined;
	if (!countryCode) return undefined;

	return findStateByCodeAndCountryCode(stateList, stateCode, countryCode);
}

function sortByIsoCode(countries: IState[]): IState[] {
	return countries.sort((a, b) => {
		return compare<IState>(a, b, (entity) => {
			return `${entity.countryCode}-${entity.isoCode}`;
		});
	});
}

export default {
	getAllStates,
	getStatesOfCountry,
	getStateByCodeAndCountry,
	sortByIsoCode,
};
