import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Button } from '../../ui/button';
import { Users, Briefcase, CheckCircle, TrendingUp, Building2, MapPin, Award, Plus, Target, Loader2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import api from '../../../lib/api';

const CompanyDashboard = ({ user, onNavigate }) => {
    const [loading, setLoading] = useState(true);
    const [company, setCompany] = useState(user || null);
    const [stats, setStats] = useState({
        activeInternships: 0,
        totalApplications: 0,
        shortlisted: 0,
        hires: 0
    });
    const [chartData, setChartData] = useState({
        applicationsByRole: [],
        statusDistribution: []
    });

    useEffect(() => {
        const loadDashboardData = async () => {
            try {
                // Fetch Profile if not passed or to refresh
                const profileReq = api.get('/company/profile');
                const jobsReq = api.get('/company/jobs');
                const appsReq = api.get('/company/applications');

                const [profileRes, jobsRes, appsRes] = await Promise.all([profileReq, jobsReq, appsReq]);

                // Update Company Info
                const companyData = profileRes.company || profileRes.data?.company || user;
                setCompany(companyData);

                // Process Jobs
                const jobs = jobsRes.jobs || jobsRes.data?.jobs || [];
                const activeJobs = jobs.filter(j => j.status === 'Active' || new Date(j.applicationDeadline) > new Date()).length;
                const closedJobs = jobs.length - activeJobs;

                // Process Applications
                const apps = appsRes.applications || appsRes.data?.applications || [];
                const shortlisted = apps.filter(a => a.status === 'shortlisted' || a.status === 'Shortlisted').length;
                const selected = apps.filter(a => a.status === 'selected' || a.status === 'Selected').length;

                setStats({
                    activeInternships: activeJobs,
                    totalApplications: apps.length,
                    shortlisted: shortlisted,
                    hires: selected
                });

                // Prepare Chart Data: Applications by Role (Top 5)
                const roleStats = {};
                apps.forEach(app => {
                    const title = app.jobOffer?.jobTitle || 'Unknown';
                    roleStats[title] = (roleStats[title] || 0) + 1;
                });

                const applicationsByRole = Object.keys(roleStats).map(key => ({
                    name: key.length > 15 ? key.slice(0, 15) + '...' : key,
                    applications: roleStats[key]
                })).slice(0, 5);

                const statusDistribution = [
                    { name: 'Active', value: activeJobs, color: '#3b82f6' },
                    { name: 'Closed', value: closedJobs, color: '#9ca3af' }
                ].filter(item => item.value > 0);

                setChartData({
                    applicationsByRole,
                    statusDistribution
                });

            } catch (error) {
                console.error("Dashboard data load failed:", error);
            } finally {
                setLoading(false);
            }
        };

        loadDashboardData();
    }, [user]);

    if (loading) {
        return (
            <div className="flex h-96 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
            </div>
        );
    }

    if (!company) return <div>Failed to load dashboard.</div>;

    const displayStats = [
        { title: 'Posted Internships', value: stats.activeInternships, icon: Briefcase, color: 'text-blue-600', bg: 'bg-blue-50', change: 'Active listings' },
        { title: 'Total Applications', value: stats.totalApplications, icon: Users, color: 'text-purple-600', bg: 'bg-purple-50', change: 'Received' },
        { title: 'Shortlisted', value: stats.shortlisted, icon: TrendingUp, color: 'text-amber-600', bg: 'bg-amber-50', change: 'Under review' },
        { title: 'Total Hires', value: stats.hires, icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50', change: 'Selected candidates' },
    ];

    return (
        <div className="space-y-6">
            {/* Company Header */}
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Welcome, {company.companyName}</h1>
                    <p className="text-gray-600 mt-1">Manage your internships and find the best candidates</p>
                </div>
                <Button onClick={() => onNavigate('internships')}>
                    <Plus className="w-4 h-4 mr-2" />
                    Post New Internship
                </Button>
            </div>

            {/* Company Details Card */}
            <Card className="bg-gradient-to-r from-primary-600 to-primary-700 text-white">
                <CardContent className="p-6">
                    <div className="grid md:grid-cols-4 gap-6">
                        <div className="flex items-center gap-3">
                            <Building2 className="w-10 h-10" />
                            <div>
                                <p className="text-sm text-blue-100">Company</p>
                                <p className="font-semibold text-lg">{company.companyName}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <MapPin className="w-8 h-8" />
                            <div>
                                <p className="text-sm text-blue-100">Location</p>
                                <p className="font-medium">{company.headOfficeLocation || 'Not set'}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <Users className="w-8 h-8" />
                            <div>
                                <p className="text-sm text-blue-100">Website</p>
                                <p className="font-medium">{company.websiteURL || 'Not set'}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <Award className="w-8 h-8" />
                            <div>
                                <p className="text-sm text-blue-100">Industry</p>
                                <p className="font-medium">{company.industry || 'Tech'}</p>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {displayStats.map((stat, index) => (
                    <Card key={index}>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <div className={`w-12 h-12 rounded-lg ${stat.bg} flex items-center justify-center`}>
                                    <stat.icon className={`w-6 h-6 ${stat.color}`} />
                                </div>
                            </div>
                            <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                            <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                            <p className="text-xs text-gray-500 mt-1">{stat.change}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Charts */}
            <div className="grid md:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Applications by Role</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {chartData.applicationsByRole.length > 0 ? (
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={chartData.applicationsByRole}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                                    <YAxis />
                                    <Tooltip />
                                    <Bar dataKey="applications" fill="#4f46e5" radius={[8, 8, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-[300px] flex items-center justify-center text-gray-400">
                                No application data yet
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Job Status Distribution</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {chartData.statusDistribution.length > 0 ? (
                            <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                    <Pie
                                        data={chartData.statusDistribution}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={(entry) => `${entry.name}: ${entry.value}`}
                                        outerRadius={80}
                                        fill="#8884d8"
                                        dataKey="value"
                                    >
                                        {chartData.statusDistribution.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-[300px] flex items-center justify-center text-gray-400">
                                No job data yet
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default CompanyDashboard;
