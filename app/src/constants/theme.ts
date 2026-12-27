export const colors = {
  light: {
    bg: '#F8F1F4',
    surface: '#FFFFFF',
    text: '#0E0E0E',
    muted: '#8F8489',
    line: '#EEE2E8',
    chip: '#F1E6EB',
    accent: '#FF3D9A',
    accent2: '#B24DFF',
  },
  dark: {
    bg: '#0B0A0C',
    surface: '#18161A',
    text: '#F5EEF2',
    muted: '#8E8590',
    line: '#2A262D',
    chip: '#221F25',
    accent: '#FF3D9A',
    accent2: '#B24DFF',
  },
};

export type ThemeColors = typeof colors.light;

// Con i font custom in React Native ogni peso è una famiglia separata:
// usa fontFamily (non fontWeight) per scegliere il peso.
export const fonts = {
  serif: 'InstrumentSerif_400Regular',
  serifItalic: 'InstrumentSerif_400Regular_Italic',
  sans: 'Geist_400Regular',
  sansMedium: 'Geist_500Medium',
  sansSemi: 'Geist_600SemiBold',
  sansBold: 'Geist_700Bold',
};