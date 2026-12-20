import { join } from 'node:path';

const ASSETS_DIRECTORY = join(__dirname, '..', 'assets');

function asset(fileName: string): string {
  return join(ASSETS_DIRECTORY, fileName);
}

export const FONTS = {
  regular: { name: 'Poppins-Regular', path: asset('Poppins-Regular.ttf') },
  medium: { name: 'Poppins-Medium', path: asset('Poppins-Medium.ttf') },
  semibold: { name: 'Poppins-SemiBold', path: asset('Poppins-SemiBold.ttf') },
  bold: { name: 'Poppins-Bold', path: asset('Poppins-Bold.ttf') },
} as const;

export const LOGOS = {
  jocevs: asset('logo-jocevs.png'),
  cityHall: asset('logo-prefeitura.png'),
  secretariat: asset('logo-secretaria.png'),
} as const;

export const COLORS = {
  brand: '#073b86',
  accent: '#1263eb',
  ink: '#1b2130',
  muted: '#667085',
  line: '#d9dee7',
  zebra: '#f4f7fc',
  white: '#ffffff',
} as const;

export const PAGE = {
  margin: 36,
  contentTop: 100,
  footerSpace: 50,
  headerRuleY: 86,
} as const;

export const TABLE = {
  headerHeight: 19,
  rowHeight: 18,
  padding: 6,
  headerFontSize: 7.5,
  bodyFontSize: 8.5,
} as const;

export const ISSUER =
  'Prefeitura Municipal de Viçosa/RN · Secretaria de Cultura, Turismo, Esporte e Lazer';
