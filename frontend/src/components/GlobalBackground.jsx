import { Box, useTheme } from '@mui/material';
import bg from '../assets/bg.jpeg';
import bg1 from '../assets/bg1.jpeg';

const GlobalBackground = ({ children, hide = false }) => {
    const theme = useTheme();
    const isLight = theme.palette.mode === 'light';

    if (hide) return <>{children}</>;

    return (
        <Box
            sx={{
                minHeight: '100vh',
                width: '100%',
                position: 'relative',
                backgroundColor: theme.palette.background.default,
                backgroundImage: isLight ? `url(${bg1})` : `url(${bg})`, // Hide heavy bg image in light mode for cleaner look
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundAttachment: 'fixed',
                transition: 'background-color 0.3s ease',
            }}
        >
            {!isLight && <div className="grid-bg" />}

            <Box sx={{
                position: 'absolute',
                inset: 0,
                bgcolor: isLight ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.6)',
                zIndex: 0,
                transition: 'background-color 0.3s ease',
            }} />

            <Box sx={{
                position: 'relative',
                zIndex: 1,
                minHeight: '100vh',
                animation: 'pageSlideIn 0.5s cubic-bezier(0.4, 0, 0.2, 1) both',
            }}>
                {children}
            </Box>
        </Box>
    );
};

export default GlobalBackground;
