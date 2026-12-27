import { useColorScheme } from 'react-native';
import { colors } from '@/constants/theme';
import { useStore } from '@/store/useStore';

/** 'light' o 'dark' in base alla scelta dell'utente (o al telefono se "sistema") */
export function useSchema(): 'light' | 'dark' {
  const sistema = useColorScheme();
  const tema = useStore(s => s.tema);
  if (tema === 'chiaro') return 'light';
  if (tema === 'scuro') return 'dark';
  return sistema === 'dark' ? 'dark' : 'light';
}

export function useTheme() {
  return colors[useSchema()];
}