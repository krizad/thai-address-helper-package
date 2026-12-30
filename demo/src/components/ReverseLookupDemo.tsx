import { useState } from 'react';
import { cascadeFromZipcode, formatToDropdownOptions } from '@krizad/thai-address-helper';
import type { ThaiAddress } from '@krizad/thai-address-helper';
import { CodeBlock } from './CodeBlock';

export const ReverseLookupDemo = () => {
  // === Step-by-step Reverse Lookup State ===
  const [zipcode1, setZipcode1] = useState('');
  const [results1, setResults1] = useState<ThaiAddress[]>([]);
  
  const [selectedSubDistrict, setSelectedSubDistrict] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedProvince, setSelectedProvince] = useState('');

  const [availableSubDistricts, setAvailableSubDistricts] = useState<string[]>([]);
  const [availableDistricts, setAvailableDistricts] = useState<string[]>([]);
  const [availableProvinces, setAvailableProvinces] = useState<string[]>([]);

  const handleZipcode1Change = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setZipcode1(val);
    setSelectedSubDistrict('');
    setSelectedDistrict('');
    setSelectedProvince('');
    
    if (val.length >= 5) {
      const res = cascadeFromZipcode(val);
      setResults1(res);
      
      const subs = [...new Set(res.map(r => r.subDistrict))];
      const dists = [...new Set(res.map(r => r.district))];
      const provs = [...new Set(res.map(r => r.province))];
      
      setAvailableSubDistricts(subs);
      setAvailableDistricts(dists);
      setAvailableProvinces(provs);

      // Auto-select if there's only 1 choice available
      if (subs.length === 1) setSelectedSubDistrict(subs[0]);
      if (dists.length === 1) setSelectedDistrict(dists[0]);
      if (provs.length === 1) setSelectedProvince(provs[0]);
    } else {
      setResults1([]);
      setAvailableSubDistricts([]);
      setAvailableDistricts([]);
      setAvailableProvinces([]);
    }
  };

  const handleSubDistrictChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedSubDistrict(val);
    
    if (val) {
      const filtered = results1.filter(r => r.subDistrict === val);
      const dists = [...new Set(filtered.map(r => r.district))];
      const provs = [...new Set(filtered.map(r => r.province))];
      
      setAvailableDistricts(dists);
      setAvailableProvinces(provs);
      
      if (dists.length === 1) setSelectedDistrict(dists[0]);
      else setSelectedDistrict('');
      
      if (provs.length === 1) setSelectedProvince(provs[0]);
      else setSelectedProvince('');
    } else {
      // reset back to all available from zipcode
      setAvailableDistricts([...new Set(results1.map(r => r.district))]);
      setAvailableProvinces([...new Set(results1.map(r => r.province))]);
      setSelectedDistrict('');
      setSelectedProvince('');
    }
  };

  const handleDistrictChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedDistrict(val);
    
    if (val) {
      const filtered = results1.filter(r => 
        (selectedSubDistrict ? r.subDistrict === selectedSubDistrict : true) && 
        r.district === val
      );
      const provs = [...new Set(filtered.map(r => r.province))];
      
      setAvailableProvinces(provs);
      if (provs.length === 1) setSelectedProvince(provs[0]);
      else setSelectedProvince('');
    }
  };

  // === Single Dropdown Formatter State ===
  const [zipcode2, setZipcode2] = useState('');
  const [results2, setResults2] = useState<ThaiAddress[]>([]);

  const handleZipcode2Change = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setZipcode2(val);
    if (val.length >= 5) {
      setResults2(cascadeFromZipcode(val));
    } else {
      setResults2([]);
    }
  };

  const codeSnippet1 = `// 3.1 Step-by-step Reverse Lookup
const results = cascadeFromZipcode('${zipcode1 || '10500'}');

// Extract unique values to populate dropdowns
const subDistricts = [...new Set(results.map(r => r.subDistrict))];
const districts = [...new Set(results.map(r => r.district))];
const provinces = [...new Set(results.map(r => r.province))];

// If array length === 1, you can auto-select the value!`;

  const codeSnippet2 = `// 3.2 Single Dropdown Format
const results = cascadeFromZipcode('${zipcode2 || '10500'}');
const options = formatToDropdownOptions(results, ' → ');
/*
[
  {
    label: "ต.บางรัก → อ.บางรัก → จ.กรุงเทพมหานคร → 10500",
    value: "บางรัก|บางรัก|กรุงเทพมหานคร|10500"
  }
]
*/`;

  return (
    <div id="reverse" className="glass-panel" style={{ marginBottom: '3rem' }}>
      <h2>3. Reverse Lookup (From Zipcode)</h2>
      <p>Start from a zipcode to autofill everything else. The package handles all one-to-many relationships automatically.</p>
      
      <div style={{ marginTop: '2rem', marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--glass-border)' }}>
        <h3 style={{ fontSize: '1.2rem' }}>3.1 Step-by-step Selection</h3>
      </div>

      <div className="grid-2" style={{ marginBottom: '2rem' }}>
        <div>
          <div className="input-group">
            <label className="input-label">Enter Zipcode (รหัสไปรษณีย์)</label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="e.g. 10500" 
              value={zipcode1}
              onChange={handleZipcode1Change}
            />
          </div>
          
          <div className="input-group">
            <label className="input-label">Select Sub-District (ตำบล/แขวง)</label>
            <select className="input-field" value={selectedSubDistrict} onChange={handleSubDistrictChange} disabled={availableSubDistricts.length === 0} title="Select Sub-District">
              <option value="">{availableSubDistricts.length === 0 ? 'Enter zipcode first' : 'Select Sub-District'}</option>
              {availableSubDistricts.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div className="input-group">
            <label className="input-label">Select District (อำเภอ/เขต)</label>
            <select className="input-field" value={selectedDistrict} onChange={handleDistrictChange} disabled={availableDistricts.length === 0} title="Select District">
              <option value="">{availableDistricts.length === 0 ? 'Enter zipcode first' : 'Select District'}</option>
              {availableDistricts.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          <div className="input-group">
            <label className="input-label">Select Province (จังหวัด)</label>
            <select className="input-field" value={selectedProvince} onChange={(e) => setSelectedProvince(e.target.value)} disabled={availableProvinces.length === 0} title="Select Province">
              <option value="">{availableProvinces.length === 0 ? 'Enter zipcode first' : 'Select Province'}</option>
              {availableProvinces.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </div>
        
        <div>
          <CodeBlock code={codeSnippet1} />
        </div>
      </div>

      <div style={{ marginTop: '2rem', marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--glass-border)' }}>
        <h3 style={{ fontSize: '1.2rem' }}>3.2 Single Dropdown Formatter</h3>
      </div>

      <div className="grid-2">
        <div>
          <div className="input-group">
            <label className="input-label">Enter Zipcode</label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="e.g. 10500" 
              value={zipcode2}
              onChange={handleZipcode2Change}
            />
          </div>
          
          <div className="input-group">
            <label className="input-label">Select Formatted Address</label>
            <select className="input-field" disabled={results2.length === 0} title="Select Formatted Address">
              <option value="">
                {results2.length === 0 ? 'Type 5 digits zipcode to see options' : 'Select your address'}
              </option>
              {formatToDropdownOptions(results2, ' → ').map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>
        
        <div>
          <CodeBlock code={codeSnippet2} />
        </div>
      </div>
    </div>
  );
};
