// ProtectedRoute.tsx
import React, { useEffect } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import TopXSideNav from '../../layouts/TopXSideNav';
import { getToken, getDecodedToken, deleteToken } from '../../tokenStorage';

const ProtectedRoute: React.FC = () => {
    const { user, profile, isInitialized, logout } = useAuthStore();

    useEffect(() => {
        // Check if token exists and is valid
        const token = getToken();
        if (!token) {
            console.log('ProtectedRoute: No token found, logging out');
            logout();
            return;
        }

        // Check if token is expired
        const decoded = getDecodedToken<any>();
        if (!decoded) {
            console.log('ProtectedRoute: Invalid token, logging out');
            deleteToken();
            logout();
            return;
        }

        // Check if token is expired (exp is in seconds, Date.now() is in milliseconds)
        const currentTime = Date.now() / 1000;
        if (decoded.exp && decoded.exp < currentTime) {
            console.log('ProtectedRoute: Token expired, logging out');
            deleteToken();
            logout();
            return;
        }

        console.log('ProtectedRoute: Token is valid');
    }, [logout]);

    // Check if user is authenticated
    const token = getToken();
    const isAuthenticated = token && user && profile;

    console.log('ProtectedRoute - Token exists:', !!token);
    console.log('ProtectedRoute - User exists:', !!user);
    console.log('ProtectedRoute - Profile exists:', !!profile);
    console.log('ProtectedRoute - Is initialized:', isInitialized);
    console.log('ProtectedRoute - Is authenticated:', isAuthenticated);

    // Show loading while authentication is being initialized
    if (!isInitialized) {
        console.log('ProtectedRoute: Authentication not yet initialized, showing loading...');
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-100">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-sm text-subtext">Loading...</p>
                </div>
            </div>
        );
    }

    // If user is NOT logged in, redirect to Login
    if (!isAuthenticated) {
        console.log('ProtectedRoute: User not authenticated, redirecting to login');
        return <Navigate to="/" replace />;
    }

    // Otherwise, render the nested children
    return <TopXSideNav><Outlet /></TopXSideNav>;
};

export default ProtectedRoute;
