# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2027-01-01

### Added

- Prefix-aware search: strips Thai administrative prefixes (`ต.`, `อ.`, `จ.`, `ตำบล`, `อำเภอ`, `จังหวัด`, `แขวง`, `เขต`) in `searchBySubDistrict()`, `searchByDistrict()`, `searchByProvince()`, `getDistrictsByProvince()`, `getSubDistrictsByDistrict()`, `getZipcodeByHierarchy()`, and `cascadeFromSubDistrict()`
- Multi-token and spaced-prefix search support in `searchAllFields()` (e.g. `'เขตพญาไท 10400'`, `'ต. สุเทพ จ. เชียงใหม่'`, `'Bangkok 10400'`) while preserving real sub-district names starting with `จ.` (`จ.ป.ร.`)
- Updated demo presets and standardized bilingual EN/TH `README.md`
- Added ESLint 9 + Prettier configs, `lint`/`format` scripts, CI lint step, and GitHub Actions OIDC publish workflow (`publish.yml`)

## [1.0.2] - 2027-01-01

### Changed

- Compacted bundled JSON datasets (`provinces.json`, `districts.json`, `sub_districts.json`) into tuple arrays and disabled sourcemaps in `dist/` (reducing `dist/` from ~7.0 MB to ~1.4 MB)
- Pre-computed lowercase English fields, cached sorted unique lists (`getUniqueProvinces()`, `getUniqueZipcodes()` returning defensive copies), and indexed `cascadeFromZipcode()` / `getDistrictsByProvince()` with `Map`
- Updated `scripts/build-data.js` to output compact tuple arrays
- Redesigned demo site with unified KriZad Thai Helpers theme, Light/Dark mode, and bilingual TH/EN switcher

### Fixed

- `formatToDropdownOptions()` now uses `แขวง`/`เขต` prefixes (without `จ.`) for Bangkok (`กรุงเทพมหานคร`) while keeping `ต.`/`อ.`/`จ.` for other provinces

## [1.0.1] - 2026-12-30

### Added

- Integrated Vite demo app and GitHub Pages deploy workflow

## [1.0.0] - 2026-06-18

### Added

- Initial release of `@krizad/thai-address-helper`
- In-memory Thai address lookup engine (no API required)
- `searchAllFields()` — search across sub-district, district, province, and zipcode
- `searchBySubDistrict()`, `searchByDistrict()`, `searchByProvince()`, `searchByZipcode()` — field-specific search
- `SearchLevel` parameter on all search functions to return targeted data (`province`, `district`, `subDistrict`, `all`)
- English language search support (`subDistrictEng`, `districtEng`, `provinceEng`)
- Cascading dropdown support:
  - `getDropdownList()` — unified function for province/district/subDistrict dropdowns
  - `getUniqueProvinces()`, `getDistrictsByProvince()`, `getSubDistrictsByDistrict()`
  - `getZipcodeByHierarchy()` — auto-fill zipcode from selected hierarchy
  - `getUniqueZipcodes()`
  - `cascadeFromZipcode()`, `cascadeFromSubDistrict()` — reverse cascade for auto-complete forms
- `formatToDropdownOptions()` — format addresses for UI dropdown components (e.g., React-Select)
- Full TypeScript support with `ThaiAddress`, `SearchLevel`, and `DropdownOption` types
- Dual CJS/ESM export via `tsup`
- Zero runtime dependencies
- Node.js >= 18 support