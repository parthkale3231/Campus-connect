import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LayoutDashboard, Building2, GraduationCap, FileText, Users,
    Settings, LogOut, Menu, X, ChevronRight
} from 'lucide-react';
import { cn } from '../../lib/utils';

const Sidebar = ({ userRole = 'student', currentPage, onNavigate, onLogout, isOpen, onClose }) => {
    const menuItems = {
        student: [
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'browse', label: 'Browse Internships', icon: FileText },
            { id: 'applications', label: 'My Applications', icon: Users },
            { id: 'profile', label: 'Profile', icon: GraduationCap },
            { id: 'settings', label: 'Settings', icon: Settings },
        ],
        company: [
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'internships', label: 'My Internships', icon: FileText },
            { id: 'students', label: 'Student Applications', icon: Users },
            { id: 'recommended', label: 'Recommended Students', icon: GraduationCap },
            { id: 'settings', label: 'Settings', icon: Settings },
        ],
        admin: [
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'students', label: 'Monitor Students', icon: GraduationCap },
            { id: 'companies', label: 'Monitor Companies', icon: Building2 },
            { id: 'analytics', label: 'Analytics', icon: LayoutDashboard },
        ],
    };

    const items = menuItems[userRole] || menuItems.student;

    const sidebarContent = (
        <div className="flex flex-col h-full bg-white border-r border-gray-200">
            {/* Logo */}
            <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
                            <GraduationCap className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="font-bold text-lg text-gray-900">PlacementHub</h1>
                            <p className="text-xs text-gray-500 capitalize">{userRole} Portal</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="lg:hidden">
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                {items.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => {
                            onNavigate(item.id);
                            onClose();
                        }}
                        className={cn(
                            "w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-150",
                            currentPage === item.id
                                ? "bg-primary-600 text-white shadow-sm"
                                : "text-gray-600 hover:bg-gray-50"
                        )}
                    >
                        <item.icon className="w-5 h-5" />
                        <span className="font-medium">{item.label}</span>
                        {currentPage === item.id && (
                            <ChevronRight className="w-4 h-4 ml-auto" />
                        )}
                    </button>
                ))}
            </nav>

            {/* Logout */}
            <div className="p-4 border-t border-gray-200">
                <button
                    onClick={onLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg transition-all"
                >
                    <LogOut className="w-5 h-5" />
                    <span className="font-medium">Logout</span>
                </button>
            </div>
        </div>
    );

    return (
        <>
            {/* Desktop Sidebar */}
            <aside className="hidden lg:block w-64 h-screen sticky top-0">
                {sidebarContent}
            </aside>

            {/* Mobile Sidebar */}
            <AnimatePresence>
                {isOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={onClose}
                            className="lg:hidden fixed inset-0 bg-black/30 z-40"
                        />
                        <motion.aside
                            initial={{ x: -300 }}
                            animate={{ x: 0 }}
                            exit={{ x: -300 }}
                            transition={{ duration: 0.2 }}
                            className="lg:hidden fixed left-0 top-0 bottom-0 w-64 z-50"
                        >
                            {sidebarContent}
                        </motion.aside>
                    </>
                )}
            </AnimatePresence>
        </>
    );
};

export default Sidebar;
