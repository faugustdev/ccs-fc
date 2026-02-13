# Changelog

## v4.1.0

### Per-country city splitting & runtime optimizations

**City data split into 192 per-country files** — `getCitiesOfState('IN', 'DL')` now loads only India's 127KB file instead of the entire 4.8MB city dataset. Most apps will never load more than 1-3 country files at runtime.

| Scenario | v4.0.0 | v4.1.0 |
|----------|--------|--------|
| `getCitiesOfState('IN', 'DL')` | loads 8MB | loads 127KB (-97%) |
| `getCitiesOfState('US', 'NY')` | loads 8MB | loads 663KB (-92%) |
| `getCitiesOfCountry('AD')` | loads 8MB | loads 377 bytes |
| Only using Country/State | loads 8MB (eager import) | loads 0 bytes (lazy) |

#### Changes

- **Per-country city files**: `city.json` is now split into 192 individual files (`cities/US.json`, `cities/IN.json`, etc.) at build time. Each file is loaded on demand via lazy `require()`.
- **Grouped format with numeric coordinates**: City data stored as `{stateCode: [[name, lat, lng], ...]}` with `parseFloat` coordinates, reducing total city data from ~8MB to ~4.8MB.
- **O(1) country/state lookups**: `getCountryByCode` and `getStateByCodeAndCountry` now use `Map` instead of linear `findIndex` scans.
- **Removed `city-index.json`**: The per-country file structure serves as its own index.
- **Cleaned up utils**: Removed `findEntryByCode`, `findStateByCodeAndCountryCode`, `convertArrayToObject`, and `convertSliceToObjects` (no longer needed).

#### No breaking changes

The public API (`ICountry`, `IState`, `ICity`, all function signatures and return types) is unchanged. This is a drop-in upgrade from v4.0.0.

---

## v4.0.0

### Indexed lookups, subpath exports, and lazy caching

- **Subpath exports**: `@augustdev/ccs-fc/country`, `/state`, `/city` for tree-shakeable imports.
- **Pre-built indexes**: `city-index.json` and `state-index.json` for O(1) group lookups.
- **Compact city format**: Cities stored as `string[][]` arrays instead of objects (~8MB vs ~16MB).
- **Lazy per-country caching**: `getCitiesOfCountry` converts only the requested country slice.
- **Dual-format build**: ESM (`lib/`) and CommonJS (`lib/cjs/`) with proper `exports` map.
- **Removed deprecated `State.getStateByCode()`** — use `State.getStateByCodeAndCountry()`.
