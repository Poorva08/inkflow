import React, { useState, useEffect } from 'react';
import { Box, Grid, Card, Typography, Skeleton, useTheme, Avatar, Chip, Tooltip as MuiTooltip } from '@mui/material';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, AreaChart, Area } from 'recharts';
import { FileText, Heart, MessageSquare, Bookmark, Eye, TrendingUp, Clock, Award, Star, CheckCircle, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const GlassCard = ({ children, sx = {} }) => (
    <Card sx={{ 
        p: 3, 
        bgcolor: 'background.paper', 
        borderRadius: 0, 
        border: '1px solid',
        borderColor: 'divider',
        boxShadow: 'none',
        position: 'relative',
        overflow: 'hidden',
        height: '100%',
        ...sx 
    }}>
        {children}
    </Card>
);

const MetricCard = ({ title, value, icon: Icon, color, delay = 0, trend }) => {
    const theme = useTheme();
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay }}
            style={{ height: '100%' }}
        >
            <GlassCard>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Box sx={{ 
                        p: 1.5, 
                        bgcolor: `${color}15`, 
                        color: color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <Icon size={20} />
                    </Box>
                    {trend && (
                        <Chip 
                            label={`${trend}%`} 
                            size="small" 
                            sx={{ 
                                bgcolor: 'success.main', 
                                color: 'white', 
                                fontWeight: 900, 
                                height: 20, 
                                fontSize: '0.65rem' 
                            }} 
                        />
                    )}
                </Box>
                <Typography variant="h3" sx={{ fontWeight: 900, mb: 0.5, letterSpacing: '-0.02em' }}>
                    {value}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800, textTransform: 'uppercase', letterSpacing: 1.5 }}>
                    {title}
                </Typography>
                
                {/* Decorative background element */}
                <Box sx={{ 
                    position: 'absolute', 
                    bottom: -10, 
                    right: -10, 
                    opacity: 0.05, 
                    transform: 'rotate(-15deg)',
                    color: color
                }}>
                    <Icon size={80} strokeWidth={3} />
                </Box>
            </GlassCard>
        </motion.div>
    );
};

