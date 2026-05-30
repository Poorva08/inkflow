import React from 'react';
import { Box, Container, Typography, Grid, Card, CardContent, CardMedia, Skeleton, Button, IconButton, Tooltip, Chip } from '@mui/material';
import { ArrowLeft } from 'lucide-react';
import Navbar from './Navbar';
import GlobalBackground from './GlobalBackground';

export const CollectionPageLayout = ({
    title,
    subtitle,
    backTo,
    backLabel,
    posts,
    loading,
    emptyMessage,
    emptyIcon: EmptyIcon,
    renderPostCard,
    showNewButton = true,
    onNewClick,
    showChip,
    chipLabel,
    chipIcon: ChipIcon,
}) => {
    return (
        <GlobalBackground>
            <Navbar />
            <Container maxWidth="lg" sx={{ py: { xs: 4, md: 8 } }}>
                <Box sx={{ mb: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                    <Box>
                        <Button
                            startIcon={<ArrowLeft size={18} />}
                            onClick={backTo}
                            sx={{ mb: 2, color: 'text.secondary', fontWeight: 600, textTransform: 'none', '&:hover': { color: 'text.primary' } }}
                        >
                            {backLabel}
                        </Button>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Typography
                                variant="h3"
                                sx={{
                                    fontWeight: 900,
                                    color: 'text.primary',
                                    letterSpacing: '-0.04em',
                                    fontSize: { xs: '2rem', md: '3rem' }
                                }}
                            >
                                {title}
                            </Typography>
                            {showChip && <Chip icon={ChipIcon} label={chipLabel} variant="outlined" sx={{ borderRadius: 0, fontWeight: 700, borderColor: 'rgba(239, 68, 68, 0.2)', color: 'text.secondary' }} />}
                        </Box>
                        {subtitle && <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>{subtitle}</Typography>}
                    </Box>
                    {showNewButton && (
                        <Button
                            variant="contained"
                            className="btn-glow"
                            onClick={onNewClick}
                            sx={{ borderRadius: 0, fontWeight: 700, px: 3, py: 1.2, textTransform: 'none' }}
                        >
                            New Post
                        </Button>
                    )}
                </Box>

                <Grid container spacing={4}>
                    {loading ? (
                        [1, 2, 3, 4].map((i) => (
                            <Grid size={{ xs: 12, md: 6 }} key={i}>
                                <Skeleton variant="rectangular" height={260} sx={{ borderRadius: 0, mb: 2, bgcolor: 'action.hover' }} />
                                <Skeleton width="40%" height={20} sx={{ mb: 1, bgcolor: 'action.hover' }} />
                                <Skeleton width="90%" height={30} sx={{ bgcolor: 'action.hover' }} />
                            </Grid>
                        ))
                    ) : posts.length > 0 ? (
                        posts.map((post) => renderPostCard(post))
                    ) : (
                        <Box sx={{ py: 12, textAlign: 'center', width: '100%' }}>
                            {EmptyIcon && <Box sx={{ mb: 3, opacity: 0.2 }}><EmptyIcon size={80} style={{ margin: '0 auto' }} /></Box>}
                            <Typography sx={{ color: 'text.disabled', fontSize: '1.2rem', fontWeight: 600 }}>{emptyMessage}</Typography>
                        </Box>
                    )}
                </Grid>
            </Container>
        </GlobalBackground>
    );
};

export default CollectionPageLayout;
