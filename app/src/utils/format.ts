export function tempoFa(iso: string) {
  const min = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} h`;
  return `${Math.floor(h / 24)} g`;
}

export function numero(n: number) {
  if (n >= 1000) return (n / 1000).toFixed(1).replace('.', ',').replace(',0', '') + 'k';
  return String(n);
}