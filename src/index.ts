import provincesData from '../data/provinces.json';
import districtsData from '../data/districts.json';
import subDistrictsData from '../data/sub_districts.json';

export interface ThaiAddress {
  subDistrict: string;
  district: string;
  province: string;
  zipcode: string;
  subDistrictEng: string;
  districtEng: string;
  provinceEng: string;
  subDistrictId: number;
  districtId: number;
  provinceId: number;
}

export type ProvinceOnly = Pick<ThaiAddress, 'province' | 'provinceEng' | 'provinceId'>;
export type DistrictOnly = Pick<ThaiAddress, 'district' | 'districtEng' | 'districtId' | 'province' | 'provinceEng' | 'provinceId'>;
export type SubDistrictOnly = Pick<ThaiAddress, 'subDistrict' | 'subDistrictEng' | 'subDistrictId' | 'district' | 'districtEng' | 'districtId' | 'province' | 'provinceEng' | 'provinceId'>;

export type SearchLevel = 'all' | 'province' | 'district' | 'subDistrict';

export interface DropdownOption {
  label: string;
  value: string;
  raw: ThaiAddress;
}

type ProvinceTuple = [provinceId: number, provinceNameTh: string, provinceNameEn: string];
type DistrictTuple = [districtId: number, provinceId: number, districtNameTh: string, districtNameEn: string];
type SubDistrictTuple = [subDistrictId: number, districtId: number, subDistrictNameTh: string, subDistrictNameEn: string, zipcode: string];

interface IndexedAddress {
  addr: ThaiAddress;
  subEn: string;
  distEn: string;
  provEn: string;
}

const provinceMap = new Map<number, ProvinceTuple>(
  (provincesData as ProvinceTuple[]).map((p) => [p[0], p]),
);
const districtMap = new Map<number, DistrictTuple>(
  (districtsData as DistrictTuple[]).map((d) => [d[0], d]),
);

const indexedDb: IndexedAddress[] = (subDistrictsData as SubDistrictTuple[]).map((sub) => {
  const dist = districtMap.get(sub[1])!;
  const prov = provinceMap.get(dist[1])!;

  const addr: ThaiAddress = {
    subDistrict: sub[2],
    district: dist[2],
    province: prov[1],
    zipcode: String(sub[4]),
    subDistrictEng: sub[3],
    districtEng: dist[3],
    provinceEng: prov[2],
    subDistrictId: sub[0],
    districtId: dist[0],
    provinceId: prov[0],
  };

  return {
    addr,
    subEn: addr.subDistrictEng.toLowerCase(),
    distEn: addr.districtEng.toLowerCase(),
    provEn: addr.provinceEng.toLowerCase(),
  };
});

// Pre-computed caches and indexes for O(1) lookups without mutating source arrays
const uniqueProvinces: string[] = [
  ...new Set(indexedDb.map((item) => item.addr.province)),
].sort((a, b) => a.localeCompare(b, 'th'));

const uniqueZipcodes: string[] = [
  ...new Set(indexedDb.map((item) => item.addr.zipcode)),
].sort((a, b) => a.localeCompare(b));

const zipcodeIndex = new Map<string, ThaiAddress[]>();
const districtsByProvinceSets = new Map<string, Set<string>>();

for (const item of indexedDb) {
  const { addr, provEn } = item;

  let zipList = zipcodeIndex.get(addr.zipcode);
  if (!zipList) {
    zipList = [];
    zipcodeIndex.set(addr.zipcode, zipList);
  }
  zipList.push(addr);

  let provThSet = districtsByProvinceSets.get(addr.province);
  if (!provThSet) {
    provThSet = new Set();
    districtsByProvinceSets.set(addr.province, provThSet);
  }
  provThSet.add(addr.district);

  let provEnSet = districtsByProvinceSets.get(provEn);
  if (!provEnSet) {
    provEnSet = new Set();
    districtsByProvinceSets.set(provEn, provEnSet);
  }
  provEnSet.add(addr.district);
}

