import { createTheme } from '@mui/material/styles';

const getDesignTokens = (mode) => ({
    palette: {
        mode,
        primary: {
            main: '#3b82f6',
            light: '#60a5fa',
            dark: '#2563eb',
        },
        secondary: {
            main: '#8b5cf6',
        },
        ...(mode === 'light'
            ? {
                // Light mode palette
                background: {
                    default: '#ffffff',
                    paper: '#f9fafb',
                },
                text: {
                    primary: '#111827',
                    secondary: '#4b5563',
                },
                divider: 'rgba(0, 0, 0, 0.08)',
            }
            : {
                // Dark mode palette
                background: {
                    default: '#0a0a0b',
                    paper: '#111114',
                },
                text: {
                    primary: '#f3f4f6',
                    secondary: '#9ca3af',
                },
                divider: 'rgba(255, 255, 255, 0.08)',
            }),
    },
    typography: {
        fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
        h1: {
            fontFamily: '"Playfair Display", serif',
            fontWeight: 800,
            fontSize: '3.5rem',
            letterSpacing: '-0.02em',
        },
        h2: {
            fontFamily: '"Playfair Display", serif',
            fontWeight: 800,
            letterSpacing: '-0.01em',
        },
        h3: {
            fontFamily: '"Playfair Display", serif',
            fontWeight: 800,
            letterSpacing: '-0.01em',
        },
        h4: {
            fontFamily: '"Playfair Display", serif',
            fontWeight: 700,
            letterSpacing: '-0.01em',
        },
        h5: {
            fontFamily: '"Playfair Display", serif',
            fontWeight: 700,
        },
        h6: {
            fontFamily: '"Playfair Display", serif',
            fontWeight: 700,
        },
        button: {
            textTransform: 'none',
            fontWeight: 600,
        },
    },
    shape: {
        borderRadius: 0,
    },
    components: {
        MuiCssBaseline: {
            styleOverrides: {
                body: {
                    scrollBehavior: 'smooth',
                    transition: 'background-color 0.3s ease, color 0.3s ease',
                },
            },
        },
        MuiButton: {
            styleOverrides: {
                root: {
                    padding: '10px 24px',
                    boxShadow: 'none',
                    transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                    '&:hover': {
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                        transform: 'translateY(-1px)',
                    },
                    '&:active': {
                        transform: 'translateY(0) scale(0.98)',
                        transition: 'all 0.1s ease',
                    },
                },
            },
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    backdropFilter: 'blur(10px)',
                    border: mode === 'light' 
                        ? '1px solid rgba(0, 0, 0, 0.06)' 
                        : '1px solid rgba(255, 255, 255, 0.05)',
                    transition: 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.3s cubic-bezier(0.4, 0, 0.2, 1), border-color 0.3s ease',
                    '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: mode === 'light'
                            ? '0 12px 24px rgba(0,0,0,0.08)'
                            : '0 12px 24px rgba(0,0,0,0.25)',
                    },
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
        MuiAppBar: {
            styleOverrides: {
                root: {
                    backgroundColor: mode === 'light' ? 'rgba(255, 255, 255, 0.8)' : 'rgba(10, 10, 11, 0.8)',
                    color: mode === 'light' ? '#111827' : '#fff',
                    borderBottom: mode === 'light' ? '1px solid rgba(0, 0, 0, 0.06)' : '1px solid rgba(255, 255, 255, 0.05)',
                },
            },
        },
    },
});

export const createAppTheme = (mode) => createTheme(getDesignTokens(mode));

export default createAppTheme;