const UserAnalytics = () => {
    const theme = useTheme();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/analytics/user`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setData(res.data);
        } catch (error) {
            console.error('Failed to fetch user analytics');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return (
        <Grid container spacing={3}>
            {[1, 2, 3, 4].map(i => (
                <Grid size={{ xs: 12, sm: 6, md: 3 }} key={i}><Skeleton variant="rectangular" height={140} /></Grid>
            ))}
            <Grid size={{ xs: 12, md: 8 }}><Skeleton variant="rectangular" height={350} /></Grid>
            <Grid size={{ xs: 12, md: 4 }}><Skeleton variant="rectangular" height={350} /></Grid>
        </Grid>
    );

    if (!data) return (
        <Box sx={{ py: 10, textAlign: 'center' }}>
            <Typography variant="h6" color="text.secondary" gutterBottom>No Analytics Data Available</Typography>
            <Typography color="text.disabled">Start posting to see your engagement metrics here!</Typography>
        </Box>
    );

    const postStatusData = [
        { name: 'Approved', value: data.summary.postsByStatus.approved || 0, color: '#10b981' },
        { name: 'Pending', value: data.summary.postsByStatus.pending || 0, color: '#f59e0b' },
        { name: 'Rejected', value: data.summary.postsByStatus.rejected || 0, color: '#ef4444' },
    ];

    return (
        <Box sx={{ pb: 6 }}>
            <Grid container spacing={3} columns={10} sx={{ mb: 4 }}>
                <Grid size={{ xs: 10, sm: 5, md: 2 }}>
                    <MetricCard title="Total Influence" value={data.summary.totalViews} icon={Eye} color="#3b82f6" delay={0.1} />
                </Grid>
                <Grid size={{ xs: 10, sm: 5, md: 2 }}>
                    <MetricCard title="Total Likes" value={data.summary.totalLikes} icon={Heart} color="#ef4444" delay={0.2} />
                </Grid>
                <Grid size={{ xs: 10, sm: 5, md: 2 }}>
                    <MetricCard title="Total Posts" value={(data.summary.postsByStatus.approved || 0) + (data.summary.postsByStatus.pending || 0) + (data.summary.postsByStatus.rejected || 0)} icon={FileText} color="#8b5cf6" delay={0.3} />
                </Grid>
                <Grid size={{ xs: 10, sm: 5, md: 2 }}>
                    <MetricCard title="Approved" value={data.summary.postsByStatus.approved || 0} icon={CheckCircle} color="#10b981" delay={0.4} />
                </Grid>
                <Grid size={{ xs: 10, sm: 5, md: 2 }}>
                    <MetricCard title="Rejected" value={data.summary.postsByStatus.rejected || 0} icon={XCircle} color="#f59e0b" delay={0.5} />
                </Grid>
            </Grid>

            <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 8 }}>
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.5 }}>
                        <GlassCard sx={{ height: 400 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                                <Typography variant="h6" sx={{ fontWeight: 900 }}>Activity & Impact</Typography>
                                <Box sx={{ display: 'flex', gap: 1 }}>
                                    <Chip label="Last 30 Days" size="small" variant="outlined" sx={{ borderRadius: 0, fontWeight: 700 }} />
                                </Box>
                            </Box>
                            <Box sx={{ height: 300, width: '100%' }}>
                                <ResponsiveContainer>
                                    <AreaChart data={data.activityTrend}>
                                        <defs>
                                            <linearGradient id="colorPosts" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor={theme.palette.primary.main} stopOpacity={0.3}/>
                                                <stop offset="95%" stopColor={theme.palette.primary.main} stopOpacity={0}/>
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.palette.divider} />
                                        <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 600 }} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 600 }} />
                                        <Tooltip 
                                            contentStyle={{ 
                                                backgroundColor: theme.palette.background.paper, 
                                                border: `1px solid ${theme.palette.divider}`, 
                                                borderRadius: 0,
                                                fontWeight: 700
                                            }} 
                                        />
                                        <Area type="monotone" dataKey="posts" stroke={theme.palette.primary.main} strokeWidth={3} fillOpacity={1} fill="url(#colorPosts)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </Box>
                        </GlassCard>
                    </motion.div>
                </Grid>

                <Grid size={{ xs: 12, md: 4 }}>
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.6 }}>
                        <GlassCard sx={{ height: 400 }}>
                            <Typography variant="h6" sx={{ fontWeight: 900, mb: 4 }}>Topic Mastery</Typography>
                            <Box sx={{ height: 250, width: '100%' }}>
                                <ResponsiveContainer>
                                    <PieChart>
                                        <Pie
                                            data={data.categories.length > 0 ? data.categories : [{ name: 'N/A', value: 1 }]}
                                            innerRadius={60}
                                            outerRadius={80}
                                            paddingAngle={8}
                                            dataKey="value"
                                        >
                                            {(data.categories.length > 0 ? data.categories : [{ name: 'N/A', value: 1 }]).map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={[theme.palette.primary.main, theme.palette.secondary.main, '#10b981', '#f59e0b', '#ef4444'][index % 5]} />
                                            ))}
                                        </Pie>
                                        <Tooltip 
                                            contentStyle={{ 
                                                backgroundColor: theme.palette.background.paper, 
                                                border: `1px solid ${theme.palette.divider}`, 
                                                borderRadius: 0 
                                            }} 
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                            </Box>

                        </GlassCard>
                    </motion.div>
                </Grid>

                {data.topPost && (
                    <Grid size={{ xs: 12 }}>
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.7 }}>
                            <GlassCard sx={{ 
                                background: `linear-gradient(90deg, ${theme.palette.background.paper} 0%, ${theme.palette.action.hover} 100%)`,
                                display: 'flex',
                                alignItems: 'center',
                                gap: 4,
                                py: 4
                            }}>
                                <Box sx={{ 
                                    p: 2, 
                                    bgcolor: 'primary.main', 
                                    color: 'white', 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    justifyContent: 'center',
                                    borderRadius: 0
                                }}>
                                    <Award size={32} />
                                </Box>
                                <Box sx={{ flex: 1 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                        <Star size={16} fill={theme.palette.warning.main} color={theme.palette.warning.main} />
                                        <Typography variant="caption" sx={{ fontWeight: 900, color: 'primary.main', textTransform: 'uppercase', letterSpacing: 2 }}>
                                            Crowd Favorite
                                        </Typography>
                                    </Box>
                                    <Typography variant="h5" sx={{ fontWeight: 900, mb: 1 }}>{data.topPost.title}</Typography>
                                    <Box sx={{ display: 'flex', gap: 3, color: 'text.secondary' }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                            <Eye size={14} />
                                            <Typography variant="caption" sx={{ fontWeight: 700 }}>{data.topPost.views} Views</Typography>
                                        </Box>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                            <Heart size={14} />
                                            <Typography variant="caption" sx={{ fontWeight: 700 }}>{data.topPost.likes?.length || 0} Likes</Typography>
                                        </Box>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                            <MessageSquare size={14} />
                                            <Typography variant="caption" sx={{ fontWeight: 700 }}>{data.summary.commentsReceived} Comments</Typography>
                                        </Box>
                                    </Box>
                                </Box>
                                <Box sx={{ display: 'flex', gap: 1, pr: 2 }}>
                                    {data.topPost.category?.map((c, i) => (
                                        <Chip key={i} label={c} size="small" sx={{ fontWeight: 800, borderRadius: 0, bgcolor: 'background.paper' }} />
                                    ))}
                                </Box>
                            </GlassCard>
                        </motion.div>
                    </Grid>
                )}
            </Grid>
        </Box>
    );
};

export default UserAnalytics;
