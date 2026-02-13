import stateList from './assets/state.json';
import stateIndex from './assets/state-index.json';
import { compare } from './utils';
import { IState } from './interface';

const stateIndexTyped = stateIndex as { [countryCode: string]: { start: number; count: number } };

// O(1) lookup map by "countryCode-isoCode"
const stateMap = new Map<string, IState>();
stateList.forEach((s: IState) => { stateMap.set(`${s.countryCode}-${s.isoCode}`, s); });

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

	return stateMap.get(`${countryCode}-${stateCode}`);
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
