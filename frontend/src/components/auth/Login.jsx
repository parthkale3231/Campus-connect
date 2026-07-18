import React, { useState } from 'react';
import { User, Building2, GraduationCap, Shield, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import api from '../../lib/api';

const Login = ({ onLogin, onNavigateSignup }) => {
    const [userType, setUserType] = useState('student');
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.id]: e.target.value });
    };

    const handleLoginSubmit = async () => {
        setError('');
        setLoading(true);
        try {
            let endpoint = '';
            let payload = { ...formData };

            // Determine endpoint and format payload based on user type
            if (userType === 'company') {
                endpoint = '/company/auth/login';
            } else if (userType === 'student') {
                endpoint = '/user/auth/login';
            } else if (userType === 'admin') {
                endpoint = '/admin/auth/login';
                // Admin backend expects 'username' instead of 'email'
                payload = {
                    username: formData.email,
                    password: formData.password
                };
            }

            if (endpoint) {
                const response = await api.post(endpoint, payload);
                console.log('Login success:', response);
                onLogin(userType, response.user || response.company || response.admin);
            } else {
                setError('Invalid user role selected');
            }
        } catch (err) {
            console.error('Login failed:', err);
            setError(err.message || 'Login failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-md"
            >
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                    <div className="bg-gradient-to-r from-primary-700 to-primary-600 p-8 text-white">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
                                <GraduationCap className="w-7 h-7" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold">PlacementHub</h1>
                                <p className="text-sm text-blue-100">Campus Placement Management</p>
                            </div>
                        </div>
                    </div>

                    <div className="p-8">
                        {/* User Type Selection */}
                        <div className="flex gap-2 mb-6 bg-gray-50 rounded-lg p-1">
                            {[
                                { id: 'student', label: 'Student', icon: User },
                                { id: 'company', label: 'Company', icon: Building2 },
                                { id: 'admin', label: 'Admin', icon: Shield }
                            ].map((type) => (
                                <button
                                    key={type.id}
                                    onClick={() => setUserType(type.id)}
                                    className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-md text-sm font-medium transition-all ${userType === type.id
                                        ? 'bg-white text-gray-900 shadow-sm'
                                        : 'text-gray-600 hover:text-gray-900'
                                        }`}
                                >
                                    <type.icon className="w-4 h-4" />
                                    <span className="hidden sm:inline">{type.label}</span>
                                </button>
                            ))}
                        </div>

                        {/* Login Form */}
                        <div className="space-y-4">
                            {error && (
                                <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md">
                                    {error}
                                </div>
                            )}
                            <div>
                                <Label htmlFor="email">
                                    {userType === 'student' ? 'College Email / ID' : (userType === 'admin' ? 'Username' : 'Email Address')}
                                </Label>
                                <Input
                                    id="email"
                                    type={userType === 'admin' ? 'text' : 'email'}
                                    placeholder={userType === 'student' ? 'student@college.edu' : (userType === 'admin' ? 'admin' : 'your@email.com')}
                                    className="mt-2"
                                    value={formData.email}
                                    onChange={handleChange}
                                />
                            </div>

                            <div>
                                <Label htmlFor="password">Password</Label>
                                <Input
                                    id="password"
                                    type="password"
                                    placeholder="Enter password"
                                    className="mt-2"
                                    value={formData.password}
                                    onChange={handleChange}
                                />
                            </div>

                            <Button
                                onClick={handleLoginSubmit}
                                className="w-full py-6 text-base"
                                disabled={loading}
                            >
                                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                Sign In as {userType.charAt(0).toUpperCase() + userType.slice(1)}
                            </Button>

                            <div className="text-center text-sm text-gray-600">
                                Don't have an account?{' '}
                                <button onClick={onNavigateSignup} className="text-primary-600 font-medium hover:underline">
                                    Sign up
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <p className="text-center text-sm text-gray-600 mt-6">
                    Campus Internship & Placement Management System
                </p>
            </motion.div>
        </div>
    );
};

export default Login;
