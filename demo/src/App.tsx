import { useMemo, useState } from 'react';
import {
  cascadeFromSubDistrict,
  cascadeFromZipcode,
  formatToDropdownOptions,
  getDistrictsByProvince,
  getSubDistrictsByDistrict,
  getUniqueProvinces,
  getUniqueZipcodes,
  getZipcodeByHierarchy,
  searchAllFields,
  searchByDistrict,
  searchByProvince,
  searchBySubDistrict,
  searchByZipcode,
  type DistrictOnly,
  type ProvinceOnly,
  type SearchLevel,
  type SubDistrictOnly,
  type ThaiAddress,
} from '@krizad/thai-address-helper';
import { DemoLayout, useDemoLang, type DemoLang } from './components/DemoLayout';
import { CodeBlock } from './components/CodeBlock';
import { IconCode, IconCompass, IconLayers, IconSearch, IconTerminal } from './components/Icons';

type PlaygroundTab = 'search' | 'cascade' | 'reverse';
type SearchFnKey = 'all' | 'subDistrict' | 'district' | 'province' | 'zipcode';

const SEARCH_PRESETS = ['เขตพญาไท 10400', 'ต.สุเทพ เชียงใหม่', '10400', 'Bangkok', 'เชียงใหม่', 'หาดใหญ่'];
const ZIP_PRESETS = ['10400', '10110', '50200', '83000', '90110'];
const SUB_PRESETS = ['สามเสนใน', 'สีลม', 'ช้างเผือก', 'ป่าตอง'];

const COPY: Record<
  DemoLang,
  {
    title: string;
    subtitle: (zipCount: number) => string;
    useCases: { title: string; description: string }[];
    playgroundTitle: string;
    playgroundDesc: string;
    tabSearch: string;
    tabCascade: string;
    tabReverse: string;
    searchLabel: string;
    searchPlaceholder: string;
    fnLabel: string;
    fnOptions: Record<SearchFnKey, string>;
    levelLabel: string;
    levelOptions: Record<SearchLevel, string>;
    trySearch: string;
    foundCount: (count: number, capped: boolean) => string;
    emptySearch: string;
    provLabel: string;
    provPlaceholder: string;
    distLabel: string;
    distPlaceholder: string;
    subLabel: string;
    subPlaceholder: string;
    zipOutputLabel: string;
    formatOutputLabel: string;
    selectAll3: string;
    quickExamples: string;
    presetBkk: string;
    presetCnx: string;
    reverseModeLabel: string;
    reverseZipOpt: string;
    reverseSubOpt: string;
    reverseZipLabel: string;
    reverseSubLabel: string;
    reverseZipPlaceholder: string;
    reverseSubPlaceholder: string;
    tryValue: string;
    foundAddr: (count: number) => string;
    emptyReverse: string;
    examplesTitle: string;
    examplesDesc: string;
    examples: { id: string; title: string; desc: string; code: string }[];
  }