const districtsByProvinceIndex = new Map<string, string[]>();
for (const [key, set] of districtsByProvinceSets) {
  districtsByProvinceIndex.set(
    key,
    [...set].sort((a, b) => a.localeCompare(b, 'th')),
  );
}

const clean = (keyword: string): string => keyword.trim().toLowerCase();

const SUB_DISTRICT_PREFIX_RE = /^(?:ตำบล|แขวง|ต\.)\s*/;
const DISTRICT_PREFIX_RE = /^(?:อำเภอ|เขต|อ\.)\s*/;
const PROVINCE_PREFIX_RE = /^(?:จังหวัด|จ\.)\s*/;
const ANY_PREFIX_RE = /^(?:ตำบล|แขวง|ต\.|อำเภอ|เขต|อ\.|จังหวัด|จ\.)\s*/;
const STANDALONE_PREFIX_SPACE_RE = /(^|\s)(ตำบล|แขวง|ต\.|อำเภอ|เขต|อ\.|จังหวัด|จ\.)\s+/g;

function stripPrefix(value: string, regex: RegExp): string {
  return value.trim().replace(regex, '').trim();
}

function tokenizeSearchQuery(keyword: string): Array<{ raw: string; stripped: string }> {
  const collapsed = keyword.trim().toLowerCase().replace(STANDALONE_PREFIX_SPACE_RE, '$1$2');
  if (!collapsed) return [];
  return collapsed
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => ({
      raw: token,
      stripped: token.replace(ANY_PREFIX_RE, ''),
    }))
    .filter((token) => token.stripped.length > 0);
}

function formatSearchResult(results: ThaiAddress[], level: SearchLevel): ThaiAddress[] | ProvinceOnly[] | DistrictOnly[] | SubDistrictOnly[] {
  if (level === 'province') {
    const map = new Map<number, ProvinceOnly>();
    results.forEach((r) => {
      if (!map.has(r.provinceId)) {
        map.set(r.provinceId, { province: r.province, provinceEng: r.provinceEng, provinceId: r.provinceId });
      }
    });
    return Array.from(map.values());
  }

  if (level === 'district') {
    const map = new Map<number, DistrictOnly>();
    results.forEach((r) => {
      if (!map.has(r.districtId)) {
        map.set(r.districtId, {
          district: r.district,
          districtEng: r.districtEng,
          districtId: r.districtId,
          province: r.province,
          provinceEng: r.provinceEng,
          provinceId: r.provinceId,
        });
      }
    });
    return Array.from(map.values());
  }

  if (level === 'subDistrict') {
    const map = new Map<number, SubDistrictOnly>();
    results.forEach((r) => {
      if (!map.has(r.subDistrictId)) {
        map.set(r.subDistrictId, {
          subDistrict: r.subDistrict,
          subDistrictEng: r.subDistrictEng,
          subDistrictId: r.subDistrictId,
          district: r.district,
          districtEng: r.districtEng,
          districtId: r.districtId,
          province: r.province,
          provinceEng: r.provinceEng,
          provinceId: r.provinceId,
        });
      }
    });
    return Array.from(map.values());
  }

  return results;
}

/**
 * ====================================================
 * 1. SEARCH FUNCTIONS (Field-specific and Combined)
 * ====================================================
 */

/**
 * Search addresses by sub-district name (Thai or English).
 * @param keyword - The sub-district name to search for (supports partial match in Thai or English).
 * @param level - The level of detail to return: 'all' (default), 'province', 'district', or 'subDistrict'.
 */
