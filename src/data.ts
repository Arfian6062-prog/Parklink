/** Data SIMULASI lokal. Bukan data mahasiswa asli. */
export type CardRecord = {
  token: string;
  cardId: string;
  active: boolean;
  owner: { npm: string; name: string };
};

export const CARDS: readonly CardRecord[] = [
  { token: 'PKL-DEMO-001', cardId: 'PL-CARD-7A31', active: true,  owner: { npm: '2310812345', name: 'Mahasiswa Demo' } },
  { token: 'PKL-DEMO-002', cardId: 'PL-CARD-4C08', active: false, owner: { npm: '2310800002', name: 'Mahasiswa Nonaktif Demo' } },
];

/** Pilihan kartu demo pada UI. Sengaja tidak memuat data pemilik. */
export const DEMO_CARDS = [
  { token: 'PKL-DEMO-001', label: 'Token valid', tone: 'ok' },
  { token: 'PKL-DEMO-002', label: 'Token tidak aktif', tone: 'warn' },
  { token: 'PKL-DEMO-999', label: 'Token tidak terdaftar', tone: 'bad' },
] as const;
