# @krizad/thai-address-helper

[![npm version](https://img.shields.io/npm/v/@krizad/thai-address-helper.svg)](https://www.npmjs.com/package/@krizad/thai-address-helper)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node >=18](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)](package.json)
[![Live Demo](https://img.shields.io/badge/demo-interactive-2563eb.svg)](https://krizad.github.io/thai-address-helper-package/)

Lightweight, zero-dependency Thai address lookup engine covering all 77 provinces (sub-districts, districts, provinces, and zipcodes). Supports Thai/English search, Thai admin prefixes, multi-token queries, cascading dropdowns, and reverse lookup in Node.js and browsers.

ไลบรารีค้นหาข้อมูลที่อยู่ไทยครบ 77 จังหวัด แบบ zero-dependency รองรับการค้นหาภาษาไทย-อังกฤษ คำนำหน้า (`ต.`, `อ.`, `จ.`, `แขวง`, `เขต`, `จังหวัด`) การค้นหาหลายคำติดกัน Cascading Dropdown และ Reverse Lookup ใช้งานได้ทั้ง Node.js และ Browser

---

## Features / ความสามารถหลัก

- **Prefix-Aware & Multi-Token Search** — Automatically strips Thai admin prefixes (`ต.`, `อ.`, `จ.`, `ตำบล`, `อำเภอ`, `จังหวัด`, `แขวง`, `เขต`) and supports multi-token queries such as `'เขตพญาไท 10400'` or `'ต. สุเทพ จ. เชียงใหม่'` (while preserving real names like `จ.ป.ร.`)
- **In-Memory & Fast** — Compact tuple datasets (~484 KB raw) with pre-computed lowercase indexes, `Map` lookups for zipcodes & districts, and defensive copies
- **Thai & English Support** — Search and resolve hierarchy using either Thai or English names
- **Targeted `SearchLevel`** — Return deduplicated `'province'`, `'district'`, `'subDistrict'`, or full `'all'` results
- **Cascading Dropdown & Reverse Lookup** — Build 3-level address forms or auto-fill from zipcode/sub-district
- **Bangkok Prefix Formatting** — `formatToDropdownOptions()` formats Bangkok with `แขวง`/`เขต` (no `จ.`) and other provinces with `ต.`/`อ.`/`จ.`
- **Dual ESM / CJS + Full TypeScript Types** — Zero runtime dependencies, tree-shakeable (`sideEffects: false`)

## Installation / การติดตั้ง

```bash
# npm
npm install @krizad/thai-address-helper

# pnpm
pnpm add @krizad/thai-address-helper

# yarn
yarn add @krizad/thai-address-helper
```

## Usage Examples / ตัวอย่างการใช้งาน

### 1. Prefix-Aware & Multi-Token Search

```typescript
import {
  searchAllFields,
  searchBySubDistrict,
  searchByDistrict,
  searchByProvince,
  searchByZipcode,
} from '@krizad/thai-address-helper';

// Prefix-aware & multi-token queries / รองรับคำนำหน้าและการค้นหาหลายคำติดกัน
const multi = searchAllFields('เขตพญาไท 10400');
const spaced = searchAllFields('ต. สุเทพ จ. เชียงใหม่');
const eng = searchByProvince('Bangkok', 'province'); // [{ province: 'กรุงเทพมหานคร', ... }]
const dist = searchByDistrict('เขตพญาไท', 'district');
const sub = searchBySubDistrict('ต.ช้างเผือก', 'subDistrict');
const zip = searchByZipcode('502'); // partial zipcode match
```

### 2. Cascading Dropdown (`Province → District → Sub-district → Zipcode`)

```typescript
import {
  getDropdownList,
  getUniqueProvinces,
  getDistrictsByProvince,
  getSubDistrictsByDistrict,
  getZipcodeByHierarchy,
} from '@krizad/thai-address-helper';

const provinces = getUniqueProvinces(); // 77 provinces, sorted in Thai order
const districts = getDistrictsByProvince('จ.เชียงใหม่'); // or 'Chiang Mai'
const subDistricts = getSubDistrictsByDistrict('กรุงเทพมหานคร', 'เขตพญาไท');
const zipcode = getZipcodeByHierarchy('จ.กรุงเทพมหานคร', 'เขตพญาไท', 'แขวงสามเสนใน'); // '10400'

// Or use the unified helper
const districtNames = getDropdownList('district', { province: 'กรุงเทพมหานคร' });
```

### 3. Reverse Lookup (`cascadeFromZipcode`, `cascadeFromSubDistrict`)

```typescript
import { cascadeFromZipcode, cascadeFromSubDistrict, getUniqueZipcodes } from '@krizad/thai-address-helper';

const byZip = cascadeFromZipcode('10400');
const bySub = cascadeFromSubDistrict('แขวงสามเสนใน'); // also accepts 'Samsen Nai'
const allZipcodes = getUniqueZipcodes();
```

### 4. Format Dropdown Options (`formatToDropdownOptions`)

```typescript
import { searchByZipcode, formatToDropdownOptions } from '@krizad/thai-address-helper';

const bkk = formatToDropdownOptions(searchByZipcode('10400'));
// label: 'แขวงสามเสนใน เขตพญาไท กรุงเทพมหานคร 10400'

const cnx = formatToDropdownOptions(searchByZipcode('50200'), ' - ');
// label: 'ต.สุเทพ - อ.เมืองเชียงใหม่ - จ.เชียงใหม่ - 50200'
```

## API Reference

| Function / Export | Description (EN / TH) |
| --- | --- |
| `searchAllFields(keyword, level?)` | Multi-token & prefix-aware search across all fields / ค้นหาทุกฟิลด์ (รองรับคำนำหน้าและหลายคำ) |
| `searchBySubDistrict(keyword, level?)` | Search sub-district (TH/EN, strips `ต.`/`ตำบล`/`แขวง`) / ค้นหาตำบล-แขวง |
| `searchByDistrict(keyword, level?)` | Search district (TH/EN, strips `อ.`/`อำเภอ`/`เขต`) / ค้นหาอำเภอ-เขต |
| `searchByProvince(keyword, level?)` | Search province (TH/EN, strips `จ.`/`จังหวัด`) / ค้นหาจังหวัด |
| `searchByZipcode(keyword, level?)` | Partial or exact zipcode search / ค้นหารหัสไปรษณีย์ |
| `getDropdownList(level, parentLocation?)` | Unified dropdown helper / ดึงรายการ dropdown ตามลำดับชั้น |
| `getUniqueProvinces(): string[]` | Sorted copy of all 77 provinces / รายชื่อ 77 จังหวัด |
| `getDistrictsByProvince(province): string[]` | Sorted districts in province (O(1) Map) / รายชื่ออำเภอ-เขตในจังหวัด |
| `getSubDistrictsByDistrict(province, district): ThaiAddress[]` | Full sub-district rows / รายชื่อตำบล-แขวงในอำเภอ |
| `getZipcodeByHierarchy(province, district, subDistrict): string \| null` | Resolve zipcode from hierarchy / หารหัสไปรษณีย์จาก 3 ระดับ |
| `getUniqueZipcodes(): string[]` | Sorted copy of unique zipcodes / รหัสไปรษณีย์ทั้งหมด |
| `cascadeFromZipcode(zipcode): ThaiAddress[]` | Exact zipcode reverse lookup (O(1) Map) / ค้นหาที่อยู่จากรหัสไปรษณีย์ |
| `cascadeFromSubDistrict(subDistrict): ThaiAddress[]` | Exact sub-district reverse lookup / ค้นหาที่อยู่จากชื่อตำบล-แขวง |
| `formatToDropdownOptions(addresses, separator?)` | Format options with Bangkok `แขวง`/`เขต` awareness / แปลงเป็น option สำหรับ UI |
| `ThaiAddress` / `ProvinceOnly` / `DistrictOnly` / `SubDistrictOnly` / `SearchLevel` / `DropdownOption` | Exported TypeScript types |

## Releasing to npm (Trusted Publishing / OIDC)

Create a matching `vX.Y.Z` tag on `main`, then run **Actions → Publish Package → Run workflow** with `release_tag` set to `vX.Y.Z`. No `NPM_TOKEN` is required once [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers/) is configured:

- Provider: **GitHub Actions**
- Organization or user: `krizad`
- Repository: `thai-address-helper-package`
- Workflow filename: `publish.yml`
- Allowed actions: enable **`npm publish`**

## KriZad Thai Helpers Suite

| Package | Description | Demo |
| --- | --- | --- |
| [`@krizad/thai-id-helper`](https://www.npmjs.com/package/@krizad/thai-id-helper) | Thai National ID (77 provinces, 927 districts) & Laser ID toolkit | [Live Demo](https://krizad.github.io/thai-id-helper-package/) |
| [`@krizad/thai-address-helper`](https://www.npmjs.com/package/@krizad/thai-address-helper) | Prefix-aware Thai address search, cascading dropdowns & reverse lookup | [Live Demo](https://krizad.github.io/thai-address-helper-package/) |
| [`@krizad/thai-financial-holiday-helper`](https://www.npmjs.com/package/@krizad/thai-financial-holiday-helper) | BOT Thai financial holidays, business-day math & live feed loader | [Live Demo](https://krizad.github.io/thai-financial-holiday-helper-package/) |
| [`@krizad/thai-baht-text`](https://www.npmjs.com/package/@krizad/thai-baht-text) | Thai Baht text converter, number reading, Thai digits & currency formatting | [Live Demo](https://krizad.github.io/thai-baht-text-package/) |
| [`@krizad/thai-phone-helper`](https://www.npmjs.com/package/@krizad/thai-phone-helper) | Thai phone validator, `+66`/E.164 formatter, PDPA masker & NBTC area codes | [Live Demo](https://krizad.github.io/thai-phone-helper-package/) |
| [`@krizad/thai-date-helper`](https://www.npmjs.com/package/@krizad/thai-date-helper) | Buddhist Era (พ.ศ.) date formatter, parser, Thai digits & relative time | [Live Demo](https://krizad.github.io/thai-date-helper-package/) |

## License

[MIT](LICENSE)
