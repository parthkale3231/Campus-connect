import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Button } from '../../ui/button';
import { Badge } from '../../ui/badge';
import { Users, Building2, Briefcase, TrendingUp, Activity, CheckCircle, XCircle, Eye, Download } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line } from 'recharts';
import { adminService } from '../../../lib/services/adminService';

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        totalStudents: 0,
        totalCompanies: 0,
        activeJobs: 0,
        totalApplications: 0,
        placedStudents: 0
    });
    const [analytics, setAnalytics] = useState({
        branchwisePlacements: [],
        topHiringCompanies: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            console.log('[FRONTEND] AdminDashboard Effect Running');
            try {
                setLoading(true);
                const [statsRes, analyticsRes] = await Promise.all([
                    adminService.getStats(),
                    adminService.getAnalytics()
                ]);

                console.log('[FRONTEND] Stats Response:', statsRes);

                if (statsRes.status === 'success') {
                    setStats(statsRes.data.overview);
                }
                if (analyticsRes.status === 'success') {
                    setAnalytics(analyticsRes.data);
                }
            } catch (error) {
                console.error("[FRONTEND] Failed to fetch dashboard data", error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    // Derived Placement Rate
    const placementRate = stats.totalStudents > 0
        ? ((stats.placedStudents / stats.totalStudents) * 100).toFixed(1)
        : 0;

    const statsCards = [
        { title: 'Total Students', value: stats.totalStudents, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
        { title: 'Companies', value: stats.totalCompanies, icon: Building2, color: 'text-purple-600', bg: 'bg-purple-50' },
        { title: 'Active Jobs', value: stats.activeJobs, icon: Briefcase, color: 'text-amber-600', bg: 'bg-amber-50' },
        { title: 'Total Applications', value: stats.totalApplications, icon: Activity, color: 'text-green-600', bg: 'bg-green-50' },
    ];

    // Branch-wise Chart Data Formatting
    const branchChartData = analytics.branchwisePlacements.map(item => ({
        branch: item._id,
        placed: item.count
    }));

    // Top Companies Chart Data Formatting
    const companyChartData = analytics.topHiringCompanies.map(item => ({
        name: item.companyName,
        hired: item.count
    }));

    if (loading) {
        return <div className="p-6 text-center">Loading dashboard...</div>;
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
                    <p className="text-gray-600 mt-1">Monitor and manage the entire internship platform</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline">
                        <Download className="w-4 h-4 mr-2" />
                        Export Report
                    </Button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {statsCards.map((stat, index) => (
                    <Card key={index} className="border-l-4" style={{ borderLeftColor: stat.color.replace('text-', '#') }}>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <div className={`w-12 h-12 rounded-lg ${stat.bg} flex items-center justify-center`}>
                                    <stat.icon className={`w-6 h-6 ${stat.color}`} />
                                </div>
                            </div>
                            <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                            <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Charts Row */}
            <div className="grid md:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Branch-wise Placements</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {branchChartData.length > 0 ? (
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={branchChartData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="branch" tick={{ fontSize: 11 }} />
                                    <YAxis />
                                    <Tooltip />
                                    <Bar dataKey="placed" fill="#3b82f6" name="Placed Students" />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-[240px] flex items-center justify-center text-gray-400">No placement data available</div>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Top Hiring Companies</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {companyChartData.length > 0 ? (
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={companyChartData} layout="vertical">
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis type="number" />
                                    <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 11 }} />
                                    <Tooltip />
                                    <Bar dataKey="hired" fill="#10b981" name="Hired Students" />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-[240px] flex items-center justify-center text-gray-400">No hiring data available</div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default AdminDashboard;
