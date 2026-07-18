import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../lib/api';
import PageTransition from '../common/PageTransition';
import BrowseInternships from './BrowseInternships';
import MyApplications from './MyApplications';
import StudentProfile from './StudentProfile';
import StudentSettings from './StudentSettings';
import StudentProfileSetup from './StudentProfileSetup'; // Import Setup Wizard
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '../ui/dialog'; // Import Dialog
import {
    GraduationCap, Menu, X, Bell, Search,
    Briefcase, FileText, User, Settings,
    Loader2
} from 'lucide-react';

const menuItems = [
    { id: 'browse', label: 'Browse Internships', icon: Search },
    { id: 'applications', label: 'My Applications', icon: Briefcase },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: Settings }
];

const StudentDashboard = () => {
    const [activeTab, setActiveTab] = useState('browse');
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showProfileSetup, setShowProfileSetup] = useState(false); // Control Setup Modal

    const fetchProfile = async () => {
        try {
            const response = await api.get('/user/profile');
            const userData = response.user || response.data?.user;
            setUser(userData);

            // Check Profile Completion Enforcement
            if (userData && !userData.profileCompleted) {
                setShowProfileSetup(true);
            } else {
                setShowProfileSetup(false);
            }
        } catch (error) {
            console.error("Failed to fetch profile:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    const handleProfileSetupComplete = () => {
        fetchProfile(); // Re-fetch to update state and close modal
    };

    // Helper to get initials
    const getInitials = (name) => {
        return name ? name.split(' ').map(n => n[0]).join('') : 'U';
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 flex">
            {/* PROFILE COMPLETION DIALOG - NOW OPTIONAL */}
            <Dialog open={showProfileSetup} onOpenChange={(open) => setShowProfileSetup(open)}>
                <DialogContent className="max-w-5xl h-[90vh] overflow-y-auto p-0 border-0 bg-transparent shadow-none">
                    <DialogTitle className="sr-only">Complete Profile</DialogTitle>
                    <DialogDescription className="sr-only">
                        Please complete your profile to access the dashboard.
                    </DialogDescription>
                    {/* [&>button]:hidden hides the close X button */}
                    <StudentProfileSetup
                        initialData={user}
                        onComplete={handleProfileSetupComplete}
                    // No onClose prop means no Cancel button
                    />
                </DialogContent>
            </Dialog>

            <aside className="hidden lg:block w-64 bg-white border-r border-slate-200">
                <div className="p-6 border-b border-slate-200">
                    <div className="flex items-center gap-3">
                        <GraduationCap className="w-8 h-8 text-slate-700" />
                        <div>
                            <h1 className="font-bold text-slate-800">InternConnect</h1>
                            <p className="text-xs text-slate-500">Student Portal</p>
                        </div>
                    </div>
                </div>
                <nav className="p-4 space-y-1">
                    {menuItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeTab === item.id
                                ? 'bg-slate-700 text-white'
                                : 'text-slate-600 hover:bg-slate-50'
                                }`}
                        >
                            <item.icon className="w-5 h-5" />
                            <span className="font-medium">{item.label}</span>
                        </button>
                    ))}
                </nav>
            </aside>

            <div className="flex-1 flex flex-col">
                <header className="bg-white border-b border-slate-200 px-4 lg:px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => setSidebarOpen(!sidebarOpen)}
                                className="lg:hidden text-slate-600"
                            >
                                <Menu className="w-6 h-6" />
                            </button>
                            <div className="relative hidden md:block">
                                <Search className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    placeholder="Search internships..."
                                    className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg w-80 focus:outline-none focus:ring-2 focus:ring-slate-400"
                                />
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button className="relative p-2 text-slate-600 hover:bg-slate-50 rounded-lg transition-colors">
                                <Bell className="w-5 h-5" />
                                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                            </button>
                            <div className="flex items-center gap-3 pl-3 border-l border-slate-200">
                                <div className="text-right hidden sm:block">
                                    <p className="text-sm font-medium text-slate-800">{user?.fullName || 'Student'}</p>
                                    <p className="text-xs text-slate-500">{user?.department || 'Engineering'}</p>
                                </div>
                                <div className="w-10 h-10 bg-slate-700 text-white rounded-full flex items-center justify-center font-semibold uppercase">
                                    {getInitials(user?.fullName)}
                                </div>
                            </div>
                        </div>
                    </div>
                </header>

                <main className="flex-1 p-4 lg:p-6 overflow-auto">
                    <PageTransition>
                        {activeTab === 'browse' && <BrowseInternships />}
                        {activeTab === 'applications' && <MyApplications />}
                        {activeTab === 'profile' && <StudentProfile initialUser={user} />}
                        {activeTab === 'settings' && <StudentSettings user={user} />}
                    </PageTransition>
                </main>
            </div>

            <AnimatePresence>
                {sidebarOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setSidebarOpen(false)}
                            className="lg:hidden fixed inset-0 bg-black/20 z-40"
                        />
                        <motion.aside
                            initial={{ x: -300 }}
                            animate={{ x: 0 }}
                            exit={{ x: -300 }}
                            className="lg:hidden fixed left-0 top-0 bottom-0 w-64 bg-white z-50"
                        >
                            <div className="p-6 border-b border-slate-200 flex justify-between items-center">
                                <div className="flex items-center gap-3">
                                    <GraduationCap className="w-8 h-8 text-slate-700" />
                                    <h1 className="font-bold text-slate-800">InternConnect</h1>
                                </div>
                                <button onClick={() => setSidebarOpen(false)}>
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            <nav className="p-4 space-y-1">
                                {menuItems.map((item) => (
                                    <button
                                        key={item.id}
                                        onClick={() => {
                                            setActiveTab(item.id);
                                            setSidebarOpen(false);
                                        }}
                                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeTab === item.id
                                            ? 'bg-slate-700 text-white'
                                            : 'text-slate-600 hover:bg-slate-50'
                                            }`}
                                    >
                                        <item.icon className="w-5 h-5" />
                                        <span className="font-medium">{item.label}</span>
                                    </button>
                                ))}
                            </nav>
                        </motion.aside>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};

export default StudentDashboard;
