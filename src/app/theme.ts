import { alpha, createTheme } from '@mui/material/styles'

export function createAppTheme(mode: 'light' | 'dark') {
  const primary = '#6366f1'
  const secondary = '#22d3ee'

  return createTheme({
    palette: {
      mode,
      primary: { main: primary, contrastText: '#ffffff' },
      secondary: { main: secondary, contrastText: '#041018' },
      background: {
        default: mode === 'dark' ? '#030712' : '#f6f7fb',
        paper: mode === 'dark' ? '#0b1220' : '#ffffff',
      },
      divider: alpha(mode === 'dark' ? '#e2e8f0' : '#0f172a', mode === 'dark' ? 0.12 : 0.08),
    },
    shape: { borderRadius: 14 },
    typography: {
      fontFamily: `"DM Sans","Inter",system-ui,-apple-system,sans-serif`,
      h3: { fontWeight: 800, letterSpacing: -0.6 },
      h6: { fontWeight: 800, letterSpacing: -0.3 },
      button: { fontWeight: 700, letterSpacing: 0.2 },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundImage:
              mode === 'dark'
                ? 'radial-gradient(1200px 600px at 10% -10%, rgba(99,102,241,0.35), transparent), radial-gradient(900px 500px at 90% 0%, rgba(34,211,238,0.22), transparent)'
                : 'radial-gradient(1200px 600px at 10% -10%, rgba(99,102,241,0.18), transparent), radial-gradient(900px 500px at 90% 0%, rgba(34,211,238,0.16), transparent)',
          },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: {
            textTransform: 'none',
            borderRadius: 999,
            paddingInline: 18,
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
          },
        },
      },
    },
  })
}
