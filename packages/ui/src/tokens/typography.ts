export const typography = {
  h1: { fontFamily: 'SpaceGrotesk-Bold', fontSize: 32, fontWeight: '700' as const, lineHeight: 40 },
  h2: { fontFamily: 'SpaceGrotesk-SemiBold', fontSize: 24, fontWeight: '600' as const, lineHeight: 32 },
  h3: { fontFamily: 'SpaceGrotesk-SemiBold', fontSize: 20, fontWeight: '600' as const, lineHeight: 28 },
  h4: { fontFamily: 'Inter-SemiBold', fontSize: 16, fontWeight: '600' as const, lineHeight: 24 },
  body: { fontFamily: 'Inter', fontSize: 14, fontWeight: '400' as const, lineHeight: 22 },
  bodySm: { fontFamily: 'Inter', fontSize: 12, fontWeight: '400' as const, lineHeight: 18 },
  caption: { fontFamily: 'Inter-Medium', fontSize: 11, fontWeight: '500' as const, lineHeight: 16 },
  button: { fontFamily: 'Inter-SemiBold', fontSize: 14, fontWeight: '600' as const, lineHeight: 20 },
  cardWord: { fontFamily: 'SpaceGrotesk-Bold', fontSize: 13, fontWeight: '700' as const, lineHeight: 16 },
} as const;

export type Typography = typeof typography;
