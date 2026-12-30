import { useState } from 'react';
import { searchAllFields, searchByProvince, searchByDistrict, searchBySubDistrict, searchByZipcode } from '@krizad/thai-address-helper';
import type { SearchLevel } from '@krizad/thai-address-helper';
import { CodeBlock } from './CodeBlock';
import { Search } from 'lucide-react';

type SearchType = 'all' | 'province' | 'district' | 'subDistrict' | 'zipcode';

export const SearchDemo = () => {
  const [keyword, setKeyword] = useState('');
  const [searchType, setSearchType] = useState<SearchType>('all');
  const [searchLevel, setSearchLevel] = useState<SearchLevel>('all');
  const [results, setResults] = useState<any[]>([]);

  const handleSearch = (val: string, type: SearchType, lvl: SearchLevel) => {
    setKeyword(val);
    setSearchType(type);
    setSearchLevel(lvl);
    
    if (!val) {
      setResults([]);
      return;
    }

    let res: any[] = [];
    switch (type) {
      case 'all': res = searchAllFields(val, lvl as any); break;
      case 'province': res = searchByProvince(val, lvl as any); break;
      case 'district': res = searchByDistrict(val, lvl as any); break;
      case 'subDistrict': res = searchBySubDistrict(val, lvl as any); break;
      case 'zipcode': res = searchByZipcode(val, lvl as any); break;
    }
    setResults(res.slice(0, 10)); // Limit to 10 for demo
  };

  const codeSnippet = `import { ${
    searchType === 'all' ? 'searchAllFields' :
    searchType === 'province' ? 'searchByProvince' :
    searchType === 'district' ? 'searchByDistrict' :
    searchType === 'subDistrict' ? 'searchBySubDistrict' : 'searchByZipcode'
  } } from '@krizad/thai-address-helper';

const results = ${
    searchType === 'all' ? 'searchAllFields' :
    searchType === 'province' ? 'searchByProvince' :
    searchType === 'district' ? 'searchByDistrict' :
    searchType === 'subDistrict' ? 'searchBySubDistrict' : 'searchByZipcode'
  }('${keyword || 'บางรัก'}', '${searchLevel}');
console.log(results);`;

  return (
    <div id="search" className="glass-panel" style={{ marginBottom: '3rem' }}>
      <h2>1. Search Functions</h2>
      <p>Search across any field or target specific fields. Fast and unopinionated.</p>
      
      <div className="grid-2">
        <div>
          <div className="input-group">
            <label className="input-label">Search Keyword</label>
            <div style={{ position: 'relative' }}>
              <input 
                type="text" 
                className="input-field" 
                placeholder="e.g. บางรัก, เชียงใหม่, 10500" 
                value={keyword}
                onChange={(e) => handleSearch(e.target.value, searchType, searchLevel)}
                style={{ width: '100%', paddingLeft: '2.5rem' }}
              />
              <Search size={18} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            </div>
          </div>
          
          <div className="input-group">
            <label className="input-label">Search Target Field</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              {(['all', 'province', 'district', 'subDistrict', 'zipcode'] as SearchType[]).map(type => (
                <button 
                  key={type}
                  onClick={() => handleSearch(keyword, type, searchLevel)}
                  className={`btn ${searchType === type ? 'btn-primary' : ''}`}
                  style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem', backgroundColor: searchType !== type ? 'var(--card-bg)' : undefined, color: searchType !== type ? 'var(--text-main)' : undefined, border: searchType !== type ? '1px solid var(--glass-border)' : '1px solid transparent' }}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Return Level Constraint</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              {(['all', 'province', 'district', 'subDistrict'] as SearchLevel[]).map(lvl => (
                <button 
                  key={lvl}
                  onClick={() => handleSearch(keyword, searchType, lvl)}
                  className={`btn ${searchLevel === lvl ? 'btn-primary' : ''}`}
                  style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem', backgroundColor: searchLevel !== lvl ? 'var(--card-bg)' : undefined, color: searchLevel !== lvl ? 'var(--text-main)' : undefined, border: searchLevel !== lvl ? '1px solid var(--glass-border)' : '1px solid transparent' }}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>
          
          <div style={{ marginTop: '2rem' }}>
            <h4 style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Results ({results.length}{results.length === 10 ? '+' : ''})</h4>
            <div style={{ maxHeight: '300px', overflowY: 'auto', paddingRight: '0.5rem' }}>
              {results.length > 0 ? results.map((item, i) => (
                <div key={i} className="result-card">
                  <div className="result-row">
                    {item.zipcode && <span className="result-badge">{item.zipcode}</span>}
                    {item.subDistrict && <strong>{item.subDistrict}</strong>}
                    {item.district && <span>{item.district}</span>}
                    {item.province && <span>{item.province}</span>}
                  </div>
                  <div className="result-row" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {item.subDistrictEng && <span>{item.subDistrictEng}, </span>}
                    {item.districtEng && <span>{item.districtEng}, </span>}
                    {item.provinceEng && <span>{item.provinceEng}</span>}
                  </div>
                </div>
              )) : (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', background: 'var(--card-bg)', borderRadius: '8px', border: '1px dashed var(--glass-border)' }}>
                  {keyword ? 'No results found' : 'Type to search...'}
                </div>
              )}
            </div>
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
