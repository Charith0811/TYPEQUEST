export const spacing = {
  radii: {
    none: '0px',
    sm: '0.375rem',  // 6px
    md: '0.5rem',    // 8px
    lg: '0.75rem',   // 12px
    xl: '1rem',      // 16px
    '2xl': '1.25rem',// 20px
    '3xl': '1.5rem', // 24px
    full: '9999px',
  },
  shadows: {
    card: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -2px rgba(0, 0, 0, 0.05)',
    cardHover: '0 10px 15px -3px rgba(79, 70, 229, 0.08), 0 4px 6px -4px rgba(79, 70, 229, 0.08)',
    glow: '0 0 20px -3px rgba(99, 102, 241, 0.35)',
    glowSuccess: '0 0 20px -3px rgba(16, 185, 129, 0.35)',
  }
} as const;
