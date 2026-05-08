import React from 'react';
import { IconButton, Tooltip } from '@mui/material';
import { Sun, Moon } from 'lucide-react';
import { useAppTheme } from '../context/ThemeContext';

const ThemeToggle = () => {
    const { mode, toggleTheme } = useAppTheme();

    return (
        <Tooltip title={`Switch to ${mode === 'light' ? 'dark' : 'light'} mode`}>
            <IconButton
                onClick={toggleTheme}
                sx={{
                    color: 'text.primary',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    '&:hover': {
                        bgcolor: 'action.hover',
                        transform: 'rotate(15deg) scale(1.1)',
                    },
                    '&:active': {
                        transform: 'scale(0.9)',
                    }
                }}
            >
                {mode === 'light' ? (
                    <Moon size={20} strokeWidth={2.5} />
                ) : (
                    <Sun size={20} strokeWidth={2.5} />
                )}
            </IconButton>
        </Tooltip>
    );
};

export default ThemeToggle;
