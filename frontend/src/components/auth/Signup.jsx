import React, { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../ui/card';
import { BookOpen, Building2, Loader2, AlertCircle } from 'lucide-react';
import api from '../../lib/api';

const Signup = ({ onNavigateLogin }) => {
    const [role, setRole] = useState('student');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        password: '',
        confirmPassword: '',
        rollNumber: '',
        department: '',
        year: ''
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.id]: e.target.value });
    };

    const handleSelectChange = (e) => {
        setFormData({ ...formData, [e.target.id]: e.target.value });
    };

    const validateForm = () => {
        if (!formData.fullName || formData.fullName.length < 3) return "Full Name must be at least 3 characters";
        if (!formData.email.endsWith('@pict.edu') && !formData.email.endsWith('@vit.edu')) return "Email must be a valid college email (@pict.edu or @vit.edu)";
        if (formData.password.length < 6) return "Password must be at least 6 characters";
        if (formData.password !== formData.confirmPassword) return "Passwords do not match";
        if (role === 'student') {
            if (!formData.rollNumber) return "Roll Number is required";
            if (!formData.department) return "Department is required";
            if (!formData.year) return "Year is required";
        }
        return null;
    };

    const handleSignup = async () => {
        setError('');
        setSuccess('');
        const validationError = validateForm();
        if (validationError) {
            setError(validationError);
            return;
        }

        setLoading(true);
        try {
            if (role === 'student') {
                const payload = {
                    fullName: formData.fullName,
                    email: formData.email,
                    password: formData.password,
                    rollNumber: formData.rollNumber,
                    department: formData.department,
                    year: formData.year
                };

                await api.post('/user/auth/register', payload);
                setSuccess('Registration successful! Redirecting to login...');
                setTimeout(() => {
                    onNavigateLogin();
                }, 2000);
            }
        } catch (err) {
            console.error("Signup failed:", err);
            setError(err.message || "Registration failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
            <Card className="w-full max-w-md">
                <CardHeader className="space-y-1">
                    <CardTitle className="text-2xl font-bold text-center">Create an account</CardTitle>
                    <p className="text-center text-slate-500">Enter your details to get started</p>
                </CardHeader>
                <CardContent className="space-y-4">
                    {/* Role Selection */}
                    <div className="grid grid-cols-2 gap-4 mb-4">
                        <button
                            className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${role === 'student'
                                ? 'border-blue-600 bg-blue-50 text-blue-700'
                                : 'border-slate-200 hover:border-slate-300 text-slate-600'
                                }`}
                            onClick={() => { setRole('student'); setError(''); }}
                        >
                            <BookOpen className="w-6 h-6 mb-2" />
                            <span className="font-semibold text-sm">Student</span>
                        </button>
                        <button
                            className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${role === 'company'
                                ? 'border-blue-600 bg-blue-50 text-blue-700'
                                : 'border-slate-200 hover:border-slate-300 text-slate-600'
                                }`}
                            onClick={() => { setRole('company'); setError(''); }}
                        >
                            <Building2 className="w-6 h-6 mb-2" />
                            <span className="font-semibold text-sm">Company</span>
                        </button>
                    </div>

                    {error && (
                        <div className="flex items-center gap-2 p-3 text-sm text-red-600 bg-red-50 rounded-md">
                            <AlertCircle className="w-4 h-4" />
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="p-3 text-sm text-green-600 bg-green-50 rounded-md text-center font-medium">
                            {success}
                        </div>
                    )}

                    {role === 'company' ? (
                        <div className="text-center py-8 px-4 bg-slate-50 rounded-lg border border-slate-200 border-dashed">
                            <Building2 className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                            <h3 className="font-semibold text-slate-800 mb-1">Company Registration</h3>
                            <p className="text-sm text-slate-600">
                                Company registration is currently by invitation only. Please contact the Training and Placement Officer to get your credentials.
                            </p>
                        </div>
                    ) : (
                        // Student Form
                        <>
                            <div className="space-y-2">
                                <Label htmlFor="fullName">Full Name</Label>
                                <Input id="fullName" placeholder="John Doe" value={formData.fullName} onChange={handleChange} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="email">College Email</Label>
                                <Input id="email" type="email" placeholder="student@pict.edu" value={formData.email} onChange={handleChange} />
                                <p className="text-[10px] text-slate-500">Must end with @pict.edu or @vit.edu</p>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="rollNumber">Roll Number</Label>
                                    <Input id="rollNumber" placeholder="31101" value={formData.rollNumber} onChange={handleChange} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="year">Year</Label>
                                    <select
                                        id="year"
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                        value={formData.year}
                                        onChange={handleSelectChange}
                                    >
                                        <option value="">Select Year</option>
                                        <option value="FE">FE</option>
                                        <option value="SE">SE</option>
                                        <option value="TE">TE</option>
                                        <option value="BE">BE</option>
                                    </select>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="department">Department</Label>
                                <select
                                    id="department"
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    value={formData.department}
                                    onChange={handleSelectChange}
                                >
                                    <option value="">Select Department</option>
                                    <option value="CSE">Computer Science (CSE)</option>
                                    <option value="IT">Information Technology (IT)</option>
                                    <option value="AIDS">AI & Data Science (AIDS)</option>
                                    <option value="Electronics">Electronics & Telecom (ENTC)</option>
                                    <option value="Mechanical">Mechanical</option>
                                    <option value="Civil">Civil</option>
                                    <option value="Electrical">Electrical</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="password">Password</Label>
                                <Input id="password" type="password" value={formData.password} onChange={handleChange} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="confirmPassword">Confirm Password</Label>
                                <Input id="confirmPassword" type="password" value={formData.confirmPassword} onChange={handleChange} />
                            </div>

                            <Button className="w-full mt-2" size="lg" onClick={handleSignup} disabled={loading}>
                                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                Create Account
                            </Button>
                        </>
                    )}
                </CardContent>
                <CardFooter className="flex flex-col gap-4">
                    <p className="text-center text-sm text-slate-600">
                        Already have an account?{' '}
                        <button onClick={() => onNavigateLogin()} className="text-blue-600 hover:underline font-medium">
                            Log in
                        </button>
                    </p>
                </CardFooter>
            </Card>
        </div>
    );
};

export default Signup;
