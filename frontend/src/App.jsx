import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import Dashboard from './pages/Dashboard';
import PostDetailPage from './pages/PostDetailPage';
import CreatePostPage from './pages/CreatePostPage';
import MyPostsPage from './pages/MyPostsPage';
import EditPostPage from './pages/EditPostPage';
import AdminDashboard from './pages/AdminDashboard';
import DraftsPage from './pages/DraftsPage';
import SavedPostsPage from './pages/SavedPostsPage';
import TrashPage from './pages/TrashPage';
import ProfilePage from './pages/ProfilePage';
import { useAuth } from './context/AuthContext';

const PrivateRoute = ({ children }) => {
    const { user, loading } = useAuth();
    if (loading) return null;
    return user ? children : <Navigate to="/login" />;
};

const AdminRoute = ({ children }) => {
    const { user, loading } = useAuth();
    if (loading) return null;
    return user && user.role === 'admin' ? children : <Navigate to="/dashboard" />;
};

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                
                <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
                <Route path="/posts/:id" element={<PostDetailPage />} />
                
                <Route path="/create" element={<PrivateRoute><CreatePostPage /></PrivateRoute>} />
                <Route path="/edit/:id" element={<PrivateRoute><EditPostPage /></PrivateRoute>} />
                <Route path="/my-posts" element={<PrivateRoute><MyPostsPage /></PrivateRoute>} />
                <Route path="/drafts" element={<PrivateRoute><DraftsPage /></PrivateRoute>} />
                <Route path="/saved" element={<PrivateRoute><SavedPostsPage /></PrivateRoute>} />
                <Route path="/trash" element={<PrivateRoute><TrashPage /></PrivateRoute>} />
                <Route path="/profile" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
                
                <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
                
                <Route path="*" element={<Navigate to="/" />} />
            </Routes>
        </Router>
    );
}

export default App;
