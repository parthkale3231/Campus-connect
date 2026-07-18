
import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { adminService } from '../../../lib/services/adminService';

const AdminAnalytics = () => {
    const [loading, setLoading] = useState(true);
    const [analytics, setAnalytics] = useState({
        branchwisePlacements: [],
        topHiringCompanies: [],
        salaryStats: { highestPackage: 0, averagePackage: 0, totalOffers: 0 },
        yearlyTrends: []
    });
    const [stats, setStats] = useState({
        overview: {
            totalCompanies: 0,
            activeJobs: 0
        }
    });

    const fetchAnalytics = async () => {
        try {
            setLoading(true);
            const [analyticsRes, statsRes] = await Promise.all([
                adminService.getAnalytics(),
                adminService.getStats()
            ]);

            if (analyticsRes.status === 'success') {
                setAnalytics(analyticsRes.data);
            }
            if (statsRes.status === 'success') {
                setStats(statsRes.data);
            }
        } catch (error) {
            console.error("Failed to fetch analytics", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAnalytics();
    }, []);

    // Transform Data
    const formattedBranchData = analytics.branchwisePlacements.map(item => ({
        name: item._id,
        placed: item.count
    }));

    const formattedTrends = analytics.yearlyTrends.map(item => ({
        year: item._id.toString(),
        placed: item.placed,
        offers: item.placed // Simplified for now, offers usually > placed
    }));

    // If no trends data, show empty year to prevent chart crash
    if (formattedTrends.length === 0) {
        formattedTrends.push({ year: new Date().getFullYear().toString(), placed: 0, offers: 0 });
    }

    if (loading) return <div className="p-6 text-center">Loading analytics...</div>;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Analytics & Reports</h1>
                <p className="text-gray-600">Visualize placement trends and performance.</p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Placement Trends (Yearly)</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={formattedTrends}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="year" />
                                <YAxis />
                                <Tooltip />
                                <Line type="monotone" dataKey="placed" stroke="#2563eb" strokeWidth={2} name="Students Placed" />
                            </LineChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Placement % by Branch</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {formattedBranchData.length > 0 ? (
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={formattedBranchData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="name" />
                                    <YAxis />
                                    <Tooltip />
                                    <Bar dataKey="placed" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Placed Students" />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-[300px] flex items-center justify-center text-gray-400">No placements yet</div>
                        )}
                    </CardContent>
                </Card>
            </div>

            <div className="grid md:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="p-6">
                        <p className="text-sm text-gray-500">Highest Package</p>
                        <p className="text-2xl font-bold text-gray-900">
                            {analytics.salaryStats.highestPackage ? `₹${(analytics.salaryStats.highestPackage / 100000).toFixed(1)} LPA` : 'N/A'}
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-6">
                        <p className="text-sm text-gray-500">Average Package</p>
                        <p className="text-2xl font-bold text-gray-900">
                            {analytics.salaryStats.averagePackage ? `₹${(analytics.salaryStats.averagePackage / 100000).toFixed(1)} LPA` : 'N/A'}
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-6">
                        <p className="text-sm text-gray-500">Total Companies</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.overview?.totalCompanies || 0}</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-6">
                        <p className="text-sm text-gray-500">Active Offers</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.overview?.activeJobs || 0}</p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default AdminAnalytics;
