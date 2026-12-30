import { Hero } from './components/Hero';
import { SearchDemo } from './components/SearchDemo';
import { CascadingDropdownDemo } from './components/CascadingDropdownDemo';
import { ReverseLookupDemo } from './components/ReverseLookupDemo';

function App() {
  return (
    <>
      <div className="bg-decoration">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
      </div>
      
      <div className="container">
        <Hero />
        <SearchDemo />
        <CascadingDropdownDemo />
        <ReverseLookupDemo />
        
        <footer style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          <div>
            Built with Vite, React, and Vanilla CSS. Data powered by <a href="https://github.com/KriZad/thai-address-helper-package" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}>@krizad/thai-address-helper</a>.
          </div>
          <div style={{ marginTop: '0.5rem' }}>
            <a href="https://github.com/KriZad/thai-address-helper-demo" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-muted)', textDecoration: 'underline' }}>View Demo Source Code</a>
          </div>
        </footer>
      </div>
    </>
  );
}

export default App;
