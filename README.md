# @augustdev/ccs-fc

**C**ountry **C**ities **S**tates - **F**ast **C**harged

Optimized fork of [country-state-city](https://github.com/harpreetkhalsagtbit/country-state-city) for fetching Countries, States and Cities.

Data Source: [dr5hn/countries-states-cities-database](https://github.com/dr5hn/countries-states-cities-database)

## What's different from the original?

| Problem | Original (v3) | This fork (v4) |
|---------|---------------|----------------|
| **Bundle size** | Importing `Country` alone pulls in 14MB of city data | Subpath exports: `@augustdev/ccs-fc/country` loads ~96KB |
| **Query speed** | `getCitiesOfState` scans all 148K cities (O(n)) | O(1) lookups via hash maps and per-country files |
| **Memory** | Parsing city.json allocates 30-50MB of heap | Per-country loading: `getCitiesOfState('IN', 'DL')` loads only 127KB |

## Install

```bash
npm i @augustdev/ccs-fc
```

## Usage

### ES6 Modules

```ts
// Full import (same API as the original)
import { Country, State, City } from '@augustdev/ccs-fc';

// Tree-shakeable subpath imports (recommended)
import Country from '@augustdev/ccs-fc/country'; // ~96KB
import State from '@augustdev/ccs-fc/state';     // ~550KB
import City from '@augustdev/ccs-fc/city';        // loads per-country on demand (~127KB for India)

// Interfaces
import { ICountry, IState, ICity } from '@augustdev/ccs-fc';
```

### CommonJS

```js
const { Country, State, City } = require('@augustdev/ccs-fc');

// Or individual modules
const Country = require('@augustdev/ccs-fc/country').default;
const State = require('@augustdev/ccs-fc/state').default;
```

## API

### Country

#### `Country.getCountryByCode(countryCode)`

Returns country details for a valid country code.

Returns: `ICountry | undefined`

```js
Country.getCountryByCode('IN')
// {
//   isoCode: "IN",
//   name: "India",
//   phonecode: "91",
//   flag: "\ud83c\uddee\ud83c\uddf3",
//   currency: "INR",
//   latitude: "20.00000000",
//   longitude: "77.00000000",
//   timezones: [{ zoneName: "Asia/Kolkata", gmtOffset: 19800, ... }]
// }
```

#### `Country.getAllCountries()`

Returns all countries.

Returns: `ICountry[]`

---

### State

#### `State.getStatesOfCountry(countryCode)`

Returns all states for a country. Uses pre-built index for O(1) lookup.

Returns: `IState[]`

```js
State.getStatesOfCountry('IN')
// [{ name: "Delhi", isoCode: "DL", countryCode: "IN", latitude: "28.70405920", longitude: "77.10249020" }, ...]
```

#### `State.getStateByCodeAndCountry(stateCode, countryCode)`

Returns a single state by its code and country code.

Returns: `IState | undefined`

```js
State.getStateByCodeAndCountry('TG', 'IN')
// { name: "Telangana", isoCode: "TG", countryCode: "IN", latitude: "18.11243720", longitude: "79.01929970" }
```

#### `State.getAllStates()`

Returns all states.

Returns: `IState[]`

---

### City

#### `City.getCitiesOfState(countryCode, stateCode)`

Returns all cities for a state. Uses pre-built index internally.

Returns: `ICity[]`

```js
City.getCitiesOfState('IN', 'DL')
// [{ name: "New Delhi", countryCode: "IN", stateCode: "DL", latitude: "28.63576000", longitude: "77.22445000" }, ...]
```

#### `City.getCitiesOfCountry(countryCode)`

Returns all cities for a country. Results are cached per country.

Returns: `ICity[]`

```js
City.getCitiesOfCountry('IN')
```

#### `City.getAllCities()`

Returns all 148K cities. **Warning**: this loads all 192 country files and uses significant memory. Prefer `getCitiesOfCountry` or `getCitiesOfState` when possible.

Returns: `ICity[]`

---

## Interfaces

```ts
interface ICountry {
  name: string;
  phonecode: string;
  isoCode: string;
  flag: string;
  currency: string;
  latitude: string;
  longitude: string;
  timezones?: Timezones[];
}

interface IState {
  name: string;
  isoCode: string;
  countryCode: string;
  latitude?: string | null;
  longitude?: string | null;
}

interface ICity {
  name: string;
  countryCode: string;
  stateCode: string;
  latitude?: string | null;
  longitude?: string | null;
}
```

## Breaking changes from v3

- Removed deprecated `State.getStateByCode()` - use `State.getStateByCodeAndCountry()` instead
- Removed optional method signatures from interfaces (`ICountry.getAllCountries?()`, etc.)
- Subpath exports may require bundler configuration in older setups

## Credits

This package is an optimized fork of [country-state-city](https://github.com/harpreetkhalsagtbit/country-state-city) by [Harpreet Singh](https://github.com/harpreetkhalsagtbit).

Data sourced from [dr5hn/countries-states-cities-database](https://github.com/dr5hn/countries-states-cities-database).

Special thanks to the original contributors:
- [@baywet](https://github.com/baywet) - JS to TS conversion mentoring
- [@dr5hn](https://github.com/dr5hn) - World data dictionary
- [taylorthurlow](https://github.com/taylorthurlow) - Module tree shaking direction

## License

GPL-3.0 (same as the original)
