import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from './lib/api';

// Layout
import MainLayout from './components/layout/MainLayout';
import Login from './components/auth/Login';
import Signup from './components/auth/Signup';

// Student Components
import StudentDashboard from './components/student/StudentDashboard';
import StudentProfile from './components/student/StudentProfile';
import StudentProfileSetup from './components/student/StudentProfileSetup';
import BrowseInternships from './components/student/BrowseInternships';
import MyApplications from './components/student/MyApplications';
import StudentSettings from './components/student/StudentSettings';

// Company Components
import CompanyDashboard from './components/company/dashboard/CompanyDashboard';
import ManageInternships from './components/company/internships/ManageInternships';
import StudentApplications from './components/company/students/StudentApplications';
import RecommendedStudents from './components/company/students/RecommendedStudents';
import CompanySettings from './components/company/settings/CompanySettings';

// Admin Components
import AdminDashboard from './components/admin/dashboard/AdminDashboard';
import MonitorStudents from './components/admin/students/MonitorStudents';
import MonitorCompanies from './components/admin/companies/MonitorCompanies';
import AdminAnalytics from './components/admin/analytics/AdminAnalytics';

import './index.css';

function App() {
    const [currentView, setCurrentView] = useState('login'); // login, signup, profileSetup, dashboard
    const [userRole, setUserRole] = useState(null); // student, company, admin
    const [userData, setUserData] = useState(null);
    const [currentPage, setCurrentPage] = useState('dashboard');

    const handleLogin = (role, data) => {
        setUserRole(role);
        setUserData(data);
        if (role === 'student') {
            // Check if profile is complete (if backend provides this info)
            // For now, go to dashboard
            setCurrentView('dashboard');
        } else {
            setCurrentView('dashboard');
        }
        setCurrentPage('dashboard');
    };

    const handleProfileComplete = () => {
        setCurrentView('dashboard');
        setCurrentPage('dashboard');
    };

    const handleNavigate = (page) => {
        setCurrentPage(page);
    };

    const handleLogout = async () => {
        try {
            // Determine endpoint based on role
            const endpoint = userRole === 'company' ? '/company/auth/logout' : '/auth/logout'; // improved later for students
            await api.post(endpoint);
        } catch (error) {
            console.error("Logout failed", error);
        } finally {
            setUserRole(null);
            setCurrentView('login');
            setCurrentPage('dashboard');
        }
    };

    // Get user data based on role
    // Get user data based on role
    const getUserName = () => {
        if (userData) {
            return userData.fullName || userData.companyName || userData.name || 'User';
        }
        // Fallback or loading state
        return 'User';
    };

    // Render page content based on role and current page
    const renderPageContent = () => {
        const pageTransition = {
            initial: { opacity: 0, y: 10 },
            animate: { opacity: 1, y: 0 },
            exit: { opacity: 0, y: -10 },
            transition: { duration: 0.15 }
        };

        if (userRole === 'student') {
            switch (currentPage) {
                case 'dashboard':
                    return (
                        <motion.div {...pageTransition} key="student-dashboard">
                            <StudentDashboard user={userData} />
                        </motion.div>
                    );
                default:
                    return <StudentDashboard user={userData} />;
            }
        }

        if (userRole === 'company') {
            switch (currentPage) {
                case 'dashboard':
                    return (
                        <motion.div {...pageTransition} key="company-dashboard">
                            <CompanyDashboard user={userData} onNavigate={handleNavigate} />
                        </motion.div>
                    );
                case 'internships':
                    return (
                        <motion.div {...pageTransition} key="manage-internships">
                            <ManageInternships user={userData} onNavigate={handleNavigate} />
                        </motion.div>
                    );
                case 'students':
                    return (
                        <motion.div {...pageTransition} key="student-applications">
                            <StudentApplications user={userData} onNavigate={handleNavigate} />
                        </motion.div>
                    );
                case 'recommended':
                    return (
                        <motion.div {...pageTransition} key="recommended-students">
                            <RecommendedStudents user={userData} onNavigate={handleNavigate} />
                        </motion.div>
                    );
                case 'settings':
                    return (
                        <motion.div {...pageTransition} key="company-settings">
                            <CompanySettings user={userData} onNavigate={handleNavigate} />
                        </motion.div>
                    );
                default:
                    return <CompanyDashboard user={userData} />;
            }
        }

        if (userRole === 'admin') {
            switch (currentPage) {
                case 'dashboard':
                    return (
                        <motion.div {...pageTransition} key="admin-dashboard">
                            <AdminDashboard />
                        </motion.div>
                    );
                case 'students':
                    return (
                        <motion.div {...pageTransition} key="monitor-students">
                            <MonitorStudents />
                        </motion.div>
                    );
                case 'companies':
                    return (
                        <motion.div {...pageTransition} key="monitor-companies">
                            <MonitorCompanies />
                        </motion.div>
                    );
                case 'analytics':
                    return (
                        <motion.div {...pageTransition} key="analytics">
                            <AdminAnalytics />
                        </motion.div>
                    );
                default:
                    return <AdminDashboard />;
            }
        }

        return null;
    };

    return (
        <div className="App">
            {currentView === 'login' && (
                <Login
                    onLogin={handleLogin}
                    onNavigateSignup={() => setCurrentView('signup')}
                />
            )}

            {currentView === 'signup' && (
                <Signup onNavigateLogin={() => setCurrentView('login')} />
            )}

            {currentView === 'profileSetup' && userRole === 'student' && (
                <StudentProfileSetup onComplete={handleProfileComplete} />
            )}

            {currentView === 'dashboard' && userRole === 'student' && (
                <AnimatePresence mode="wait">
                    {renderPageContent()}
                </AnimatePresence>
            )}

            {currentView === 'dashboard' && (userRole === 'company' || userRole === 'admin') && (
                <MainLayout
                    userRole={userRole}
                    userName={getUserName()}
                    currentPage={currentPage}
                    onNavigate={handleNavigate}
                    onLogout={handleLogout}
                >
                    <AnimatePresence mode="wait">
                        {renderPageContent()}
                    </AnimatePresence>
                </MainLayout>
            )}
        </div>
    );
}

export default App;
