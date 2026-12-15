import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ParkingAccess } from './ParkingAccess';
import { HowItWorks } from './HowItWorks';
import { MobileAccess } from './MobileAccess';
import { useAccessSimulation } from './useAccessSimulation';

type Page = 'akses' | 'cara-kerja' | 'mobile';
const fromHash = (): Page => {
  const h = window.location.hash.slice(1);
  return h === 'cara-kerja' || h === 'mobile' ? h : 'akses';
};

function App() {
  const [page, setPage] = useState<Page>(fromHash);
  const sim = useAccessSimulation();

  useEffect(() => {
    const on = () => setPage(fromHash());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  const go = (p: Page) => {
    setPage(p);
    try { window.location.hash = p; } catch { /* pratinjau tanpa hash */ }
    window.scrollTo(0, 0);
  };
  const profile = sim.result && sim.result.ok === true ? sim.result.profile : null;

  return (
    <div className="shell">
      <header className="top">
        <button className="brand" onClick={() => go('akses')}>
          <span className="mark" aria-hidden="true">P</span>
          <span><b>ParkLink</b><small>Prototype 1.0 · Smart Parking</small></span>
        </button>
        <nav aria-label="Navigasi utama">
          <button aria-current={page === 'akses' ? 'page' : undefined} onClick={() => go('akses')}>Parking Access</button>
          <button aria-current={page === 'cara-kerja' ? 'page' : undefined} onClick={() => go('cara-kerja')}>How It Works</button>
        </nav>
        <button className="btn ghost mob" aria-current={page === 'mobile' ? 'page' : undefined} onClick={() => go('mobile')}>Mobile Access</button>
      </header>

      <div className="status">
        <span><i className="dot ok" />Sistem simulasi aktif</span>
        <span><i className="dot ok" />Data lokal di perangkat ini</span>
        <span><i className="dot warn" />NFC fisik belum terhubung</span>
      </div>

      <main>
        {page === 'akses' && <ParkingAccess sim={sim} />}
        {page === 'cara-kerja' && <HowItWorks onTry={() => go('akses')} />}
        {page === 'mobile' && <MobileAccess profile={profile} log={sim.log} onTry={() => go('akses')} />}
      </main>

      <footer>ParkLink Prototype 1.0 · Seluruh data adalah contoh · Bukan sistem keamanan produksi</footer>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
