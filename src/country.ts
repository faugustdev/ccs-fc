import countryList from './assets/country.json';
import { compare } from './utils';
import { ICountry } from './interface';

// O(1) lookup map by isoCode
const countryMap = new Map<string, ICountry>();
countryList.forEach((c: ICountry) => { countryMap.set(c.isoCode, c); });

// Get a country by isoCode.
function getCountryByCode(isoCode: string): ICountry | undefined {
	if (!isoCode) return undefined;

	return countryMap.get(isoCode);
}

// Get a list of all countries.
function getAllCountries(): ICountry[] {
	return countryList;
}

function sortByIsoCode(countries: ICountry[]): ICountry[] {
	return countries.sort((a, b) => {
		return compare<ICountry>(a, b, (entity) => {
			return entity.isoCode;
		});
	});
}

export default {
	getCountryByCode,
	getAllCountries,
	sortByIsoCode,
};