export function searchBySubDistrict(keyword: string, level?: 'all'): ThaiAddress[];
export function searchBySubDistrict(keyword: string, level: 'province'): ProvinceOnly[];
export function searchBySubDistrict(keyword: string, level: 'district'): DistrictOnly[];
export function searchBySubDistrict(keyword: string, level: 'subDistrict'): SubDistrictOnly[];
export function searchBySubDistrict(keyword: string, level: SearchLevel = 'all'): ThaiAddress[] | ProvinceOnly[] | DistrictOnly[] | SubDistrictOnly[] {
  const rawQuery = clean(keyword);
  if (!rawQuery) return [];
  const strippedQuery = stripPrefix(rawQuery, SUB_DISTRICT_PREFIX_RE);
  if (!strippedQuery) return [];
  const results = indexedDb
    .filter(
      (item) =>
        item.addr.subDistrict.includes(strippedQuery) ||
        item.addr.subDistrict.includes(rawQuery) ||
        item.subEn.includes(strippedQuery),
    )
    .map((item) => item.addr);
  return formatSearchResult(results, level);
}

/**
 * Search addresses by district name (Thai or English).
 * @param keyword - The district name to search for (supports partial match in Thai or English).
 * @param level - The level of detail to return: 'all' (default), 'province', 'district', or 'subDistrict'.
 */
export function searchByDistrict(keyword: string, level?: 'all'): ThaiAddress[];
export function searchByDistrict(keyword: string, level: 'province'): ProvinceOnly[];
export function searchByDistrict(keyword: string, level: 'district'): DistrictOnly[];
export function searchByDistrict(keyword: string, level: 'subDistrict'): SubDistrictOnly[];
export function searchByDistrict(keyword: string, level: SearchLevel = 'all'): ThaiAddress[] | ProvinceOnly[] | DistrictOnly[] | SubDistrictOnly[] {
  const query = stripPrefix(clean(keyword), DISTRICT_PREFIX_RE);
  if (!query) return [];
  const results = indexedDb
    .filter((item) => item.addr.district.includes(query) || item.distEn.includes(query))
    .map((item) => item.addr);
  return formatSearchResult(results, level);
}

/**
 * Search addresses by province name (Thai or English).
 * @param keyword - The province name to search for (supports partial match in Thai or English).
 * @param level - The level of detail to return: 'all' (default), 'province', 'district', or 'subDistrict'.
 */
export function searchByProvince(keyword: string, level?: 'all'): ThaiAddress[];
export function searchByProvince(keyword: string, level: 'province'): ProvinceOnly[];
export function searchByProvince(keyword: string, level: 'district'): DistrictOnly[];
export function searchByProvince(keyword: string, level: 'subDistrict'): SubDistrictOnly[];
export function searchByProvince(keyword: string, level: SearchLevel = 'all'): ThaiAddress[] | ProvinceOnly[] | DistrictOnly[] | SubDistrictOnly[] {
  const query = stripPrefix(clean(keyword), PROVINCE_PREFIX_RE);
  if (!query) return [];
  const results = indexedDb
    .filter((item) => item.addr.province.includes(query) || item.provEn.includes(query))
    .map((item) => item.addr);
  return formatSearchResult(results, level);
}

/**
 * Search addresses by zipcode.
 * @param keyword - The zipcode to search for (supports partial match).
 * @param level - The level of detail to return: 'all' (default), 'province', 'district', or 'subDistrict'.
 */
export function searchByZipcode(keyword: string, level?: 'all'): ThaiAddress[];
export function searchByZipcode(keyword: string, level: 'province'): ProvinceOnly[];
export function searchByZipcode(keyword: string, level: 'district'): DistrictOnly[];
export function searchByZipcode(keyword: string, level: 'subDistrict'): SubDistrictOnly[];
export function searchByZipcode(keyword: string, level: SearchLevel = 'all'): ThaiAddress[] | ProvinceOnly[] | DistrictOnly[] | SubDistrictOnly[] {
  const query = clean(keyword);
  if (!query) return [];
  const results = indexedDb
    .filter((item) => item.addr.zipcode.includes(query))
    .map((item) => item.addr);
  return formatSearchResult(results, level);
}

/**
 * Search addresses across all fields (sub-district, district, province, and zipcode).
 * Supports Thai administrative prefixes (ต., อ., จ., แขวง, เขต, จังหวัด) and multi-token queries (e.g. "พญาไท 10400").
 * @param keyword - The keyword to search for across all address fields (supports partial match in Thai or English).
 * @param level - The level of detail to return: 'all' (default), 'province', 'district', or 'subDistrict'.
 */
