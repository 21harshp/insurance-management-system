import { useState } from 'react';
import { authAPI } from '../services/api';
import { AuthContext } from './AuthContext';

const readSession = () => {
    try {
        if (!localStorage.getItem('token')) return null;
        return JSON.parse(localStorage.getItem('user'));
    } catch {
        return null;
    }
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(readSession);

    const login = async (userId, password) => {
        try {
            const response = await authAPI.login({ userId, password });
            const { token, user: userData } = response.data;

            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(userData));
            setUser(userData);

            return { success: true };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Login failed',
            };
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    const changePassword = async (currentPassword, newPassword) => {
        try {
            await authAPI.changePassword({ currentPassword, newPassword });
            return { success: true };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Password change failed',
            };
        }
    };

    const value = {
        user,
        login,
        logout,
        changePassword,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
