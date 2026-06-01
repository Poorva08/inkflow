import React, { useState, useEffect } from 'react';
import { Box, Container, Typography, TextField, Button, Grid, IconButton, Input, MenuItem, CardMedia, Skeleton, Chip } from '@mui/material';
import { Upload, Send, FileText, Trash2, ArrowLeft, Save } from 'lucide-react';
import axios from 'axios';
import { toast, Toaster } from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router-dom';
import GlobalBackground from '../components/GlobalBackground';
import Navbar from '../components/Navbar';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';

const categories = ['Fitness', 'Tech', 'Movies', 'Food', 'Travel', 'Culture', 'Health', 'Business', 'Lifestyle', 'Entertainment'];

const modules = {
    toolbar: [
        ['bold', 'italic', 'underline'],
        [{ 'list': 'ordered' }, { 'list': 'bullet' }],
        ['clean']
    ],
};

const EditPostPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [imagePreviews, setImagePreviews] = useState([]);
    const [existingImages, setExistingImages] = useState([]);
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        category: [],
        newImages: [],
        status: '',
    });

    const [bannedWords, setBannedWords] = useState([]);
    const [flaggedWords, setFlaggedWords] = useState([]);

    useEffect(() => {
        fetchPost();
        fetchBannedWords();
    }, [id]);

    const fetchBannedWords = async () => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/posts/banned-words`);
            setBannedWords(res.data);
        } catch (err) { }
    };

    const handleContentChange = (content) => {
        setFormData({ ...formData, content });
        
        // Real-time scan
        if (bannedWords.length > 0) {
            const found = [];
            const lowerContent = content.toLowerCase().replace(/<[^>]*>/g, '');
            const normalizedContent = lowerContent.replace(/[^a-z0-9]/g, '');

            bannedWords.forEach(word => {
                const normalizedWord = word.toLowerCase().replace(/[^a-z0-9]/g, '');
                if (normalizedContent.includes(normalizedWord)) {
                    found.push(word);
                }
            });
            setFlaggedWords([...new Set(found)]);
        }
    };

    const fetchPost = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/posts/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const post = res.data;
            setFormData({
                title: post.title,
                content: post.content,
                category: Array.isArray(post.category) ? post.category : [post.category].filter(Boolean),
                newImages: [],
                status: post.status,
            });
            if (post.images && post.images.length > 0) {
                setExistingImages(post.images);
            } else if (post.image) {
                setExistingImages([post.image]);
            }
        } catch (error) {
            toast.error('Failed to load post data');
            navigate('/my-posts');
        } finally {
            setLoading(false);
        }
    };

    const handleImageChange = (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        if (existingImages.length + formData.newImages.length + files.length > 5) {
            return toast.error('Maximum 5 images allowed');
        }

        const newPreviews = files.map(file => URL.createObjectURL(file));
        
        setFormData(prev => ({
            ...prev,
            newImages: [...prev.newImages, ...files]
        }));
        setImagePreviews(prev => [...prev, ...newPreviews]);
    };

    const removeNewImage = (index) => {
        const newImgs = [...formData.newImages];
        const newPrevs = [...imagePreviews];
        
        URL.revokeObjectURL(newPrevs[index]);
        newImgs.splice(index, 1);
        newPrevs.splice(index, 1);
        
        setFormData(prev => ({ ...prev, newImages: newImgs }));
        setImagePreviews(newPrevs);
    };

    const removeExistingImage = (index) => {
        const newExisting = [...existingImages];
        newExisting.splice(index, 1);
        setExistingImages(newExisting);
    };

    const handleSubmit = async (statusOverride) => {
        if (!formData.title || !formData.content || formData.category.length === 0) {
            return toast.error('Please fill in all fields');
        }

        setUpdating(true);
        try {
            const token = localStorage.getItem('token');
            const data = new FormData();
            data.append('title', formData.title);
            data.append('content', formData.content);
            data.append('category', JSON.stringify(formData.category));
            
            // If statusOverride is provided (e.g. 'draft'), use it. 
            // Otherwise, backend defaults to 'pending' for edits if not admin.
            if (statusOverride) {
                data.append('status', statusOverride);
            } else {
                data.append('status', formData.status);
            }

            console.log('--- SUBMITTING UPDATE POST ---');
            console.log('New Images to upload:', formData.newImages.length);
            console.log('Existing Images being kept:', existingImages);

            // Send existing images as a JSON array to keep them
            data.append('existingImages', JSON.stringify(existingImages));

            if (formData.newImages.length > 0) {
                formData.newImages.forEach((img, idx) => {
                    data.append('images', img);
                    console.log(`Appending image ${idx}:`, img.name);
                });
            }

            await axios.put(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/posts/${id}`, data, {
                headers: { 
                    'Content-Type': 'multipart/form-data',
                    'Authorization': `Bearer ${token}`
                }
            });

            const msg = (statusOverride === 'draft' || (formData.status === 'draft' && !statusOverride)) 
                ? 'Draft updated!' 
                : 'Post updated! It will be re-reviewed by an admin.';
            
            toast.success(msg);
            setTimeout(() => navigate(statusOverride === 'draft' ? '/drafts' : '/my-posts'), 1500);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update post');
        } finally {
            setUpdating(false);
        }
    };

    if (loading) return (
        <GlobalBackground>
            <Navbar />
            <Container maxWidth="md" sx={{ py: 6 }}>
                <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 0 }} />
            </Container>
        </GlobalBackground>
    );

    return (
        <GlobalBackground>
            <Toaster />
            <Navbar />
            <Container maxWidth={false} sx={{ py: 4, maxWidth: '850px' }}>
                <Button 
                    startIcon={<ArrowLeft size={18}/>} 
                    onClick={() => navigate('/my-posts')} 
                    sx={{ mb: 4, color: 'text.secondary', fontWeight: 600, textTransform: 'none', '&:hover': { color: 'text.primary' } }}
                >
                    Back to My Stories
                </Button>

                <Box className="ele-card-glow" sx={{ p: { xs: 3, md: 4 }, borderRadius: 0, bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="h4" sx={{ fontWeight: 900, color: 'text.primary', mb: 1, letterSpacing: '-0.04em' }}>
                        Edit Your Story
                    </Typography>
                    <Typography sx={{ color: 'text.secondary', mb: 6, fontSize: '1rem' }}>
                        Refine your content and update your audience.
                    </Typography>

                    <Grid container spacing={4}>
                        <Grid size={{ xs: 12 }}>
                            <TextField 
                                fullWidth 
                                label="Post Title" 
                                className="dark-input"
                                value={formData.title} 
                                onChange={(e) => setFormData({...formData, title: e.target.value})}
                            />
                        </Grid>
                        <Grid size={{ xs: 12 }}>
                            <Typography variant="caption" sx={{ color: 'text.secondary', mb: 1.5, display: 'block', fontWeight: 700 }}>
                                CATEGORIES <Typography component="span" sx={{ color: 'text.disabled', fontWeight: 500, fontSize: '0.72rem' }}>(select one or more)</Typography>
                            </Typography>
                            <Box sx={{
                                display: 'flex',
                                flexWrap: 'wrap',
                                gap: 1,
                            }}>
                                {categories.map((cat) => {
                                    const isSelected = formData.category.includes(cat);
                                    return (
                                        <Chip
                                            key={cat}
                                            label={cat}
                                            onClick={() => {
                                                setFormData(prev => ({
                                                    ...prev,
                                                    category: isSelected
                                                        ? prev.category.filter(c => c !== cat)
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
                                                transition: 'all 0.25s ease',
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
                            <Typography variant="caption" sx={{ color: 'text.secondary', mb: 1, display: 'block', fontWeight: 700 }}>CONTENT</Typography>

                             {flaggedWords.length > 0 && (
                                <Box sx={{ mb: 2, p: 2, bgcolor: 'rgba(239, 68, 68, 0.1)', borderLeft: '4px solid #ef4444' }}>
                                    <Typography variant="body2" sx={{ color: '#ef4444', fontWeight: 700 }}>
                                        ⚠️ Offensive content detected: {flaggedWords.join(', ')}
                                    </Typography>
                                    <Typography variant="caption" sx={{ color: 'rgba(239, 68, 68, 0.7)' }}>
                                        Updating this post will flag it for manual review.
                                    </Typography>
                                </Box>
                            )}

                            <Box className="quill-container" sx={{ 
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
                            }}>
                                <ReactQuill
                                    theme="snow"
                                    value={formData.content}
                                    onChange={handleContentChange}
                                    modules={modules}
                                    placeholder="Refine your story..."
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
                                <Typography variant="caption" sx={{ color: 'text.secondary', mb: 2, display: 'block', fontWeight: 700 }}>
                                    IMAGES (MAX 5)
                                </Typography>

                                <Grid container spacing={2}>
                                    {/* Existing Images */}
                                    {existingImages.map((img, idx) => (
                                        <Grid size={{ xs: 6, sm: 3, md: 2.4 }} key={`existing-${idx}`}>
                                            <Box sx={{ position: 'relative', aspectRatio: '1/1' }}>
                                                <CardMedia
                                                    component="img"
                                                    image={`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001'}${img}`}
                                                    sx={{
                                                        width: '100%',
                                                        height: '100%',
                                                        objectFit: 'cover',
                                                        border: '1px solid',
                                                        borderColor: 'divider'
                                                    }}
                                                />
                                                <IconButton
                                                    onClick={() => removeExistingImage(idx)}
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

                                    {/* New Previews */}
                                    {imagePreviews.map((url, idx) => (
                                        <Grid size={{ xs: 6, sm: 3, md: 2.4 }} key={`new-${idx}`}>
                                            <Box sx={{ position: 'relative', aspectRatio: '1/1' }}>
                                                <CardMedia
                                                    component="img"
                                                    image={url}
                                                    sx={{
                                                        width: '100%',
                                                        height: '100%',
                                                        objectFit: 'cover',
                                                        border: '1px solid',
                                                        borderColor: 'divider'
                                                    }}
                                                />
                                                <IconButton
                                                    onClick={() => removeNewImage(idx)}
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

                                    {existingImages.length + formData.newImages.length < 5 && (
                                        <Grid size={{ xs: 6, sm: 3, md: 2.4 }}>
                                            <Box sx={{ position: 'relative', aspectRatio: '1/1' }}>
                                                <input
                                                    accept="image/*"
                                                    id="image-upload-edit"
                                                    type="file"
                                                    multiple
                                                    style={{ display: 'none' }}
                                                    onChange={handleImageChange}
                                                />
                                                <label htmlFor="image-upload-edit" style={{ width: '100%', height: '100%' }}>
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
                                                            '&:hover': { borderColor: 'primary.main', bgcolor: 'rgba(59,130,246,0.05)' }
                                                        }}
                                                    >
                                                        <Upload size={24} color="#3b82f6" />
                                                        <Typography variant="caption" sx={{ mt: 1, color: 'text.secondary' }}>Add Photo</Typography>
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
                                {formData.status === 'draft' && (
                                    <Button 
                                        variant="outlined"
                                        size="large"
                                        onClick={() => handleSubmit('draft')} 
                                        disabled={updating}
                                        startIcon={<FileText size={20} />}
                                        sx={{ 
                                            py: 1.5, 
                                            borderRadius: 0, 
                                            fontWeight: 700, 
                                            textTransform: 'none',
                                            color: 'text.secondary',
                                            borderColor: 'divider',
                                            '&:hover': { borderColor: 'text.disabled', color: 'text.primary' }
                                        }}
                                    >
                                        Update Draft
                                    </Button>
                                )}
                                
                                <Button 
                                    fullWidth
                                    variant="contained" 
                                    className="btn-glow" 
                                    size="large"
                                    onClick={() => handleSubmit(formData.status === 'draft' ? 'pending' : null)} 
                                    disabled={updating}
                                    startIcon={formData.status === 'draft' ? <Send size={20}/> : <Save size={20} />}
                                    sx={{ 
                                        py: 1.5, 
                                        borderRadius: 0, 
                                        fontWeight: 700, 
                                        textTransform: 'none',
                                        flex: 1
                                    }}
                                >
                                    {updating ? 'Saving...' : (formData.status === 'draft' ? 'Submit for Review' : 'Save Changes')}
                                </Button>
                            </Box>
                        </Grid>
                    </Grid>
                </Box>
            </Container>
        </GlobalBackground>
    );
};

export default EditPostPage;
