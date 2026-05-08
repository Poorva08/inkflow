import React, { useState, useEffect } from 'react';
import { Box, Grid, Card, Typography, Skeleton, useTheme, Avatar, Chip } from '@mui/material';
import { AreaChart, Area, PieChart, Pie, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
import { Users, FileText, AlertTriangle, MessageSquare, ShieldAlert, Activity, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import axios from 'axios';

const GlassCard = ({ children, sx = {} }) => (
    <Card sx={{
        p: 3,
        bgcolor: 'background.paper',
        borderRadius: 3,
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

const MetricCard = ({ title, value, icon: Icon, color, delay = 0 }) => {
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
                        justifyContent: 'center',
                        borderRadius: 2
                    }}>
                        <Icon size={20} />
                    </Box>
                </Box>
                <Typography variant="h3" sx={{ fontWeight: 900, mb: 0.5, letterSpacing: '-0.02em', color: 'text.primary' }}>
                    {value.toLocaleString()}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800, textTransform: 'uppercase', letterSpacing: 1.5 }}>
                    {title}
                </Typography>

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

const AdminAnalytics = () => {
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAdminAnalytics();
    }, []);

    const fetchAdminAnalytics = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/analytics/admin`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setData(res.data);
        } catch (error) {
            console.error('Failed to fetch admin analytics');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <Box sx={{ py: 3 }}>
                <Grid container spacing={3} columns={10} sx={{ mb: 4 }}>
                    {[1, 2, 3, 4, 5].map(i => (
                        <Grid size={{ xs: 10, sm: 5, md: 2 }} key={i}>
                            <Skeleton variant="rectangular" height={160} sx={{ borderRadius: 3 }} />
                        </Grid>
                    ))}
                </Grid>
                <Grid container spacing={3}>
                    <Grid size={{ xs: 12, md: 8 }}>
                        <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 3 }} />
                    </Grid>
                    <Grid size={{ xs: 12, md: 4 }}>
                        <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 3 }} />
                    </Grid>
                </Grid>
            </Box>
        );
    }

    if (!data) return null;

    const reportData = Object.entries(data.moderation.reportTypes || {}).map(([name, value], index) => ({
        name: name.toUpperCase(),
        value,
        color: ['#EF4444', '#F59E0B', '#3B82F6', '#8B5CF6', '#10B981'][index % 5]
    }));

    return (
        <Box sx={{ width: '100%', py: 2 }}>
            <Box sx={{ mb: 4 }}>
                <Typography variant="h5" sx={{ fontWeight: 800, mb: 1, letterSpacing: '-0.02em' }}>Platform Analytics</Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    Comprehensive metrics and health overview of the InkFlow ecosystem.
                </Typography>
            </Box>

            {/* Top Metrics Row */}
            <Grid container spacing={3} columns={10} sx={{ mb: 4 }}>
                <Grid size={{ xs: 10, sm: 5, md: 2 }}>
                    <MetricCard title="Total Users" value={data.platform.totalUsers} icon={Users} color="#3B82F6" delay={0.1} />
                </Grid>
                <Grid size={{ xs: 10, sm: 5, md: 2 }}>
                    <MetricCard title="Total Posts" value={data.platform.totalPosts} icon={FileText} color="#10B981" delay={0.2} />
                </Grid>
                <Grid size={{ xs: 10, sm: 5, md: 2 }}>
                    <MetricCard title="Total Comments" value={data.platform.totalComments} icon={MessageSquare} color="#8B5CF6" delay={0.3} />
                </Grid>
                <Grid size={{ xs: 10, sm: 5, md: 2 }}>
                    <MetricCard title="Pending Reports" value={data.platform.reportsByStatus?.pending || 0} icon={ShieldAlert} color="#F59E0B" delay={0.4} />
                </Grid>
                <Grid size={{ xs: 10, sm: 5, md: 2 }}>
                    <MetricCard title="Flagged Content" value={data.moderation.flaggedPosts} icon={AlertTriangle} color="#EF4444" delay={0.5} />
                </Grid>
            </Grid>

            {/* Charts Row */}
            <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 8 }}>
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.6 }}>
                        <GlassCard sx={{ height: 450, display: 'flex', flexDirection: 'column' }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                                <Box>
                                    <Typography variant="h6" sx={{ fontWeight: 900, display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <Activity size={20} color="#3B82F6" /> Platform Growth
                                    </Typography>
                                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>New users and posts over the last 30 days</Typography>
                                </Box>
                                <Chip label="Last 30 Days" size="small" variant="outlined" sx={{ borderRadius: 0, fontWeight: 700 }} />
                            </Box>

                            <Box sx={{ flexGrow: 1, width: '100%' }}>
                                <ResponsiveContainer>
                                    <AreaChart data={data.trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                        <defs>
                                            <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                                            </linearGradient>
                                            <linearGradient id="colorPosts" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.palette.divider} />
                                        <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 600, fill: theme.palette.text.secondary }} dy={10} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 600, fill: theme.palette.text.secondary }} />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: theme.palette.background.paper,
                                                border: `1px solid ${theme.palette.divider}`,
                                                borderRadius: 8,
                                                fontWeight: 700,
                                                boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
                                            }}
                                        />
                                        <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px', fontWeight: 600 }} />
                                        <Area type="monotone" name="New Users" dataKey="newUsers" stroke="#3B82F6" strokeWidth={3} fillOpacity={1} fill="url(#colorUsers)" />
                                        <Area type="monotone" name="New Posts" dataKey="newPosts" stroke="#10B981" strokeWidth={3} fillOpacity={1} fill="url(#colorPosts)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </Box>
                        </GlassCard>
                    </motion.div>
                </Grid>

                <Grid size={{ xs: 12, md: 4 }}>
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.7 }}>
                        <GlassCard sx={{ height: 450, display: 'flex', flexDirection: 'column' }}>
                            <Box sx={{ mb: 2 }}>
                                <Typography variant="h6" sx={{ fontWeight: 900 }}>Reports Breakdown</Typography>
                                <Typography variant="body2" sx={{ color: 'text.secondary' }}>Distribution of user reports by target type</Typography>
                            </Box>

                            <Box sx={{ height: 250, width: '100%', flexShrink: 0 }}>
                                {reportData.length > 0 ? (
                                    <ResponsiveContainer>
                                        <PieChart>
                                            <Pie
                                                data={reportData}
                                                innerRadius={60}
                                                outerRadius={90}
                                                paddingAngle={5}
                                                dataKey="value"
                                                stroke="none"
                                            >
                                                {reportData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                                ))}
                                            </Pie>
                                            <Tooltip
                                                contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', backgroundColor: theme.palette.background.paper }}
                                                itemStyle={{ fontWeight: 600 }}
                                            />
                                        </PieChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <Box sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <Typography sx={{ color: 'text.disabled', fontStyle: 'italic', fontWeight: 600 }}>No reports recorded yet.</Typography>
                                    </Box>
                                )}
                            </Box>

                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mt: 'auto' }}>
                                {reportData.map((item, index) => (
                                    <Box key={index} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 1, borderRadius: 1, bgcolor: 'action.hover' }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                            <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: item.color }} />
                                            <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary' }}>{item.name}</Typography>
                                        </Box>
                                        <Typography variant="body2" sx={{ fontWeight: 900 }}>{item.value}</Typography>
                                    </Box>
                                ))}
                            </Box>
                        </GlassCard>
                    </motion.div>
                </Grid>
            </Grid>
        </Box>
    );
};

export default AdminAnalytics;
