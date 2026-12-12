export const tokens = {
  colors: {
    primary: '#007862',
    primaryHover: '#006653',
    primaryDeep: '#004F43',
    primaryLight: '#E5F3EF',
    primarySubtle: '#F0F8F5',
    primaryOnDark: '#43B69B',

    charcoal: '#2C313B',
    charcoalDeep: '#1C222B',

    white: '#FFFFFF',
    softWhite: '#F5F7F7',

    slate: '#5E6873',
    muted: '#87919A',
    mutedOnDark: '#C3CBCB',
    border: '#E5E9E8',
    borderStrong: '#CBD3D1',
    borderDark: '#363D49',

    semantic: {
      success: '#007862',
      successBg: '#E5F3EF',
      warning: '#9A6700',
      warningBg: '#FEF6E4',
      danger: '#B42318',
      dangerBg: '#FEF3F2',
    },
  },

  spacing: {
    1: '0.25rem', // 4px
    2: '0.5rem',  // 8px
    3: '0.75rem', // 12px
    4: '1rem',    // 16px
    5: '1.25rem', // 20px
    6: '1.5rem',  // 24px
    7: '1.75rem', // 28px
    8: '2rem',    // 32px
    9: '2.25rem', // 36px
    10: '2.5rem', // 40px
    12: '3rem',   // 48px
    16: '4rem',   // 64px
    20: '5rem',   // 80px
    24: '6rem',   // 96px
  },

  layout: {
    containerMax: '1248px',
    contentMax: '1080px',
    proseMax: '720px',
  },

  radii: {
    none: '0px',
    xs: '4px',
    sm: '5px',
    md: '6px',
    lg: '8px',
    pill: '9999px',
  },

  breakpoints: {
    xs: 375,
    sm: 640,
    md: 768,
    lg: 1024,
    xl: 1280,
    '2xl': 1440,
  },

  motion: {
    duration: {
      fast: 0.15,
      standard: 0.24,
      slow: 0.42,
      entrance: 0.52,
    },
    ease: {
      standard: [0.22, 1, 0.36, 1] as const,
      inOut: [0.4, 0, 0.2, 1] as const,
      out: [0, 0, 0.2, 1] as const,
    },
  },
} as const;