> = {
  th: {
    title: 'Thai Address Helper',
    subtitle: (zipCount) =>
      `ค้นหาที่อยู่ไทยครบ 77 จังหวัด (${zipCount.toLocaleString()} รหัสไปรษณีย์) รองรับการค้นหาภาษาไทย-อังกฤษ Cascading Dropdown และ Reverse Lookup ใช้งานได้ทั้ง Node.js และ Browser`,
    useCases: [
      {
        title: 'ช่องค้นหาที่อยู่อัจฉริยะ (Autocomplete)',
        description: 'พิมพ์ชื่อตำบล อำเภอ จังหวัด หรือรหัสไปรษณีย์ทั้งไทยและอังกฤษ แล้วแสดงตัวเลือกทันที',
      },
      {
        title: 'Dropdown แบบต่อเนื่อง 3 ระดับ',
        description: 'เลือกจังหวัด → อำเภอ/เขต → ตำบล/แขวง แล้วเติมรหัสไปรษณีย์ให้อัตโนมัติ',
      },
      {
        title: 'Reverse Lookup จากรหัสไปรษณีย์',
        description: 'กรอกรหัสไปรษณีย์ 5 หลักเพื่อดึงรายการตำบล อำเภอ และจังหวัดที่ตรงกันทั้งหมด',
      },
    ],
    playgroundTitle: 'ทดลองใช้งานจริง',
    playgroundDesc: 'สลับแท็บเพื่อลองค้นหา แบบ Dropdown ต่อเนื่อง และค้นหาย้อนกลับ',
    tabSearch: '1. ค้นหาอัจฉริยะ',
    tabCascade: '2. Cascading Dropdown',
    tabReverse: '3. Reverse Lookup',
    searchLabel: 'คำค้นหา (ไทย / อังกฤษ / รหัสไปรษณีย์)',
    searchPlaceholder: 'เช่น 10400, พญาไท, Bangkok',
    fnLabel: 'ฟังก์ชันค้นหา',
    fnOptions: {
      all: 'searchAllFields (ทุกฟิลด์)',
      subDistrict: 'searchBySubDistrict (ตำบล/แขวง)',
      district: 'searchByDistrict (อำเภอ/เขต)',
      province: 'searchByProvince (จังหวัด)',
      zipcode: 'searchByZipcode (รหัสไปรษณีย์)',
    },
    levelLabel: 'ระดับผลลัพธ์ (level)',
    levelOptions: {
      all: 'all (ข้อมูลเต็มพร้อมรหัสไปรษณีย์)',
      subDistrict: 'subDistrict (ไม่ซ้ำตามตำบล)',
      district: 'district (ไม่ซ้ำตามอำเภอ)',
      province: 'province (ไม่ซ้ำตามจังหวัด)',
    },
    trySearch: 'ลองค้นหา:',
    foundCount: (count, capped) =>
      `พบ ${count.toLocaleString()} รายการ${capped ? ' (แสดง 30 รายการแรก)' : ''}`,
    emptySearch: 'ไม่พบข้อมูลที่อยู่ ลองพิมพ์คำอื่นหรือเลือกตัวอย่างด้านบน',
    provLabel: '1. จังหวัด (getUniqueProvinces)',
    provPlaceholder: '-- เลือกจังหวัด --',
    distLabel: '2. อำเภอ / เขต (getDistrictsByProvince)',
    distPlaceholder: '-- เลือกอำเภอ / เขต --',
    subLabel: '3. ตำบล / แขวง (getSubDistrictsByDistrict)',
    subPlaceholder: '-- เลือกตำบล / แขวง --',
    zipOutputLabel: 'รหัสไปรษณีย์อัตโนมัติ (getZipcodeByHierarchy)',
    formatOutputLabel: 'รูปแบบที่อยู่ (formatToDropdownOptions)',
    selectAll3: 'กรุณาเลือกครบทั้ง 3 ระดับ',
    quickExamples: 'ตัวอย่างด่วน:',
    presetBkk: 'กทม. (แขวง/เขต)',
    presetCnx: 'เชียงใหม่ (ต./อ./จ.)',
    reverseModeLabel: 'โหมดค้นหาย้อนกลับ',
    reverseZipOpt: 'จากรหัสไปรษณีย์ (cascadeFromZipcode)',
    reverseSubOpt: 'จากชื่อตำบล/แขวง (cascadeFromSubDistrict)',
    reverseZipLabel: 'รหัสไปรษณีย์ 5 หลัก (ตรงตัว)',
    reverseSubLabel: 'ชื่อตำบล/แขวง (ไทยหรืออังกฤษ)',
    reverseZipPlaceholder: 'เช่น 10400',
    reverseSubPlaceholder: 'เช่น สามเสนใน หรือ Samsen Nai',
    tryValue: 'ลองค่า:',
    foundAddr: (count) => `พบ ${count} ที่อยู่`,
    emptyReverse: 'ไม่พบข้อมูลที่ตรงกับค่าที่กรอก (ต้องกรอกแบบตรงตัว)',
    examplesTitle: 'ตัวอย่างการใช้งานโค้ดครบทุกฟังก์ชัน',
    examplesDesc: 'คัดลอกไปใช้งานในฟอร์มสมัครสมาชิก หน้าชำระเงิน หรือระบบหลังบ้านได้ทันที',
    examples: [
      {
        id: 'search',
        title: 'ค้นหาที่อยู่แบบระบุฟิลด์หรือค้นหาทั้งหมด (รองรับไทย & อังกฤษ)',
        desc: 'เลือกค้นหาได้ทั้งทุกฟิลด์ (searchAllFields) หรือเฉพาะตำบล อำเภอ จังหวัด และรหัสไปรษณีย์ พร้อมกำหนด level เพื่อลดข้อมูลซ้ำ',
        code: `import {
  searchAllFields,
  searchBySubDistrict,
  searchByDistrict,
  searchByProvince,
  searchByZipcode,
} from '@krizad/thai-address-helper';

// รองรับคำนำหน้า (ต., อ., จ., แขวง, เขต, จังหวัด) และการค้นหาหลายคำติดกัน
const multi = searchAllFields('เขตพญาไท 10400');
const prefixed = searchAllFields('ต.สุเทพ เชียงใหม่');
const bkk = searchByProvince('Bangkok', 'province'); // [{ province: 'กรุงเทพมหานคร', ... }]
const districts = searchByDistrict('เขตพญาไท', 'district');
const subs = searchBySubDistrict('ต.ช้างเผือก', 'subDistrict');
const byZip = searchByZipcode('502'); // ค้นหาบางส่วนได้`,
      },
      {
        id: 'cascade',
        title: 'Cascading Dropdown (จังหวัด → อำเภอ/เขต → ตำบล/แขวง → รหัสไปรษณีย์)',
        desc: 'ดึงรายการจังหวัด อำเภอ ตำบลแบบเรียงตามตัวอักษรภาษาไทย และหารหัสไปรษณีย์อัตโนมัติเมื่อเลือกครบ 3 ระดับ',
        code: `import {
  getUniqueProvinces,
  getDistrictsByProvince,
  getSubDistrictsByDistrict,
  getZipcodeByHierarchy,
  getDropdownList,
} from '@krizad/thai-address-helper';

const provinces = getUniqueProvinces(); // 77 จังหวัด (เรียง ก–ฮ)
const districts = getDistrictsByProvince('กรุงเทพมหานคร'); // รองรับ 'Bangkok'
const subDistricts = getSubDistrictsByDistrict('กรุงเทพมหานคร', 'พญาไท');
const zipcode = getZipcodeByHierarchy('กรุงเทพมหานคร', 'พญาไท', 'สามเสนใน'); // '10400'

// หรือใช้ helper เดียวจบ
const districtList = getDropdownList('district', { province: 'เชียงใหม่' });`,
      },
      {
        id: 'reverse',
        title: 'Reverse Lookup จากรหัสไปรษณีย์หรือตำบล/แขวง',
        desc: 'เหมาะสำหรับฟอร์มที่ให้ผู้ใช้กรอกรหัสไปรษณีย์ก่อนแล้วเติมตำบล อำเภอ จังหวัดให้อัตโนมัติ',
        code: `import {
  cascadeFromZipcode,
  cascadeFromSubDistrict,
  getUniqueZipcodes,
} from '@krizad/thai-address-helper';

const matchesByZip = cascadeFromZipcode('10400');
const matchesBySub = cascadeFromSubDistrict('สามเสนใน'); // รองรับ 'Samsen Nai'
const allZipcodes = getUniqueZipcodes();`,
      },
      {
        id: 'format',
        title: 'แปลงเป็น Dropdown Option (แยก แขวง/เขต สำหรับ กทม. อัตโนมัติ)',
        desc: 'formatToDropdownOptions จะใช้คำนำหน้า แขวง/เขต สำหรับกรุงเทพมหานคร และ ต./อ./จ. สำหรับจังหวัดอื่น',
        code: `import { searchByZipcode, formatToDropdownOptions } from '@krizad/thai-address-helper';

const bkkOptions = formatToDropdownOptions(searchByZipcode('10400'));
// [{ label: 'แขวงสามเสนใน เขตพญาไท กรุงเทพมหานคร 10400', value: 'สามเสนใน|พญาไท|กรุงเทพมหานคร|10400', raw: ... }]

const cnxOptions = formatToDropdownOptions(searchByZipcode('50200'), ' · ');
// label: 'ต.สุเทพ · อ.เมืองเชียงใหม่ · จ.เชียงใหม่ · 50200'`,
      },
    ],
  },
  en: {
    title: 'Thai Address Helper',
    subtitle: (zipCount) =>
      `Search all 77 provinces of Thailand (${zipCount.toLocaleString()} postal codes) in Thai and English, with cascading dropdown helpers and reverse lookup. Works in Node.js and the browser.`,
    useCases: [
      {
        title: 'Smart Autocomplete Search',
        description: 'Search by sub-district, district, province, or postal code in Thai or English with instant results.',
      },
      {
        title: '3-Level Cascading Dropdowns',
        description: 'Select Province → District → Sub-district and resolve the postal code automatically.',
      },
      {
        title: 'Reverse Lookup by Zipcode',
        description: 'Enter a 5-digit postal code to retrieve all matching sub-districts, districts, and provinces.',
      },
    ],
    playgroundTitle: 'Interactive Playground',
    playgroundDesc: 'Switch tabs to try smart search, cascading dropdowns, and reverse lookup.',
    tabSearch: '1. Smart Search',
    tabCascade: '2. Cascading Dropdown',
    tabReverse: '3. Reverse Lookup',
    searchLabel: 'Keyword (Thai / English / Zipcode)',
    searchPlaceholder: 'e.g. 10400, พญาไท, Bangkok',
    fnLabel: 'Search Function',
    fnOptions: {
      all: 'searchAllFields (all fields)',
      subDistrict: 'searchBySubDistrict',
      district: 'searchByDistrict',
      province: 'searchByProvince',
      zipcode: 'searchByZipcode',
    },
    levelLabel: 'Result Level (level)',
    levelOptions: {
      all: 'all (full record with zipcode)',
      subDistrict: 'subDistrict (deduplicated)',
      district: 'district (deduplicated)',
      province: 'province (deduplicated)',
    },
    trySearch: 'Try keyword:',
    foundCount: (count, capped) =>
      `${count.toLocaleString()} match${count === 1 ? '' : 'es'}${capped ? ' (showing first 30)' : ''}`,
    emptySearch: 'No addresses matched. Try another keyword or pick a preset above.',
    provLabel: '1. Province (getUniqueProvinces)',
    provPlaceholder: '-- Select province --',
    distLabel: '2. District (getDistrictsByProvince)',
    distPlaceholder: '-- Select district --',
    subLabel: '3. Sub-district (getSubDistrictsByDistrict)',
    subPlaceholder: '-- Select sub-district --',
    zipOutputLabel: 'Resolved Zipcode (getZipcodeByHierarchy)',
    formatOutputLabel: 'Formatted Option (formatToDropdownOptions)',
    selectAll3: 'Please select all 3 levels',
    quickExamples: 'Quick presets:',
    presetBkk: 'Bangkok (แขวง/เขต)',
    presetCnx: 'Chiang Mai (ต./อ./จ.)',
    reverseModeLabel: 'Lookup Mode',
    reverseZipOpt: 'By zipcode (cascadeFromZipcode)',
    reverseSubOpt: 'By sub-district (cascadeFromSubDistrict)',
    reverseZipLabel: '5-digit Zipcode (exact match)',
    reverseSubLabel: 'Sub-district Name (Thai or English)',
    reverseZipPlaceholder: 'e.g. 10400',
    reverseSubPlaceholder: 'e.g. สามเสนใน or Samsen Nai',
    tryValue: 'Try value:',
    foundAddr: (count) => `${count} address${count === 1 ? '' : 'es'} found`,
    emptyReverse: 'No exact match found for the entered value.',
    examplesTitle: 'Complete Code Examples',
    examplesDesc: 'Copy directly into signup forms, checkout pages, or backend services.',
    examples: [
      {
        id: 'search',
        title: 'Search by Field or All Fields (Thai & English)',
        desc: 'Query all fields at once or target a specific level to return deduplicated provinces, districts, or sub-districts.',
        code: `import {
  searchAllFields,
  searchBySubDistrict,
  searchByDistrict,
  searchByProvince,
  searchByZipcode,
} from '@krizad/thai-address-helper';

// Supports Thai admin prefixes (ต., อ., จ., แขวง, เขต, จังหวัด) and multi-token queries
const multi = searchAllFields('เขตพญาไท 10400');
const prefixed = searchAllFields('ต.สุเทพ เชียงใหม่');
const bkk = searchByProvince('Bangkok', 'province'); // [{ province: 'กรุงเทพมหานคร', ... }]
const districts = searchByDistrict('เขตพญาไท', 'district');
const subs = searchBySubDistrict('ต.ช้างเผือก', 'subDistrict');
const byZip = searchByZipcode('502'); // supports partial zipcode`,
      },
      {
        id: 'cascade',
        title: 'Cascading Dropdown (Province → District → Sub-district → Zipcode)',
        desc: 'Fetch alphabetically sorted Thai lists at each level and resolve the postal code automatically.',
        code: `import {
  getUniqueProvinces,
  getDistrictsByProvince,
  getSubDistrictsByDistrict,
  getZipcodeByHierarchy,
  getDropdownList,
} from '@krizad/thai-address-helper';

const provinces = getUniqueProvinces(); // 77 provinces (sorted in Thai order)
const districts = getDistrictsByProvince('กรุงเทพมหานคร'); // also accepts 'Bangkok'
const subDistricts = getSubDistrictsByDistrict('กรุงเทพมหานคร', 'พญาไท');
const zipcode = getZipcodeByHierarchy('กรุงเทพมหานคร', 'พญาไท', 'สามเสนใน'); // '10400'

// Or use the single unified helper
const districtList = getDropdownList('district', { province: 'เชียงใหม่' });`,
      },
      {
        id: 'reverse',
        title: 'Reverse Lookup by Zipcode or Sub-district',
        desc: 'Ideal for forms where users enter their postal code first to auto-populate the rest of the address.',
        code: `import {
  cascadeFromZipcode,
  cascadeFromSubDistrict,
  getUniqueZipcodes,
} from '@krizad/thai-address-helper';

const matchesByZip = cascadeFromZipcode('10400');
const matchesBySub = cascadeFromSubDistrict('สามเสนใน'); // also accepts 'Samsen Nai'
const allZipcodes = getUniqueZipcodes();`,
      },
      {
        id: 'format',
        title: 'Format Dropdown Options (Bangkok แขวง/เขต Aware)',
        desc: 'formatToDropdownOptions automatically uses แขวง/เขต prefixes for Bangkok and ต./อ./จ. for other provinces.',
        code: `import { searchByZipcode, formatToDropdownOptions } from '@krizad/thai-address-helper';

const bkkOptions = formatToDropdownOptions(searchByZipcode('10400'));
// [{ label: 'แขวงสามเสนใน เขตพญาไท กรุงเทพมหานคร 10400', value: 'สามเสนใน|พญาไท|กรุงเทพมหานคร|10400', raw: ... }]

const cnxOptions = formatToDropdownOptions(searchByZipcode('50200'), ' · ');
// label: 'ต.สุเทพ · อ.เมืองเชียงใหม่ · จ.เชียงใหม่ · 50200'`,
      },
    ],
  },
};

