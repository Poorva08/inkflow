import React, { useState } from 'react';
import { Box, IconButton, Typography } from '@mui/material';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const PostCarousel = ({ images }) => {
    const [currentIndex, setCurrentIndex] = useState(0);

    if (!images || images.length === 0) return null;

    const handleNext = (e) => {
        e.stopPropagation();
        setCurrentIndex((prev) => (prev + 1) % images.length);
    };

    const handleBack = (e) => {
        e.stopPropagation();
        setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
    };

    const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001';

    return (
        <Box 
            sx={{ 
                position: 'relative', 
                width: '100%', 
                borderRadius: '16px', 
                overflow: 'hidden',
                bgcolor: 'rgba(0,0,0,0.2)',
                aspectRatio: { xs: '4/5', md: '16/9' },
                maxHeight: '520px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}
        >
            <AnimatePresence mode="wait">
                <motion.img
                    key={currentIndex}
                    src={`${baseUrl}${images[currentIndex]}`}
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                    style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        display: 'block'
                    }}
                    crossOrigin="anonymous"
                />
            </AnimatePresence>

            {/* Multiple images indicator */}
            {images.length > 1 && (
                <Box 
                    sx={{ 
                        position: 'absolute', 
                        top: 16, 
                        right: 16, 
                        bgcolor: 'rgba(0,0,0,0.6)', 
                        color: '#fff', 
                        px: 1.5, 
                        py: 0.5, 
                        borderRadius: '20px',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        backdropFilter: 'blur(4px)',
                        zIndex: 2
                    }}
                >
                    {currentIndex + 1} / {images.length}
                </Box>
            )}

            {/* Navigation Arrows */}
            {images.length > 1 && (
                <>
                    <IconButton
                        onClick={handleBack}
                        sx={{
                            position: 'absolute',
                            left: 12,
                            bgcolor: 'rgba(0,0,0,0.3)',
                            color: '#fff',
                            '&:hover': { bgcolor: 'rgba(0,0,0,0.5)' },
                            zIndex: 2
                        }}
                    >
                        <ChevronLeft size={24} />
                    </IconButton>

                    <IconButton
                        onClick={handleNext}
                        sx={{
                            position: 'absolute',
                            right: 12,
                            bgcolor: 'rgba(0,0,0,0.3)',
                            color: '#fff',
                            '&:hover': { bgcolor: 'rgba(0,0,0,0.5)' },
                            zIndex: 2
                        }}
                    >
                        <ChevronRight size={24} />
                    </IconButton>
                </>
            )}

            {/* Dots */}
            {images.length > 1 && (
                <Box
                    sx={{
                        position: 'absolute',
                        bottom: 16,
                        left: '50%',
                        transform: 'translateX(-50%)',
                        display: 'flex',
                        gap: 1,
                        zIndex: 2
                    }}
                >
                    {images.map((_, idx) => (
                        <Box
                            key={idx}
                            sx={{
                                width: 8,
                                height: 8,
                                borderRadius: '50%',
                                bgcolor: idx === currentIndex ? '#3b82f6' : 'rgba(255,255,255,0.4)',
                                transition: 'all 0.3s ease'
                            }}
                        />
                    ))}
                </Box>
            )}
        </Box>
    );
};

export default PostCarousel;
