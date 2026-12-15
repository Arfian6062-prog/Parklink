import React, { useState } from 'react';
import { YOUTUBE_URL } from './config';

const GUIDE = [
  ['Siapkan kartu', 'Gunakan kartu parkir yang sudah terdaftar dan berstatus aktif. Di prototype ini, pilih salah satu kartu demo.'],
  ['Tempelkan ke pembaca', 'Pada sistem fisik, dekatkan kartu beberapa sentimeter ke pembaca NFC. Di sini, tekan “Simulasikan Tap NFC”.'],
  ['Tunggu verifikasi', 'Sistem membaca token, mencocokkannya dengan data, lalu memeriksa status kartu.'],
  ['Masuk saat lampu hijau', 'Palang naik dan menutup otomatis. Jika lampu tetap merah, baca alasan penolakan di layar.'],
];

const FLOW = [
  { id: 'tap', title: 'Tap kartu NFC', info: 'Pengguna menempelkan kartu. Prototype mengganti langkah ini dengan tombol simulasi.' },
  { id: 'read', title: 'Baca token', info: 'Token unik dibaca dari kartu, contoh PKL-DEMO-001. Spasi dan huruf kecil dinormalkan.' },
  { id: 'find', title: 'Token terdaftar?', info: 'Token dicari pada data. Jika tidak ada, akses langsung ditolak.', decision: true },
  { id: 'active', title: 'Kartu aktif?', info: 'Kartu terdaftar tetapi nonaktif tetap ditolak dan data pemiliknya tidak ditampilkan.', decision: true },
  { id: 'open', title: 'Buka palang', info: 'ACCESS GRANTED: lampu hijau, palang naik, data mahasiswa muncul, lalu palang menutup otomatis.' },
];

function youtubeId(url: string): string | null {
  const m = url.match(/^https:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})(?:[&?#].*)?$/);
  return m && m[1] !== 'GANTI_ID_VI' ? m[1] : null;
}

export function HowItWorks({ onTry }: { onTry: () => void }) {
  const [sel, setSel] = useState('tap');
  const [copied, setCopied] = useState('');
  const ready = youtubeId(YOUTUBE_URL);
  const info = FLOW.find((f) => f.id === sel)!.info;

  const copy = () => {
    const fail = () => setCopied('Pilih teks URL lalu salin manual.');
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(YOUTUBE_URL).then(() => setCopied('URL disalin'), fail);
  };

  return (
    <div className="how">
      <header className="pagehead">
        <h1>Dari tap ke palang terbuka</h1>
        <p>Empat langkah untuk pengguna, dan alur keputusan yang dijalankan sistem di belakangnya.</p>
      </header>

      <ol className="guide">
        {GUIDE.map(([t, d], i) => (<li key={t}><span>{i + 1}</span><h3>{t}</h3><p>{d}</p></li>))}
      </ol>

      <section className="panel">
        <h3>Diagram alur sistem</h3>
        <p className="muted">Ketuk sebuah simpul untuk melihat penjelasannya.</p>
        <div className="flow">
          {FLOW.map((f, i) => (
            <div className="flowstep" key={f.id}>
              <button className={'node' + (f.decision ? ' decision' : '')} aria-pressed={sel === f.id} onClick={() => setSel(f.id)}>{f.title}</button>
              {f.decision && <div className="branch"><span>Tidak</span><em>Tolak · palang tetap tertutup</em></div>}
              {i < FLOW.length - 1 && <div className="link">{f.decision ? 'Ya' : ''}</div>}
            </div>))}
        </div>
        <p className="flowinfo" aria-live="polite">{info}</p>
      </section>

      <section className="panel video">
        <h3>Video tutorial</h3>
        <div className="screenbox">
          <div className="play" aria-hidden="true" />
          <p>{ready ? 'Video dibuka di YouTube pada tab baru.' : 'Video belum dipasang. Ganti URL placeholder di bawah.'}</p>
          {ready && <a className="btn primary" href={YOUTUBE_URL} target="_blank" rel="noreferrer">Tonton di YouTube</a>}
        </div>
        <div className="urlrow"><code>{YOUTUBE_URL}</code><button className="btn ghost" onClick={copy}>Salin URL</button></div>
        <p className="muted" aria-live="polite">{copied || 'Ubah nilai YOUTUBE_URL di src/config.ts.'}</p>
      </section>

      <button className="btn primary cta" onClick={onTry}>Coba simulasi akses</button>
    </div>
  );
}