export function searchAllFields(keyword: string, level?: 'all'): ThaiAddress[];
export function searchAllFields(keyword: string, level: 'province'): ProvinceOnly[];
export function searchAllFields(keyword: string, level: 'district'): DistrictOnly[];
export function searchAllFields(keyword: string, level: 'subDistrict'): SubDistrictOnly[];
export function searchAllFields(keyword: string, level: SearchLevel = 'all'): ThaiAddress[] | ProvinceOnly[] | DistrictOnly[] | SubDistrictOnly[] {
  const tokens = tokenizeSearchQuery(keyword);
  if (tokens.length === 0) return [];
  const results = indexedDb
    .filter((item) =>
      tokens.every((token) => {
        const t = token.stripped;
        const r = token.raw;
        return (
          item.addr.subDistrict.includes(t) ||
          item.addr.subDistrict.includes(r) ||
          item.subEn.includes(t) ||
          item.addr.district.includes(t) ||
          item.distEn.includes(t) ||
          item.addr.province.includes(t) ||
          item.provEn.includes(t) ||
          item.addr.zipcode.includes(t)
        );
      }),
    )
    .map((item) => item.addr);
  return formatSearchResult(results, level);
}

/**
 * ====================================================
 * 2. CASCADING DROPDOWN HELPERS (Hierarchical / Reverse Lookup)
 * ====================================================
 */

/**
 * Get a list of unique values for a dropdown at the specified level, optionally filtered by a parent location.
 * @param level - The dropdown level to retrieve: 'province', 'district', or 'subDistrict'.
 * @param parentLocation - The parent location to filter by. Required for 'district' (needs province) and 'subDistrict' (needs province + district).
 */
export function getDropdownList(
  level: 'province' | 'district' | 'subDistrict',
  parentLocation?: { province?: string; district?: string },
): string[] {
  if (level === 'province') {
    return getUniqueProvinces();
  }

  if (level === 'district') {
    if (!parentLocation?.province) return [];
    return getDistrictsByProvince(parentLocation.province);
  }

  if (level === 'subDistrict') {
    if (!parentLocation?.province || !parentLocation?.district) return [];
    const subs = getSubDistrictsByDistrict(parentLocation.province, parentLocation.district);
    const subNames = subs.map((item) => item.subDistrict);
    return [...new Set(subNames)].sort((a, b) => a.localeCompare(b, 'th'));
  }

  return [];
}

/**
 * Get all unique province names sorted in Thai alphabetical order.
 */
export function getUniqueProvinces(): string[] {
  return [...uniqueProvinces];
}

/**
 * Get unique district names within a given province.
 * @param province - The province name in Thai or English (case-insensitive English match).
 */
export function getDistrictsByProvince(province: string): string[] {
  const cleanProv = stripPrefix(province, PROVINCE_PREFIX_RE);
  if (!cleanProv) return [];
  const cached =
    districtsByProvinceIndex.get(cleanProv) ??
    districtsByProvinceIndex.get(cleanProv.toLowerCase());
  return cached ? [...cached] : [];
}

/**
 * Get all sub-district address entries matching the given province and district.
 * @param province - The province name in Thai or English (case-insensitive English match).
 * @param district - The district name in Thai or English (case-insensitive English match).
 */
export function getSubDistrictsByDistrict(province: string, district: string): ThaiAddress[] {
  const cleanProv = stripPrefix(province, PROVINCE_PREFIX_RE);
  const cleanProvLower = cleanProv.toLowerCase();
  const cleanDist = stripPrefix(district, DISTRICT_PREFIX_RE);
  const cleanDistLower = cleanDist.toLowerCase();
  if (!cleanProv || !cleanDist) return [];
  return indexedDb
    .filter(
      (item) =>
        (item.addr.province === cleanProv || item.provEn === cleanProvLower) &&
        (item.addr.district === cleanDist || item.distEn === cleanDistLower),
    )
    .map((item) => item.addr);
}

