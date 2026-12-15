import React, { useRef, useState } from 'react';
import { Gate3D } from './Gate3D';
import { DEMO_CARDS } from './data';
import { formatDate, formatTime, Profile } from './auth';
import { Simulation, VERIFY_STEPS } from './useAccessSimulation';

export function ParkingAccess({ sim }: { sim: Simulation }) {
  const [token, setToken] = useState<string>(DEMO_CARDS[0].token);
  const stageRef = useRef<HTMLElement>(null);
  const { phase, step, result, gate, countdown, busy, log } = sim;

  const run = () => {
    const el = stageRef.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    sim.tap(token);
  };

  return (
    <div className="access">
      <section className="panel gatepanel" ref={stageRef} aria-label="Simulasi palang parkir">
        <Gate3D gate={gate} phase={phase} />
        <div className={'verdict ' + phase} aria-live="polite">
          {phase === 'idle' && (<div><h2>Menunggu kartu</h2><p>Pilih kartu demo, lalu tekan tombol tap NFC.</p></div>)}
          {phase === 'scanning' && (<div><h2>Memindai kartu…</h2><p>{gate === 'closing' ? 'Menutup palang sesi sebelumnya.' : 'Tahan kartu dekat pembaca.'}</p><div className="bar"><i /></div></div>)}
          {phase === 'verifying' && (
            <div><h2>Memverifikasi identitas</h2>
              <ul className="steps">{VERIFY_STEPS.map((s, i) => (
                <li key={s} className={i < step ? 'done' : i === step ? 'now' : ''}>{s}</li>))}</ul>
            </div>)}
          {phase === 'granted' && (
            <>
              <div><h2>ACCESS GRANTED</h2>
                <p>{gate === 'open' ? `Palang menutup otomatis dalam ${countdown} detik.` : gate === 'opening' ? 'Palang sedang naik.' : gate === 'closing' ? 'Palang sedang menutup.' : 'Palang sudah tertutup kembali.'}</p></div>
              {gate === 'open' && <button className="btn ghost" onClick={sim.closeGate}>Tutup palang</button>}
            </>)}
          {phase === 'denied' && result && result.ok === false && (
            <div><h2>ACCESS DENIED</h2><p><b>{result.reason}.</b> {result.hint}</p></div>)}
        </div>
      </section>

      <section className="panel reader" aria-label="Simulasi tap NFC">
        <h3>Simulator tap NFC</h3>
        <div className={'tapzone ' + phase} aria-hidden="true">
          <div className="rings"><i /><i /><i /></div>
          <div className="card3d"><span className="chip" /><b>ParkLink</b><code>{token.trim().toUpperCase() || '—'}</code></div>
        </div>
        <fieldset disabled={busy}>
          <legend>Kartu demo</legend>
          <div className="choices">
            {DEMO_CARDS.map((c) => (
              <button type="button" key={c.token} className={'choice ' + c.tone} aria-pressed={token.trim().toUpperCase() === c.token} onClick={() => setToken(c.token)}>
                <span>{c.label}</span><code>{c.token}</code>
              </button>))}
          </div>
        </fieldset>
        <form onSubmit={(e) => { e.preventDefault(); if (!busy) run(); }}>
          <label htmlFor="token">Token pengujian</label>
          <input id="token" value={token} maxLength={24} disabled={busy} autoComplete="off" spellCheck={false}
            onChange={(e) => setToken(e.target.value)} placeholder="PKL-DEMO-001" />
          <button type="submit" className="btn primary" disabled={busy}>{busy ? 'Memproses…' : 'Simulasikan Tap NFC'}</button>
          <button type="button" className="btn text" onClick={sim.reset} disabled={phase === 'idle' && gate === 'closed'}>Reset simulasi</button>
        </form>
      </section>

      <UserInfo profile={result && result.ok === true ? result.profile : null} denied={phase === 'denied'} />

      <section className="panel history" aria-label="Riwayat sesi">
        <h3>Riwayat sesi</h3>
        {log.length === 0 ? <p className="muted">Belum ada percobaan akses. Riwayat hilang saat halaman dimuat ulang.</p> : (
          <ul>{log.map((e) => (
            <li key={e.id} className={e.ok ? 'ok' : 'bad'}><time>{formatTime(e.time)}</time><code>{e.token}</code><span>{e.note}</span></li>))}</ul>)}
      </section>
    </div>
  );
}

function UserInfo({ profile, denied }: { profile: Profile | null; denied: boolean }) {
  return (
    <section className="panel user" aria-label="Informasi pengguna">
      <h3>Informasi pengguna</h3>
      {!profile ? (
        <div className={'locked' + (denied ? ' denied' : '')}>
          <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>
          <p>{denied ? 'Akses ditolak. Data pengguna tidak ditampilkan.' : 'Data terkunci sampai autentikasi berhasil.'}</p>
        </div>
      ) : (
        <div className="profile">
          <div className="who">
            <div className="avatar" aria-hidden="true">MD</div>
            <div><span className="k">Nama mahasiswa</span><strong>{profile.name}</strong></div>
            <span className="badge">{profile.status}</span>
          </div>
          <dl>
            <div><dt>NPM</dt><dd><code>{profile.npm}</code></dd></div>
            <div><dt>Status akses</dt><dd className="okt">Diizinkan</dd></div>
            <div><dt>Waktu akses</dt><dd><code>{formatTime(profile.accessTime)}</code><small>{formatDate(profile.accessTime)}</small></dd></div>
            <div><dt>ID kartu</dt><dd><code>{profile.cardId}</code></dd></div>
          </dl>
        </div>
      )}
    </section>
  );
}
