import React from 'react';
import { Search, Bell, ChevronDown, Menu } from 'lucide-react';
import { Badge } from '../ui/badge';

const Navbar = ({ userRole = 'student', userName = 'User', onMenuClick }) => {
    return (
        <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
            <div className="px-4 lg:px-6 py-4">
                <div className="flex items-center justify-between gap-4">
                    {/* Left: Mobile Menu + Search */}
                    <div className="flex items-center gap-4 flex-1">
                        <button
                            onClick={onMenuClick}
                            className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            <Menu className="w-5 h-5 text-gray-600" />
                        </button>

                        <div className="relative hidden md:block flex-1 max-w-md">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search internships, companies..."
                                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-400 transition-all"
                            />
                        </div>
                    </div>

                    {/* Right: Notifications + Profile */}
                    <div className="flex items-center gap-3">
                        {/* Notifications */}
                        <button className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors">
                            <Bell className="w-5 h-5 text-gray-600" />
                            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                        </button>

                        {/*Profile Dropdown */}
                        <div className="flex items-center gap-3 pl-3 border-l border-gray-200">
                            <div className="text-right hidden sm:block">
                                <p className="text-sm font-medium text-gray-900">{userName}</p>
                                <p className="text-xs text-gray-500 capitalize">{userRole}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-10 h-10 bg-primary-600 text-white rounded-full flex items-center justify-center font-semibold">
                                    {userName.charAt(0)}
                                </div>
                                <ChevronDown className="w-4 h-4 text-gray-400 hidden sm:block" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Mobile Search */}
                <div className="md:hidden mt-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search..."
                            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-400"
                        />
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Navbar;