function isFullAddress(item: ThaiAddress | ProvinceOnly | DistrictOnly | SubDistrictOnly): item is ThaiAddress {
  return 'zipcode' in item;
}

function isSubDistrictOnly(item: ThaiAddress | ProvinceOnly | DistrictOnly | SubDistrictOnly): item is SubDistrictOnly {
  return 'subDistrict' in item && !('zipcode' in item);
}

function isDistrictOnly(item: ThaiAddress | ProvinceOnly | DistrictOnly | SubDistrictOnly): item is DistrictOnly {
  return 'district' in item && !('subDistrict' in item);
}

function App() {
  const [lang, setLang] = useDemoLang();
  const c = COPY[lang];

  const [activeTab, setActiveTab] = useState<PlaygroundTab>('search');

  const [keyword, setKeyword] = useState('10400');
  const [searchFn, setSearchFn] = useState<SearchFnKey>('all');
  const [level, setLevel] = useState<SearchLevel>('all');

  const searchResults = useMemo((): Array<ThaiAddress | ProvinceOnly | DistrictOnly | SubDistrictOnly> => {
    if (!keyword.trim()) return [];
    const fn = {
      subDistrict: searchBySubDistrict,
      district: searchByDistrict,
      province: searchByProvince,
      zipcode: searchByZipcode,
      all: searchAllFields,
    }[searchFn];
    if (level === 'province') return fn(keyword, 'province');
    if (level === 'district') return fn(keyword, 'district');
    if (level === 'subDistrict') return fn(keyword, 'subDistrict');
    return fn(keyword, 'all');
  }, [keyword, searchFn, level]);

  const provinces = useMemo(() => getUniqueProvinces(), []);
  const zipCount = useMemo(() => getUniqueZipcodes().length, []);
  const [selectedProvince, setSelectedProvince] = useState('กรุงเทพมหานคร');
  const districts = useMemo(
    () => (selectedProvince ? getDistrictsByProvince(selectedProvince) : []),
    [selectedProvince],
  );
  const [selectedDistrict, setSelectedDistrict] = useState('พญาไท');
  const subDistrictRows = useMemo(
    () => (selectedProvince && selectedDistrict ? getSubDistrictsByDistrict(selectedProvince, selectedDistrict) : []),
    [selectedProvince, selectedDistrict],
  );
  const [selectedSubDistrict, setSelectedSubDistrict] = useState('สามเสนใน');

  const resolvedZipcode = useMemo(() => {
    if (!selectedProvince || !selectedDistrict || !selectedSubDistrict) return null;
    return getZipcodeByHierarchy(selectedProvince, selectedDistrict, selectedSubDistrict);
  }, [selectedProvince, selectedDistrict, selectedSubDistrict]);

  const resolvedOption = useMemo(() => {
    const match = subDistrictRows.find((r) => r.subDistrict === selectedSubDistrict);
    return match ? formatToDropdownOptions([match])[0] : null;
  }, [subDistrictRows, selectedSubDistrict]);

  const handleProvinceChange = (nextProv: string) => {
    setSelectedProvince(nextProv);
    setSelectedDistrict('');
    setSelectedSubDistrict('');
  };

  const handleDistrictChange = (nextDist: string) => {
    setSelectedDistrict(nextDist);
    setSelectedSubDistrict('');
  };

  const [reverseMode, setReverseMode] = useState<'zipcode' | 'subDistrict'>('zipcode');
  const [reverseQuery, setReverseQuery] = useState('10400');

  const reverseResults = useMemo(() => {
    if (!reverseQuery.trim()) return [];
    return reverseMode === 'zipcode'
      ? cascadeFromZipcode(reverseQuery)
      : cascadeFromSubDistrict(reverseQuery);
  }, [reverseMode, reverseQuery]);

  const displayedSearch = searchResults.slice(0, 30);

  const useCasesWithIcons = c.useCases.map((item, idx) => ({
    ...item,
    icon: [
      <IconSearch key="search" size={18} />,
      <IconLayers key="layers" size={18} />,
      <IconCompass key="compass" size={18} />,
    ][idx],
  }));

  return (
    <DemoLayout
      activePackage="thai-address"
      packageName="@krizad/thai-address-helper"
      title={c.title}
      subtitle={c.subtitle(zipCount)}
      githubUrl="https://github.com/KriZad/thai-address-helper-package"
      useCases={useCasesWithIcons}
      lang={lang}
      onLangChange={setLang}
    >
      <section className="section" id="playground">
        <div className="section-header">
          <h2 className="section-title section-title-row">
            <span className="section-title-icon">
              <IconTerminal size={17} />
            </span>
            {c.playgroundTitle}
          </h2>
          <p className="section-desc">{c.playgroundDesc}</p>
        </div>

        <div className="card">
          <div className="tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'search'}
              className={`tab-btn ${activeTab === 'search' ? 'active' : ''}`}
              onClick={() => setActiveTab('search')}
            >
              <IconSearch size={14} />
              {c.tabSearch}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'cascade'}
              className={`tab-btn ${activeTab === 'cascade' ? 'active' : ''}`}
              onClick={() => setActiveTab('cascade')}
            >
              <IconLayers size={14} />
              {c.tabCascade}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'reverse'}
              className={`tab-btn ${activeTab === 'reverse' ? 'active' : ''}`}
              onClick={() => setActiveTab('reverse')}
            >
              <IconCompass size={14} />
              {c.tabReverse}
            </button>
          </div>

          {activeTab === 'search' && (
            <div>
              <div className="form-grid-3">
                <div className="field-group">
                  <label htmlFor="addr-search-input" className="field-label">
                    {c.searchLabel}
                  </label>
                  <input
                    id="addr-search-input"
                    type="text"
                    className="input"
                    placeholder={c.searchPlaceholder}
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="addr-fn-select" className="field-label">
                    {c.fnLabel}
                  </label>
                  <select
                    id="addr-fn-select"
                    className="select"
                    value={searchFn}
                    onChange={(e) => setSearchFn(e.target.value as SearchFnKey)}
                  >
                    {(Object.keys(c.fnOptions) as SearchFnKey[]).map((key) => (
                      <option key={key} value={key}>
                        {c.fnOptions[key]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field-group">
                  <label htmlFor="addr-level-select" className="field-label">
                    {c.levelLabel}
                  </label>
                  <select
                    id="addr-level-select"
                    className="select"
                    value={level}
                    onChange={(e) => setLevel(e.target.value as SearchLevel)}
                  >
                    {(Object.keys(c.levelOptions) as SearchLevel[]).map((key) => (
                      <option key={key} value={key}>
                        {c.levelOptions[key]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="chips">
                <span className="chips-label">{c.trySearch}</span>
                {SEARCH_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className="chip"
                    onClick={() => {
                      setKeyword(preset);
                      setSearchFn('all');
                    }}
                  >
                    {preset}
                  </button>
                ))}
              </div>

              <div className="badge-row mt-2">
                <span className="badge badge-info">{c.foundCount(searchResults.length, searchResults.length > 30)}</span>
              </div>

              {displayedSearch.length === 0 ? (
                <div className="empty-state">{c.emptySearch}</div>
              ) : (
                <div className="result-list">
                  {displayedSearch.map((item, idx) => {
                    if (isFullAddress(item)) {
                      const opt = formatToDropdownOptions([item])[0];
                      return (
                        <div key={`${item.subDistrictId}-${item.zipcode}-${idx}`} className="result-item">
                          <div>
                            <div className="result-item-title">{opt.label}</div>
                            <div className="result-item-sub">
                              {item.subDistrictEng}, {item.districtEng}, {item.provinceEng}
                            </div>
                          </div>
                          <span className="badge badge-neutral mono">{item.zipcode}</span>
                        </div>
                      );
                    }
                    if (isSubDistrictOnly(item)) {
                      return (
                        <div key={`${item.subDistrictId}-${idx}`} className="result-item">
                          <div>
                            <div className="result-item-title">
                              {item.subDistrict} · {item.district} · {item.province}
                            </div>
                            <div className="result-item-sub">
                              {item.subDistrictEng}, {item.districtEng}, {item.provinceEng}
                            </div>
                          </div>
                          <span className="badge badge-neutral mono">ID: {item.subDistrictId}</span>
                        </div>
                      );
                    }
                    if (isDistrictOnly(item)) {
                      return (
                        <div key={`${item.districtId}-${idx}`} className="result-item">
                          <div>
                            <div className="result-item-title">
                              {item.district} · {item.province}
                            </div>
                            <div className="result-item-sub">
                              {item.districtEng}, {item.provinceEng}
                            </div>
                          </div>
                          <span className="badge badge-neutral mono">ID: {item.districtId}</span>
                        </div>
                      );
                    }
                    return (
                      <div key={`${item.provinceId}-${idx}`} className="result-item">
                        <div>
                          <div className="result-item-title">{item.province}</div>
                          <div className="result-item-sub">{item.provinceEng}</div>
                        </div>
                        <span className="badge badge-neutral mono">ID: {item.provinceId}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'cascade' && (
            <div>
              <div className="form-grid-3">
                <div className="field-group">
                  <label htmlFor="cascade-province" className="field-label">
                    {c.provLabel}
                  </label>
                  <select
                    id="cascade-province"
                    className="select"
                    value={selectedProvince}
                    onChange={(e) => handleProvinceChange(e.target.value)}
                  >
                    <option value="">{c.provPlaceholder}</option>
                    {provinces.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field-group">
                  <label htmlFor="cascade-district" className="field-label">
                    {c.distLabel}
                  </label>
                  <select
                    id="cascade-district"
                    className="select"
                    value={selectedDistrict}
                    onChange={(e) => handleDistrictChange(e.target.value)}
                    disabled={!selectedProvince}
                  >
                    <option value="">{c.distPlaceholder}</option>
                    {districts.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field-group">
                  <label htmlFor="cascade-sub" className="field-label">
                    {c.subLabel}
                  </label>
                  <select
                    id="cascade-sub"
                    className="select"
                    value={selectedSubDistrict}
                    onChange={(e) => setSelectedSubDistrict(e.target.value)}
                    disabled={!selectedDistrict}
                  >
                    <option value="">{c.subPlaceholder}</option>
                    {subDistrictRows.map((s) => (
                      <option key={s.subDistrictId} value={s.subDistrict}>
                        {s.subDistrict}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="output-grid mt-3">
                <div className="output-box">
                  <div className="output-label">{c.zipOutputLabel}</div>
                  <div className={`output-value ${!resolvedZipcode ? 'muted' : 'success'}`}>
                    {resolvedZipcode || c.selectAll3}
                  </div>
                </div>
                <div className="output-box">
                  <div className="output-label">{c.formatOutputLabel}</div>
                  <div className={`output-value plain ${!resolvedOption ? 'muted' : ''}`}>
                    {resolvedOption ? resolvedOption.label : c.selectAll3}
                  </div>
                </div>
              </div>

              <div className="chips">
                <span className="chips-label">{c.quickExamples}</span>
                <button
                  type="button"
                  className="chip"
                  onClick={() => {
                    setSelectedProvince('กรุงเทพมหานคร');
                    setSelectedDistrict('พญาไท');
                    setSelectedSubDistrict('สามเสนใน');
                  }}
                >
                  {c.presetBkk}
                </button>
                <button
                  type="button"
                  className="chip"
                  onClick={() => {
                    setSelectedProvince('เชียงใหม่');
                    setSelectedDistrict('เมืองเชียงใหม่');
                    setSelectedSubDistrict('สุเทพ');
                  }}
                >
                  {c.presetCnx}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'reverse' && (
            <div>
              <div className="form-grid-2">
                <div className="field-group">
                  <label htmlFor="reverse-mode" className="field-label">
                    {c.reverseModeLabel}
                  </label>
                  <select
                    id="reverse-mode"
                    className="select"
                    value={reverseMode}
                    onChange={(e) => {
                      const mode = e.target.value as 'zipcode' | 'subDistrict';
                      setReverseMode(mode);
                      setReverseQuery(mode === 'zipcode' ? '10400' : 'สามเสนใน');
                    }}
                  >
                    <option value="zipcode">{c.reverseZipOpt}</option>
                    <option value="subDistrict">{c.reverseSubOpt}</option>
                  </select>
                </div>

                <div className="field-group">
                  <label htmlFor="reverse-query" className="field-label">
                    {reverseMode === 'zipcode' ? c.reverseZipLabel : c.reverseSubLabel}
                  </label>
                  <input
                    id="reverse-query"
                    type="text"
                    className={`input ${reverseMode === 'zipcode' ? 'mono' : ''}`}
                    placeholder={reverseMode === 'zipcode' ? c.reverseZipPlaceholder : c.reverseSubPlaceholder}
                    value={reverseQuery}
                    onChange={(e) => setReverseQuery(e.target.value)}
                  />
                </div>
              </div>

              <div className="chips">
                <span className="chips-label">{c.tryValue}</span>
                {(reverseMode === 'zipcode' ? ZIP_PRESETS : SUB_PRESETS).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className={`chip ${reverseMode === 'zipcode' ? 'mono' : ''}`}
                    onClick={() => setReverseQuery(preset)}
                  >
                    {preset}
                  </button>
                ))}
              </div>

              <div className="badge-row mt-2">
                <span className="badge badge-info">{c.foundAddr(reverseResults.length)}</span>
              </div>

              {reverseResults.length === 0 ? (
                <div className="empty-state">{c.emptyReverse}</div>
              ) : (
                <div className="result-list">
                  {reverseResults.map((item) => {
                    const opt = formatToDropdownOptions([item])[0];
                    return (
                      <div key={item.subDistrictId} className="result-item">
                        <div>
                          <div className="result-item-title">{opt.label}</div>
                          <div className="result-item-sub">
                            {item.subDistrictEng}, {item.districtEng}, {item.provinceEng}
                          </div>
                        </div>
                        <span className="badge badge-neutral mono">{item.zipcode}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <section className="section" id="examples">
        <div className="section-header">
          <h2 className="section-title section-title-row">
            <span className="section-title-icon">
              <IconCode size={17} />
            </span>
            {c.examplesTitle}
          </h2>
          <p className="section-desc">{c.examplesDesc}</p>
        </div>

        <div className="examples-grid">
          {c.examples.map((ex) => (
            <div key={ex.id} className="example-card">
              <h3 className="example-title">{ex.title}</h3>
              <p className="example-desc">{ex.desc}</p>
              <CodeBlock title="example.ts" code={ex.code} lang={lang} />
            </div>
          ))}
        </div>
      </section>
    </DemoLayout>
  );
}

export default App;
