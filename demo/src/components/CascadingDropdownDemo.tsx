import { useState, useEffect } from 'react';
import { getDropdownList, getZipcodeByHierarchy } from '@krizad/thai-address-helper';
import { CodeBlock } from './CodeBlock';

export const CascadingDropdownDemo = () => {
  const [provinces, setProvinces] = useState<string[]>([]);
  const [districts, setDistricts] = useState<string[]>([]);
  const [subDistricts, setSubDistricts] = useState<string[]>([]);
  
  const [selectedProvince, setSelectedProvince] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedSubDistrict, setSelectedSubDistrict] = useState('');
  const [zipcode, setZipcode] = useState('');

  useEffect(() => {
    setProvinces(getDropdownList('province'));
  }, []);

  const handleProvinceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const prov = e.target.value;
    setSelectedProvince(prov);
    setSelectedDistrict('');
    setSelectedSubDistrict('');
    setZipcode('');
    if (prov) {
      setDistricts(getDropdownList('district', { province: prov }));
    } else {
      setDistricts([]);
    }
    setSubDistricts([]);
  };

  const handleDistrictChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const dist = e.target.value;
    setSelectedDistrict(dist);
    setSelectedSubDistrict('');
    setZipcode('');
    if (dist) {
      setSubDistricts(getDropdownList('subDistrict', { province: selectedProvince, district: dist }));
    } else {
      setSubDistricts([]);
    }
  };

  const handleSubDistrictChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const sub = e.target.value;
    setSelectedSubDistrict(sub);
    if (sub) {
      const zip = getZipcodeByHierarchy(selectedProvince, selectedDistrict, sub);
      setZipcode(zip || '');
    } else {
      setZipcode('');
    }
  };

  const codeSnippet = `import { getDropdownList, getZipcodeByHierarchy } from '@krizad/thai-address-helper';

// 1. Load provinces on mount
const provinces = getDropdownList('province');

// 2. On province select:
const districts = getDropdownList('district', { province: '${selectedProvince || 'เชียงใหม่'}' });

// 3. On district select:
const subDistricts = getDropdownList('subDistrict', { 
  province: '${selectedProvince || 'เชียงใหม่'}', 
  district: '${selectedDistrict || 'เมืองเชียงใหม่'}' 
});

// 4. On sub-district select (Autofill zipcode):
const zipcode = getZipcodeByHierarchy('${selectedProvince || 'เชียงใหม่'}', '${selectedDistrict || 'เมืองเชียงใหม่'}', '${selectedSubDistrict || 'สุเทพ'}');
// Result: ${zipcode || '50200'}
`;

  return (
    <div id="cascading" className="glass-panel" style={{ marginBottom: '3rem' }}>
      <h2>2. Cascading Dropdowns</h2>
      <p>Hierarchical selection starting from Province down to Zipcode using <code>getDropdownList</code>.</p>
      
      <div className="grid-2">
        <div>
          <div className="input-group">
            <label className="input-label">Province (จังหวัด)</label>
            <select className="input-field" value={selectedProvince} onChange={handleProvinceChange} title="Select Province">
              <option value="">Select Province</option>
              {provinces.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          
          <div className="input-group">
            <label className="input-label">District (อำเภอ/เขต)</label>
            <select className="input-field" value={selectedDistrict} onChange={handleDistrictChange} disabled={!selectedProvince} title="Select District">
              <option value="">Select District</option>
              {districts.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          
          <div className="input-group">
            <label className="input-label">Sub-District (ตำบล/แขวง)</label>
            <select className="input-field" value={selectedSubDistrict} onChange={handleSubDistrictChange} disabled={!selectedDistrict} title="Select Sub-District">
              <option value="">Select Sub-District</option>
              {subDistricts.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          
          <div className="input-group">
            <label className="input-label">Zipcode (รหัสไปรษณีย์)</label>
            <input type="text" className="input-field" value={zipcode} readOnly placeholder="Autofilled" style={{ backgroundColor: 'var(--bg-color)' }} />
          </div>
        </div>
        
        <div>
          <h4 style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Implementation Example</h4>
          <CodeBlock code={codeSnippet} />
        </div>
      </div>
    </div>
  );
};
