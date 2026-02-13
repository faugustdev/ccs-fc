/* eslint-disable no-shadow */
import { City } from '../index';
import { ICity } from '../interface';

const executeAllTests = (City: any) => {
	describe('Check for City Module', () => {
		test('Check Cities for Delhi', () => {
			const countryCode = 'IN';
			const stateCode = 'DL';
			const cities: any = City.getCitiesOfState(countryCode, stateCode);
			const names = cities.map((city: ICity) => {
				return city.name;
			});
			expect(names).toEqual([
				'Alipur',
				'Bawana',
				'Central Delhi',
				'Delhi',
				'Deoli',
				'East Delhi',
				'Karol Bagh',
				'Najafgarh',
				'Nangloi Jat',
				'Narela',
				'New Delhi',
				'North Delhi',
				'North East Delhi',
				'North West Delhi',
				'Pitampura',
				'Rohini',
				'South Delhi',
				'South West Delhi',
				'West Delhi',
			]);
		});

		test('Check Cities for undefined State', () => {
			let countryCode;
			const stateCode = 'DL';
			const cities: any = City.getCitiesOfState(countryCode, stateCode);

			expect(cities.length).toEqual(0);
		});

		test('Check Cities for undefined State', () => {
			const countryCode = 'IN';
			let stateCode;
			const cities: any = City.getCitiesOfState(countryCode, stateCode);
			expect(cities.length).toEqual(0);
		});

		test('getCitiesOfCountry returns cities for Spain', () => {
			const cities: any = City.getCitiesOfCountry('ES');
			expect(cities.length).toBeGreaterThan(0);
			expect(cities[0]).toHaveProperty('name');
			expect(cities[0]).toHaveProperty('countryCode', 'ES');
			expect(cities[0]).toHaveProperty('stateCode');
			expect(cities[0]).toHaveProperty('latitude');
			expect(cities[0]).toHaveProperty('longitude');
		});

		test('getCitiesOfCountry returns empty for undefined code', () => {
			let code;
			const cities: any = City.getCitiesOfCountry(code);
			expect(cities.length).toEqual(0);
		});

		test('getCitiesOfCountry returns empty for invalid code', () => {
			const cities: any = City.getCitiesOfCountry('ZZ');
			expect(cities.length).toEqual(0);
		});

		test('getAllCities returns all cities', () => {
			const cities: ICity[] = City.getAllCities();
			expect(cities.length).toBeGreaterThan(140000);
			expect(cities[0]).toHaveProperty('name');
			expect(cities[0]).toHaveProperty('countryCode');
		});

		test('getAllCities returns cached result on second call', () => {
			const first = City.getAllCities();
			const second = City.getAllCities();
			expect(first).toBe(second);
		});

		test('sortByStateAndName sorts correctly', () => {
			const cities: ICity[] = [
				{ name: 'Zaragoza', countryCode: 'ES', stateCode: 'AR', latitude: '0', longitude: '0' },
				{ name: 'Madrid', countryCode: 'ES', stateCode: 'MD', latitude: '0', longitude: '0' },
				{ name: 'Alcalá', countryCode: 'ES', stateCode: 'MD', latitude: '0', longitude: '0' },
				{ name: 'Barcelona', countryCode: 'ES', stateCode: 'CT', latitude: '0', longitude: '0' },
			];
			const sorted = City.sortByStateAndName(cities);
			const names = sorted.map((c: ICity) => {
				return c.name;
			});
			expect(names).toEqual(['Zaragoza', 'Barcelona', 'Alcalá', 'Madrid']);
		});
	});
};
export default executeAllTests;
executeAllTests(City);
