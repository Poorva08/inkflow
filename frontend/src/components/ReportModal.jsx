import React, { useState } from 'react';
import { Modal, Box, Typography, TextField, Button, Radio, RadioGroup, FormControlLabel, FormControl, FormLabel, IconButton } from '@mui/material';
import { X, AlertTriangle } from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const reportReasons = [
    'Spam or misleading',
    'Hate speech or symbols',
    'Violence or harmful behavior',
    'Harassment or bullying',
    'Inappropriate content',
    'Other'
];

const ReportModal = ({ open, onClose, targetType, targetId }) => {
    const [reason, setReason] = useState('');
    const [description, setDescription] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async () => {
        if (!reason) return toast.error('Please select a reason');
        setSubmitting(true);
        try {
            const token = localStorage.getItem('token');
            await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/reports`, {
                targetType,
                targetId,
                reason,
                description
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Report submitted successfully');
            onClose();
            setReason('');
            setDescription('');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to submit report');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Modal open={open} onClose={onClose} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2 }}>
            <Box sx={{
                width: '100%',
                maxWidth: 500,
                bgcolor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
                boxShadow: 24,
                p: 4,
                position: 'relative',
                borderRadius: 0
            }}>
                <IconButton onClick={onClose} sx={{ position: 'absolute', top: 12, right: 12, color: 'text.secondary' }}>
                    <X size={20} />
                </IconButton>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                    <AlertTriangle color="#ef4444" size={24} />
                    <Typography variant="h5" sx={{ fontWeight: 900, letterSpacing: '-0.02em' }}>Report Content</Typography>
                </Box>

                <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
                    Help us understand what's wrong with this {targetType}.
                </Typography>

                <FormControl component="fieldset" sx={{ width: '100%', mb: 3 }}>
                    <FormLabel component="legend" sx={{ mb: 1, fontWeight: 700, color: 'text.primary', fontSize: '0.875rem' }}>Select a reason</FormLabel>
                    <RadioGroup value={reason} onChange={(e) => setReason(e.target.value)}>
                        {reportReasons.map((r) => (
                            <FormControlLabel
                                key={r}
                                value={r}
                                control={<Radio size="small" />}
                                label={<Typography variant="body2">{r}</Typography>}
                                sx={{ mb: 0.5 }}
                            />
                        ))}
                    </RadioGroup>
                </FormControl>

                <TextField
                    fullWidth
                    multiline
                    rows={3}
                    label="Additional details (optional)"
                    placeholder="Provide more context..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="dark-input"
                    sx={{ mb: 4 }}
                />

                <Box sx={{ display: 'flex', gap: 2 }}>
                    <Button
                        fullWidth
                        variant="outlined"
                        onClick={onClose}
                        sx={{ borderRadius: 0, fontWeight: 700, textTransform: 'none', color: 'text.secondary', borderColor: 'divider' }}
                    >
                        Cancel
                    </Button>
                    <Button
                        fullWidth
                        variant="contained"
                        color="error"
                        onClick={handleSubmit}
                        disabled={submitting}
                        sx={{ borderRadius: 0, fontWeight: 700, textTransform: 'none' }}
                    >
                        {submitting ? 'Submitting...' : 'Submit Report'}
                    </Button>
                </Box>
            </Box>
        </Modal>
    );
};

export default ReportModal;
