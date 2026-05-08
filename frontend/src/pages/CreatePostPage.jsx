import React, { useState, useEffect, useRef } from 'react';
import { Box, Container, Typography, TextField, Button, Grid, IconButton, Chip } from '@mui/material';
import { Upload, Send, FileText, ArrowLeft, Trash2 } from 'lucide-react';
import axios from 'axios';
import { toast, Toaster } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import GlobalBackground from '../components/GlobalBackground';
import Navbar from '../components/Navbar';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';

const categories = ['Fitness', 'Tech', 'Movies', 'Food', 'Travel', 'Culture', 'Health', 'Business', 'Lifestyle', 'Entertainment'];

const modules = {
    toolbar: [
        ['bold', 'italic', 'underline'],
        [{ list: 'ordered' }, { list: 'bullet' }],
        ['clean']
    ],
};

const CreatePostPage = () => {
    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    const [submitting, setSubmitting] = useState(false);
    const [imagePreviews, setImagePreviews] = useState([]);
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        category: [],
        images: [],
    });

    const [bannedWords, setBannedWords] = useState([]);
    const [flaggedWords, setFlaggedWords] = useState([]);

    useEffect(() => {
        fetchBannedWords();
    }, []);

    useEffect(() => {
        return () => {
            imagePreviews.forEach((url) => URL.revokeObjectURL(url));
        };
    }, [imagePreviews]);

    const fetchBannedWords = async () => {
        try {
            const res = await axios.get(
                `${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/posts/banned-words`
            );
            setBannedWords(res.data || []);
        } catch (err) {
            console.error('Failed to fetch banned words:', err);
        }
    };

    const checkForBannedWords = (title, content) => {
        if (bannedWords.length === 0) {
            setFlaggedWords([]);
            return;
        }

        const found = [];

        const scanText = (text) => {
            if (!text) return;

            const cleanText = text.replace(/<[^>]*>/g, ' ');

            bannedWords.forEach((word) => {
                if (!word) return;

                const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                const fuzzyPattern = escaped.split('').join('[^a-z0-9]*');
                const regex = new RegExp(`\\b${fuzzyPattern}\\b`, 'gi');

                if (regex.test(cleanText)) {
                    found.push(word);
                }
            });
        };

        scanText(title);
        scanText(content);

        setFlaggedWords([...new Set(found)]);
    };

    const handleTitleChange = (e) => {
        const newTitle = e.target.value;
        setFormData((prev) => ({ ...prev, title: newTitle }));
        checkForBannedWords(newTitle, formData.content);
    };

    const handleContentChange = (content) => {
        setFormData((prev) => ({ ...prev, content }));
        checkForBannedWords(formData.title, content);
    };

    const handleImageChange = (e) => {
        const files = Array.from(e.target.files || []);

        if (files.length === 0) return;

        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

        const invalidFiles = files.filter((file) => !allowedTypes.includes(file.type));
        if (invalidFiles.length > 0) {
            toast.error('Only JPG, PNG, and WEBP images are allowed');
            if (fileInputRef.current) fileInputRef.current.value = '';
            return;
        }

        if (formData.images.length + files.length > 5) {
            toast.error('Maximum 5 images allowed');
            if (fileInputRef.current) fileInputRef.current.value = '';
            return;
        }

        const newPreviews = files.map((file) => URL.createObjectURL(file));

        setFormData((prev) => ({
            ...prev,
            images: [...prev.images, ...files]
        }));

        setImagePreviews((prev) => [...prev, ...newPreviews]);

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const removeImage = (index) => {
        const updatedImages = [...formData.images];
        const updatedPreviews = [...imagePreviews];

        URL.revokeObjectURL(updatedPreviews[index]);

        updatedImages.splice(index, 1);
        updatedPreviews.splice(index, 1);

        setFormData((prev) => ({
            ...prev,
            images: updatedImages
        }));
        setImagePreviews(updatedPreviews);
    };

    const clearFields = () => {
        imagePreviews.forEach((url) => URL.revokeObjectURL(url));

        setFormData({
            title: '',
            content: '',
            category: [],
            images: [],
        });

        setImagePreviews([]);
        setFlaggedWords([]);

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }

        toast.success('Fields cleared');
    };

    const handleSubmit = async (status) => {
        const plainTextContent = formData.content.replace(/<(.|\n)*?>/g, '').trim();

        if (!formData.title.trim() || !plainTextContent || formData.category.length === 0) {
            return toast.error('Please fill in all fields (including at least one category)');
        }

        setSubmitting(true);

        try {
            const token = localStorage.getItem('token');
            const data = new FormData();

            data.append('title', formData.title.trim());
            data.append('content', formData.content);
            data.append('category', JSON.stringify(formData.category));
            data.append('status', status);

            formData.images.forEach((img) => {
                data.append('images', img);
            });

            await axios.post(
                `${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/posts`,
                data,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            toast.success(status === 'draft' ? 'Draft saved!' : 'Post submitted for review!');

            setTimeout(() => {
                navigate(status === 'draft' ? '/drafts' : '/my-posts');
            }, 1500);
        } catch (error) {
            console.error('Create post error:', error);
            toast.error(error.response?.data?.message || 'Failed to create post');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <GlobalBackground>
            <Toaster />
            <Navbar />

            <Container maxWidth={false} sx={{ py: 4, maxWidth: '850px' }}>
                <Button
                    startIcon={<ArrowLeft size={18} />}
                    onClick={() => navigate('/dashboard')}
                    sx={{
                        mb: 4,
                        color: 'text.secondary',
                        fontWeight: 600,
                        textTransform: 'none',
                        '&:hover': { color: 'text.primary' }
                    }}
                >
                    Back to Dashboard
                </Button>

                <Box
                    className="ele-card-glow"
                    sx={{
                        p: { xs: 3, md: 4 },
                        borderRadius: 0,
                        bgcolor: 'background.paper',
                        border: '1px solid',
                        borderColor: 'divider'
                    }}
                >
                    <Typography
                        variant="h4"
                        sx={{
                            fontWeight: 900,
                            color: 'text.primary',
                            mb: 1,
                            letterSpacing: '-0.04em'
                        }}
                    >
                        Create New Story
                    </Typography>

                    <Typography sx={{ color: 'text.secondary', mb: 6, fontSize: '1rem' }}>
                        Share your thoughts with the world. Every post is reviewed for quality.
                    </Typography>

                    <Grid container spacing={4}>
                        <Grid size={{ xs: 12 }}>
                            <TextField
                                fullWidth
                                label="Post Title"
                                className="dark-input"
                                value={formData.title}
                                onChange={handleTitleChange}
                            />
                        </Grid>

                        <Grid size={{ xs: 12 }}>
                            <Typography
                                variant="caption"
                                sx={{
                                    color: 'text.secondary',
                                    mb: 1.5,
                                    display: 'block',
                                    fontWeight: 700
                                }}
                            >
                                CATEGORIES{' '}
                                <Typography
                                    component="span"
                                    sx={{
                                        color: 'text.disabled',
                                        fontWeight: 500,
                                        fontSize: '0.72rem'
                                    }}
                                >
                                    (select one or more)
                                </Typography>
                            </Typography>

                            <Box
                                sx={{
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    gap: 1,
                                }}
                            >
                                {categories.map((cat) => {
                                    const isSelected = formData.category.includes(cat);

                                    return (
                                        <Chip
                                            key={cat}
                                            label={cat}
                                            onClick={() => {
                                                setFormData((prev) => ({
                                                    ...prev,
                                                    category: isSelected
                                                        ? prev.category.filter((c) => c !== cat)
                                                        : [...prev.category, cat]
                                                }));
                                            }}
                                            sx={{
                                                fontWeight: 700,
                                                fontSize: '0.82rem',
                                                letterSpacing: '0.02em',
                                                cursor: 'pointer',
                                                border: '1px solid',
                                                borderColor: isSelected ? 'primary.main' : 'divider',
                                                bgcolor: isSelected ? 'rgba(59,130,246,0.15)' : 'action.hover',
                                                color: isSelected ? 'primary.main' : 'text.secondary',
                                                transition: 'all 0.2s ease',
                                                '&:hover': {
                                                    bgcolor: isSelected ? 'rgba(59,130,246,0.2)' : 'action.selected',
                                                    borderColor: isSelected ? 'primary.main' : 'text.disabled',
                                                    color: isSelected ? '#60a5fa' : 'text.primary',
                                                },
                                            }}
                                        />
                                    );
                                })}
                            </Box>
                        </Grid>

                        <Grid size={{ xs: 12 }}>
                            <Typography
                                variant="caption"
                                sx={{
                                    color: 'text.secondary',
                                    mb: 1,
                                    display: 'block',
                                    fontWeight: 700
                                }}
                            >
                                CONTENT
                            </Typography>

                            {flaggedWords.length > 0 && (
                                <Box
                                    sx={{
                                        mb: 2,
                                        p: 2,
                                        bgcolor: 'rgba(239, 68, 68, 0.1)',
                                        borderLeft: '4px solid #ef4444'
                                    }}
                                >
                                    <Typography variant="body2" sx={{ color: '#ef4444', fontWeight: 700 }}>
                                        ⚠️ Offensive content detected: {flaggedWords.join(', ')}
                                    </Typography>
                                    <Typography variant="caption" sx={{ color: 'rgba(239, 68, 68, 0.7)' }}>
                                        Your post will be flagged for manual review.
                                    </Typography>
                                </Box>
                            )}

                            <Box
                                className="quill-container"
                                sx={{
                                    '& .ql-container': {
                                        minHeight: '300px',
                                        bgcolor: 'action.hover',
                                        borderRadius: 0,
                                        border: '1px solid !important',
                                        borderColor: 'divider !important',
                                        borderTop: 'none !important'
                                    },
                                    '& .ql-editor': {
                                        minHeight: '400px',
                                        fontSize: '1rem',
                                        lineHeight: 1.6,
                                        color: 'text.primary'
                                    },
                                    '& .ql-toolbar': {
                                        bgcolor: 'action.selected',
                                        borderColor: 'divider !important',
                                        borderRadius: 0
                                    },
                                    '& .ql-stroke': { stroke: 'currentColor !important' },
                                    '& .ql-fill': { fill: 'currentColor !important' },
                                    '& .ql-picker': { color: 'currentColor !important' }
                                }}
                            >
                                <ReactQuill
                                    theme="snow"
                                    value={formData.content}
                                    onChange={handleContentChange}
                                    modules={modules}
                                    placeholder="Write your story..."
                                />
                            </Box>
                        </Grid>

                        <Grid size={{ xs: 12 }}>
                            <Box
                                sx={{
                                    border: '1px dashed',
                                    borderColor: 'divider',
                                    borderRadius: 0,
                                    p: 3,
                                    bgcolor: 'action.hover',
                                }}
                            >
                                <Typography
                                    variant="caption"
                                    sx={{
                                        color: 'text.secondary',
                                        mb: 2,
                                        display: 'block',
                                        fontWeight: 700
                                    }}
                                >
                                    IMAGES (MAX 5)
                                </Typography>

                                <Grid container spacing={2}>
                                    {imagePreviews.map((url, idx) => (
                                        <Grid size={{ xs: 6, sm: 3, md: 2.4 }} key={idx}>
                                            <Box sx={{ position: 'relative', aspectRatio: '1/1' }}>
                                                <img
                                                    src={url}
                                                    alt={`preview-${idx}`}
                                                    style={{
                                                        width: '100%',
                                                        height: '100%',
                                                        objectFit: 'cover',
                                                        border: '1px solid',
                                                        borderColor: 'divider',
                                                        display: 'block'
                                                    }}
                                                />
                                                <IconButton
                                                    onClick={() => removeImage(idx)}
                                                    size="small"
                                                    sx={{
                                                        position: 'absolute',
                                                        top: 4,
                                                        right: 4,
                                                        bgcolor: 'rgba(0,0,0,0.6)',
                                                        color: '#fff',
                                                        '&:hover': { bgcolor: '#ef4444' }
                                                    }}
                                                >
                                                    <Trash2 size={14} />
                                                </IconButton>
                                            </Box>
                                        </Grid>
                                    ))}

                                    {formData.images.length < 5 && (
                                        <Grid size={{ xs: 6, sm: 3, md: 2.4 }}>
                                            <Box sx={{ position: 'relative', aspectRatio: '1/1' }}>
                                                <input
                                                    ref={fileInputRef}
                                                    accept="image/jpeg,image/jpg,image/png,image/webp"
                                                    id="image-upload-create"
                                                    type="file"
                                                    multiple
                                                    style={{ display: 'none' }}
                                                    onChange={handleImageChange}
                                                />
                                                <label htmlFor="image-upload-create" style={{ width: '100%', height: '100%', display: 'block' }}>
                                                    <Box
                                                        sx={{
                                                            width: '100%',
                                                            height: '100%',
                                                            border: '1px dashed',
                                                            borderColor: 'text.disabled',
                                                            display: 'flex',
                                                            flexDirection: 'column',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            cursor: 'pointer',
                                                            '&:hover': {
                                                                borderColor: 'primary.main',
                                                                bgcolor: 'rgba(59,130,246,0.05)'
                                                            }
                                                        }}
                                                    >
                                                        <Upload size={24} color="#3b82f6" />
                                                        <Typography variant="caption" sx={{ mt: 1, color: 'text.secondary' }}>
                                                            Add Photo
                                                        </Typography>
                                                    </Box>
                                                </label>
                                            </Box>
                                        </Grid>
                                    )}
                                </Grid>
                            </Box>
                        </Grid>

                        <Grid size={{ xs: 12 }}>
                            <Box sx={{ display: 'flex', gap: 2, mt: 4, flexWrap: 'wrap' }}>
                                <Button
                                    variant="outlined"
                                    size="large"
                                    onClick={clearFields}
                                    disabled={submitting}
                                    startIcon={<Trash2 size={20} />}
                                    sx={{
                                        py: 1.5,
                                        borderRadius: 0,
                                        fontWeight: 700,
                                        textTransform: 'none',
                                        color: '#ef4444',
                                        borderColor: 'rgba(239,68,68,0.35)',
                                        '&:hover': {
                                            borderColor: '#ef4444',
                                            bgcolor: 'rgba(239,68,68,0.08)',
                                        }
                                    }}
                                >
                                    Clear Fields
                                </Button>

                                <Button
                                    variant="outlined"
                                    size="large"
                                    onClick={() => handleSubmit('draft')}
                                    disabled={submitting}
                                    startIcon={<FileText size={20} />}
                                    sx={{
                                        py: 1.5,
                                        borderRadius: 0,
                                        fontWeight: 700,
                                        textTransform: 'none',
                                        color: 'text.secondary',
                                        borderColor: 'divider',
                                        '&:hover': {
                                            borderColor: 'text.disabled',
                                            color: 'text.primary'
                                        }
                                    }}
                                >
                                    Save as Draft
                                </Button>

                                <Button
                                    fullWidth
                                    variant="contained"
                                    className="btn-glow"
                                    size="large"
                                    onClick={() => handleSubmit('pending')}
                                    disabled={submitting}
                                    startIcon={<Send size={20} />}
                                    sx={{
                                        py: 1.5,
                                        borderRadius: 0,
                                        fontWeight: 700,
                                        textTransform: 'none',
                                        flex: 1
                                    }}
                                >
                                    {submitting ? 'Submitting...' : 'Submit for Review'}
                                </Button>
                            </Box>
                        </Grid>
                    </Grid>
                </Box>
            </Container>
        </GlobalBackground>
    );
};

export default CreatePostPage;