/**
 * Look up the zipcode for a specific sub-district within a province and district.
 * @param province - The province name in Thai or English (case-insensitive English match).
 * @param district - The district name in Thai or English (case-insensitive English match).
 * @param subDistrict - The sub-district name in Thai or English (case-insensitive English match).
 * @returns The matching zipcode, or null if no match is found.
 */
export function getZipcodeByHierarchy(province: string, district: string, subDistrict: string): string | null {
  const cleanProv = stripPrefix(province, PROVINCE_PREFIX_RE);
  const cleanProvLower = cleanProv.toLowerCase();
  const cleanDist = stripPrefix(district, DISTRICT_PREFIX_RE);
  const cleanDistLower = cleanDist.toLowerCase();
  const rawSub = subDistrict.trim();
  const cleanSub = stripPrefix(rawSub, SUB_DISTRICT_PREFIX_RE);
  const cleanSubLower = cleanSub.toLowerCase();
  if (!cleanProv || !cleanDist || (!cleanSub && !rawSub)) return null;

  const match = indexedDb.find(
    (item) =>
      (item.addr.province === cleanProv || item.provEn === cleanProvLower) &&
      (item.addr.district === cleanDist || item.distEn === cleanDistLower) &&
      (item.addr.subDistrict === cleanSub || item.addr.subDistrict === rawSub || item.subEn === cleanSubLower),
  );
  return match ? match.addr.zipcode : null;
}

/**
 * Get all unique zipcodes sorted in ascending order.
 */
export function getUniqueZipcodes(): string[] {
  return [...uniqueZipcodes];
}

/**
 * Find all address entries matching an exact zipcode.
 * @param zipcode - The exact zipcode to search for.
 */
export function cascadeFromZipcode(zipcode: string): ThaiAddress[] {
  const query = zipcode.trim();
  if (!query) return [];
  const cached = zipcodeIndex.get(query);
  return cached ? [...cached] : [];
}

/**
 * Find all address entries matching a sub-district name (Thai or English).
 * @param subDistrict - The sub-district name in Thai or English (case-insensitive English match).
 */
export function cascadeFromSubDistrict(subDistrict: string): ThaiAddress[] {
  const rawQuery = subDistrict.trim();
  if (!rawQuery) return [];
  const query = stripPrefix(rawQuery, SUB_DISTRICT_PREFIX_RE);
  const queryLower = query.toLowerCase();
  return indexedDb
    .filter(
      (item) =>
        item.addr.subDistrict === query ||
        item.addr.subDistrict === rawQuery ||
        item.subEn === queryLower,
    )
    .map((item) => item.addr);
}

/**
 * ====================================================
 * 3. UI FORMATTER (Convert data for Dropdown Component)
 * ====================================================
 */

/**
 * Convert an array of ThaiAddress entries into dropdown options with formatted labels and pipe-delimited values.
 * Uses แขวง/เขต prefixes for Bangkok (กรุงเทพมหานคร) and ต./อ./จ. for other provinces.
 * @param addresses - The array of ThaiAddress entries to format.
 * @param separator - The separator string between address parts in the label. Defaults to a single space.
 */
export function formatToDropdownOptions(addresses: ThaiAddress[], separator: string = ' '): DropdownOption[] {
  return addresses.map((item) => {
    const isBangkok = item.province === 'กรุงเทพมหานคร';
    const label = isBangkok
      ? `แขวง${item.subDistrict}${separator}เขต${item.district}${separator}${item.province}${separator}${item.zipcode}`
      : `ต.${item.subDistrict}${separator}อ.${item.district}${separator}จ.${item.province}${separator}${item.zipcode}`;

    return {
      label,
      value: `${item.subDistrict}|${item.district}|${item.province}|${item.zipcode}`,
      raw: item,
    };
  });
}
