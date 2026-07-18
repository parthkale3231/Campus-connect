import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../ui/card';
import { Badge } from '../../ui/badge';
import StatusBadge from '../../common/StatusBadge';
import { Button } from '../../ui/button';
import { Eye, Filter, Loader2, Search, CheckSquare, XSquare, Briefcase, Users, CheckCircle, SlidersHorizontal, X } from 'lucide-react';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import api from '../../../lib/api';
import StudentProfileDialog from './StudentProfileDialog';
import InterviewDialog from './InterviewDialog';

const StudentApplications = () => {
    const [applications, setApplications] = useState([]);
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);

    // Filtering State
    const [selectedJobId, setSelectedJobId] = useState('All');
    const [statusFilter, setStatusFilter] = useState('All');
    const [searchTerm, setSearchTerm] = useState('');

    // Advanced Filters
    const [showFilters, setShowFilters] = useState(false);
    const [filters, setFilters] = useState({
        minCPGA: '',
        department: '',
        year: '',
    });

    // Bulk Action State
    const [selectedAppIds, setSelectedAppIds] = useState([]);
    const [isBulkMode, setIsBulkMode] = useState(false);

    // Dialog State
    const [selectedStudentId, setSelectedStudentId] = useState(null);
    const [isProfileDialogOpen, setIsProfileDialogOpen] = useState(false);
    const [selectedAppForInterview, setSelectedAppForInterview] = useState(null);
    const [isInterviewDialogOpen, setIsInterviewDialogOpen] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [appsRes, jobsRes] = await Promise.all([
                api.get('/company/applications'),
                api.get('/company/jobs')
            ]);

            const apps = appsRes.applications || appsRes.data?.applications || [];
            const allJobs = jobsRes.jobs || jobsRes.data?.jobs || [];

            setApplications(apps);
            setJobs(allJobs);
        } catch (error) {
            console.error("Failed to fetch data:", error);
        } finally {
            setLoading(false);
        }
    };

    // Derived Data
    const jobStats = jobs.map(job => {
        const jobApps = applications.filter(app => app.jobOffer?._id === job._id);
        return {
            ...job,
            totalApps: jobApps.length,
            shortlisted: jobApps.filter(app => ['shortlisted', 'interview scheduled'].includes(app.status?.toLowerCase())).length,
            hired: jobApps.filter(app => app.status?.toLowerCase() === 'selected').length
        };
    }).sort((a, b) => b.totalApps - a.totalApps);

    const filteredApplications = applications.filter(app => {
        // Job Filter
        if (selectedJobId !== 'All' && app.jobOffer?._id !== selectedJobId) return false;

        // Status Filter
        if (statusFilter !== 'All' && app.status?.toLowerCase() !== statusFilter.toLowerCase()) return false;

        // Search
        if (searchTerm) {
            const query = searchTerm.toLowerCase();
            const matches = (
                app.user?.fullName?.toLowerCase().includes(query) ||
                app.jobOffer?.jobTitle?.toLowerCase().includes(query)
            );
            if (!matches) return false;
        }

        // Advanced Filters
        if (filters.department && filters.department !== 'Any' && app.user?.department !== filters.department) return false;
        if (filters.year && filters.year !== 'Any' && app.user?.year !== filters.year) return false;
        if (filters.minCPGA) {
            const cgpa = parseFloat(app.user?.academicDetails?.currentDegree?.currentCGPA || 0);
            if (cgpa < parseFloat(filters.minCPGA)) return false;
        }

        return true;
    });

    // Bulk Actions
    const toggleSelection = (id) => {
        setSelectedAppIds(prev =>
            prev.includes(id) ? prev.filter(aid => aid !== id) : [...prev, id]
        );
    };

    const handleBulkUpdate = async (status) => {
        if (!confirm(`Are you sure you want to mark ${selectedAppIds.length} candidates as ${status}?`)) return;

        try {
            await api.post('/company/applications/bulk-update', {
                applicationIds: selectedAppIds,
                status: status
            });

            // Optimistic Update
            setApplications(prev => prev.map(app =>
                selectedAppIds.includes(app._id) ? { ...app, status: status } : app
            ));

            setSelectedAppIds([]);
            setIsBulkMode(false);
            alert(`Success! Updated ${selectedAppIds.length} applications.`);
        } catch (error) {
            console.error("Bulk update failed:", error);
            alert("Failed to update status.");
        }
    };

    // Single Actions
    const handleUpdateStatus = async (appId, newStatus) => {
        try {
            console.log(`[STATUS UPDATE] Updating app ${appId} to status: ${newStatus}`);
            const response = await api.put(`/company/applications/${appId}/status`, {
                status: newStatus
            });

            console.log('[STATUS UPDATE] Response:', response);

            // Optimistic update
            setApplications(prev => prev.map(app =>
                app._id === appId ? { ...app, status: newStatus, updatedAt: new Date().toISOString() } : app
            ));

            alert(`Successfully updated status to ${newStatus}`);
        } catch (error) {
            console.error("[STATUS UPDATE] Failed:", error);
            alert(`Failed to update status: ${error.response?.data?.message || error.message}`);
            // Refresh to get actual state
            fetchData();
        }
    };

    const handleClearFilters = () => {
        setFilters({ minCPGA: '', department: '', year: '' });
    };

    if (loading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin w-8 h-8 text-blue-600" /></div>;

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold text-gray-900">Application Management</h1>
                <p className="text-gray-600">Overview of all candidates grouped by Job Offer.</p>
            </div>

            {/* Job Stats Cards (Horizontal Scroll) */}
            <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                <Card
                    className={`min-w-[200px] cursor-pointer transition-all hover:shadow-md ${selectedJobId === 'All' ? 'ring-2 ring-blue-600 bg-blue-50' : ''}`}
                    onClick={() => setSelectedJobId('All')}
                >
                    <CardHeader className="p-4">
                        <CardTitle className="text-sm font-medium text-gray-500">All Jobs</CardTitle>
                        <div className="mt-2 flex items-baseline gap-2">
                            <span className="text-2xl font-bold">{applications.length}</span>
                            <span className="text-xs text-gray-500">Total Apps</span>
                        </div>
                    </CardHeader>
                </Card>

                {jobStats.map(job => (
                    <Card
                        key={job._id}
                        className={`min-w-[240px] cursor-pointer transition-all hover:shadow-md ${selectedJobId === job._id ? 'ring-2 ring-blue-600 bg-blue-50' : ''}`}
                        onClick={() => setSelectedJobId(job._id)}
                    >
                        <CardContent className="p-4 space-y-3">
                            <div>
                                <h3 className="font-semibold text-gray-900 truncate" title={job.jobTitle}>{job.jobTitle}</h3>
                                <p className="text-xs text-gray-500">{job.department} • {job.offerType}</p>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <div className="flex items-center gap-1.5" title="Total Applications">
                                    <Users className="w-4 h-4 text-blue-500" />
                                    <span className="font-medium">{job.totalApps}</span>
                                </div>
                                <div className="flex items-center gap-1.5" title="Shortlisted">
                                    <CheckSquare className="w-4 h-4 text-amber-500" />
                                    <span className="font-medium">{job.shortlisted}</span>
                                </div>
                                <div className="flex items-center gap-1.5" title="Hired">
                                    <CheckCircle className="w-4 h-4 text-green-500" />
                                    <span className="font-medium">{job.hired}</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Filters & Actions Bar */}
            <div className="bg-white p-4 rounded-lg border shadow-sm space-y-4">
                <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="flex-1 w-full md:w-auto relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                            placeholder="Search candidates or jobs..."
                            className="pl-9"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                        <select
                            className="px-3 py-2 border rounded-md text-sm bg-white"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="All">All Status</option>
                            <option value="Applied">Applied</option>
                            <option value="Shortlisted">Shortlisted</option>
                            <option value="Interview Scheduled">Interviewing</option>
                            <option value="Selected">Selected</option>
                            <option value="Rejected">Rejected</option>
                        </select>
                        <Button
                            variant={showFilters ? "secondary" : "outline"}
                            className="flex items-center gap-2"
                            onClick={() => setShowFilters(!showFilters)}
                        >
                            <SlidersHorizontal className="w-4 h-4" />
                            Filters
                        </Button>
                        <Button
                            variant={isBulkMode ? "secondary" : "outline"}
                            onClick={() => {
                                setIsBulkMode(!isBulkMode);
                                setSelectedAppIds([]);
                            }}
                        >
                            <CheckSquare className="w-4 h-4 mr-2" />
                            {isBulkMode ? "Cancel" : "Bulk Actions"}
                        </Button>
                    </div>
                </div>

                {/* Advanced Filters */}
                {showFilters && (
                    <div className="pt-4 border-t grid md:grid-cols-4 gap-4 animate-in slide-in-from-top-2">
                        <div>
                            <Label>Department</Label>
                            <select
                                className="w-full mt-1 px-3 py-2 border rounded-md text-sm"
                                value={filters.department}
                                onChange={(e) => setFilters({ ...filters, department: e.target.value })}
                            >
                                <option value="">Any Department</option>
                                <option value="Computer Science">Computer Science</option>
                                <option value="Information Technology">IT</option>
                                <option value="Electronics">Electronics</option>
                            </select>
                        </div>
                        <div>
                            <Label>Year</Label>
                            <select
                                className="w-full mt-1 px-3 py-2 border rounded-md text-sm"
                                value={filters.year}
                                onChange={(e) => setFilters({ ...filters, year: e.target.value })}
                            >
                                <option value="">Any Year</option>
                                <option value="TE">Third Year</option>
                                <option value="BE">Final Year</option>
                            </select>
                        </div>
                        <div>
                            <Label>Min CGPA</Label>
                            <Input
                                type="number" step="0.1" placeholder="e.g. 7.5"
                                value={filters.minCPGA}
                                onChange={(e) => setFilters({ ...filters, minCPGA: e.target.value })}
                            />
                        </div>
                        <div className="flex items-end">
                            <Button variant="ghost" className="text-red-600 w-full" onClick={handleClearFilters}>
                                <X className="w-4 h-4 mr-2" /> Clear All
                            </Button>
                        </div>
                    </div>
                )}
            </div>

            {/* Bulk Action Toolbar */}
            {isBulkMode && selectedAppIds.length > 0 && (
                <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg flex items-center justify-between animate-in slide-in-from-top-2">
                    <span className="font-medium text-blue-900">{selectedAppIds.length} candidate(s) selected</span>
                    <div className="flex gap-2">
                        <Button
                            className="bg-amber-600 hover:bg-amber-700 text-white"
                            onClick={() => handleBulkUpdate('Shortlisted')}
                        >
                            Shortlist Selected
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={() => handleBulkUpdate('Rejected')}
                        >
                            Reject Selected
                        </Button>
                    </div>
                </div>
            )}

            {/* Applications List */}
            <div className="grid gap-4">
                {filteredApplications.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                        <Briefcase className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                        No applications found matching criteria.
                    </div>
                ) : filteredApplications.map(app => {
                    const student = app.user || {};
                    const isSelected = selectedAppIds.includes(app._id);

                    return (
                        <Card key={app._id} className={`${isSelected ? 'border-l-4 border-l-blue-600 bg-blue-50/50' : ''}`}>
                            <CardContent className="p-5 flex flex-col md:flex-row gap-4 items-start md:items-center">
                                {isBulkMode && (
                                    <input
                                        type="checkbox"
                                        className="w-5 h-5 mt-1 md:mt-0 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                        checked={isSelected}
                                        onChange={() => toggleSelection(app._id)}
                                    />
                                )}

                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <h3 className="text-lg font-bold text-gray-900">{student.fullName}</h3>
                                        <span className="text-sm text-gray-500">•</span>
                                        <span className="text-sm font-medium text-gray-600">{app.jobOffer?.jobTitle}</span>
                                        <StatusBadge status={app.status} />
                                    </div>
                                    <div className="text-sm text-gray-600 flex flex-wrap gap-4">
                                        <span>CGPA: <span className="font-semibold text-gray-900">{student.academicDetails?.currentDegree?.currentCGPA || 'N/A'}</span></span>
                                        <span>Dept: {student.department}</span>
                                        <span>Year: {student.year}</span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 w-full md:w-auto">
                                    <Button size="sm" variant="outline" onClick={() => { setSelectedStudentId(student._id); setIsProfileDialogOpen(true); }}>
                                        <Eye className="w-4 h-4 md:mr-2" />
                                        <span className="hidden md:inline">Profile</span>
                                    </Button>

                                    {/* Action Buttons */}
                                    {!isBulkMode && (
                                        <>
                                            {(!app.status || ['applied', 'pending'].includes(app.status?.toLowerCase())) && (
                                                <Button size="sm" onClick={() => handleUpdateStatus(app._id, 'Shortlisted')}>Shortlist</Button>
                                            )}
                                            {app.status?.toLowerCase() === 'shortlisted' && (
                                                <Button size="sm" className="bg-purple-600 hover:bg-purple-700" onClick={() => { setSelectedAppForInterview(app._id); setIsInterviewDialogOpen(true); }}>
                                                    Schedule Interview
                                                </Button>
                                            )}
                                            {['shortlisted', 'interview scheduled'].includes(app.status?.toLowerCase()) && (
                                                <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white" onClick={() => handleUpdateStatus(app._id, 'Selected')}>Hire</Button>
                                            )}
                                            {app.status?.toLowerCase() !== 'rejected' && app.status?.toLowerCase() !== 'selected' && (
                                                <Button size="sm" variant="ghost" className="text-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => handleUpdateStatus(app._id, 'Rejected')}>
                                                    Reject
                                                </Button>
                                            )}
                                        </>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            {/* Dialogs */}
            <StudentProfileDialog
                isOpen={isProfileDialogOpen}
                onClose={() => setIsProfileDialogOpen(false)}
                studentId={selectedStudentId}
            />

            <InterviewDialog
                isOpen={isInterviewDialogOpen}
                onClose={() => setIsInterviewDialogOpen(false)}
                applicationId={selectedAppForInterview}
                onSuccess={fetchData}
            />
        </div>
    );
};

export default StudentApplications;
