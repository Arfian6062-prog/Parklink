import { useCallback, useEffect, useRef, useState } from 'react';
import { authenticate, normalizeToken, AuthResult } from './auth';
import { AUTO_CLOSE_SECONDS } from './config';

export type Phase = 'idle' | 'scanning' | 'verifying' | 'granted' | 'denied';
export type GateState = 'closed' | 'opening' | 'open' | 'closing';
export type LogEntry = { id: number; time: Date; token: string; ok: boolean; note: string };

export const VERIFY_STEPS = ['Membaca token kartu', 'Mencocokkan data simulasi', 'Memeriksa status kartu'];
export const OPEN_MS = 2400;
export const CLOSE_MS = 2000;
const SCAN_MS = 1500;
const STEP_MS = 550;

export function useAccessSimulation() {
  const [phase, setPhase] = useState<Phase>('idle');
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<AuthResult | null>(null);
  const [gate, setGate] = useState<GateState>('closed');
  const [countdown, setCountdown] = useState(0);
  const [log, setLog] = useState<LogEntry[]>([]);
  const timers = useRef<number[]>([]);
  const gateRef = useRef<GateState>('closed');

  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  const moveGate = (g: GateState) => { gateRef.current = g; setGate(g); };
  useEffect(() => clearTimers, []);

  const closeGate = useCallback(() => {
    if (gateRef.current === 'closed' || gateRef.current === 'closing') return;
    clearTimers();
    setCountdown(0);
    moveGate('closing');
    later(() => moveGate('closed'), CLOSE_MS);
  }, []);

  const tap = useCallback((raw: string) => {
    clearTimers();
    setResult(null);
    setStep(0);
    setCountdown(0);

    const begin = () => {
      setPhase('scanning');
      later(() => setPhase('verifying'), SCAN_MS);
      VERIFY_STEPS.forEach((_, i) => later(() => setStep(i + 1), SCAN_MS + STEP_MS * (i + 1)));
      later(() => {
        const res = authenticate(raw);
        setResult(res);
        setPhase(res.ok ? 'granted' : 'denied');
        setLog((l) => [{ id: Date.now(), time: new Date(), token: normalizeToken(raw) || '(kosong)', ok: res.ok,
          note: res.ok === true ? 'Akses diberikan' : res.reason }, ...l].slice(0, 5));
        if (res.ok) {
          moveGate('opening');
          later(() => { moveGate('open'); setCountdown(AUTO_CLOSE_SECONDS); }, OPEN_MS);
        }
      }, SCAN_MS + STEP_MS * VERIFY_STEPS.length + 250);
    };

    if (gateRef.current !== 'closed') {
      // Tutup dulu palang dari sesi sebelumnya sebelum memverifikasi kartu baru.
      setPhase('scanning');
      moveGate('closing');
      later(() => { moveGate('closed'); begin(); }, CLOSE_MS);
    } else begin();
  }, []);

  useEffect(() => {
    if (countdown <= 0 || gate !== 'open') return;
    const t = window.setTimeout(() => (countdown === 1 ? closeGate() : setCountdown(countdown - 1)), 1000);
    return () => clearTimeout(t);
  }, [countdown, gate, closeGate]);

  const reset = useCallback(() => {
    clearTimers();
    setPhase('idle'); setResult(null); setStep(0); setCountdown(0);
    if (gateRef.current !== 'closed') {
      moveGate('closing');
      later(() => moveGate('closed'), CLOSE_MS);
    }
  }, []);

  const busy = phase === 'scanning' || phase === 'verifying';
  return { phase, step, result, gate, countdown, log, busy, tap, reset, closeGate };
}

export type Simulation = ReturnType<typeof useAccessSimulation>;
