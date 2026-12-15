/** Logika autentikasi murni, terpisah dari UI. Data pemilik hanya keluar bila lolos. */
import { CARDS } from './data';

export type Profile = {
  npm: string; name: string; status: 'Aktif';
  cardId: string; accessTime: Date;
};

export type AuthResult =
  | { ok: true; token: string; profile: Profile }
  | { ok: false; token: string; code: 'EMPTY' | 'UNKNOWN' | 'INACTIVE'; reason: string; hint: string };

export const normalizeToken = (raw: string): string => raw.trim().toUpperCase();

export function authenticate(raw: string, now: Date = new Date()): AuthResult {
  const token = normalizeToken(raw);
  if (!token) return { ok: false, token, code: 'EMPTY', reason: 'Token kosong', hint: 'Pilih kartu demo atau ketik token.' };
  const card = CARDS.find((c) => c.token === token);
  if (!card) return { ok: false, token, code: 'UNKNOWN', reason: 'Token tidak terdaftar', hint: 'Kartu ini tidak ada di data simulasi.' };
  if (!card.active) return { ok: false, token, code: 'INACTIVE', reason: 'Kartu tidak aktif', hint: 'Hubungi petugas parkir untuk mengaktifkan kembali.' };
  return { ok: true, token, profile: { ...card.owner, status: 'Aktif', cardId: card.cardId, accessTime: now } };
}

export const formatTime = (d: Date): string =>
  d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
export const formatDate = (d: Date): string =>
  d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
