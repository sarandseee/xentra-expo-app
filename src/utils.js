import { useEffect, useState } from 'react';
export function dayKey(value) {
  const date = new Date(value);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
export function time(value) {
  return value === undefined
    ? '—'
    : new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
export function dateLabel(value) {
  return new Date(value).toLocaleDateString([], {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
export function duration(ms) {
  const seconds = Math.floor(Math.max(0, ms) / 1000);
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map((value) => String(value).padStart(2, '0'))
    .join(':');
}
export function totalDuration(punches, now) {
  return punches.reduce(
    (sum, punch) => sum + Math.max(0, (punch.clockOut ?? now) - punch.clockIn),
    0,
  );
}
export function useNow() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return now;
}
