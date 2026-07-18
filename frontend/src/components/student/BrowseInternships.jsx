import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../../lib/api';
import {
    Target, MapPin, Clock, DollarSign, Filter, Loader2, CheckCircle, Briefcase, Zap, Search
} from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import JobDetailsDialog from './JobDetailsDialog';

const BrowseInternships = () => {
    const [viewMode, setViewMode] = useState('all'); // Show all jobs by default
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);

    const [applyingId, setApplyingId] = useState(null);
    const [error, setError] = useState('');
    const [searchQuery, setSearchQuery] = useState('');

    // Dialog State
    const [selectedJob, setSelectedJob] = useState(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    // Track applied jobs
    const [appliedJobIds, setAppliedJobIds] = useState(new Set());

    useEffect(() => {
        fetchJobs();
    }, [viewMode]);

    const fetchJobs = async () => {
        setLoading(true);
        setError('');
        try {
            // 1. Fetch Applications (to know what's applied)
            // Ideally we'd do this once or use context, but fetching here ensures freshness
            try {
                const appResponse = await api.get('/user/applications');
                const myApps = Array.isArray(appResponse?.applications) ? appResponse.applications : (Array.isArray(appResponse?.data?.applications) ? appResponse.data.applications : []);
                setAppliedJobIds(new Set(myApps.map(app => app.jobOffer?._id)));
            } catch (e) { /* console.warn("Could not fetch apps", e); */ }

            // 2. Fetch Jobs based on mode
            const endpoint = viewMode === 'recommended' ? '/user/jobs/recommended' : '/user/jobs';
            const response = await api.get(endpoint);

            // Handle different response structures if any
            // recommended might return { recommendedJobs: [...] } vs { jobs: [...] }
            let fetchedJobs = response?.jobs || response?.recommendedJobs || response?.data?.jobs || response?.data?.recommendedJobs || [];

            // If recommended returns empty (e.g. no profile data), fallback/warn?
            // For now, if empty and mode is recommended, maybe show a "Complete profile" prompt.

            const processedJobs = fetchedJobs.map(job => ({
                ...job,
                match: job.matchScore || null
            }));

            setJobs(processedJobs);
        } catch (err) {
            console.error(`Failed to fetch ${viewMode} jobs:`, err);
            // Some backends return 404 if no recommendations. Handle gracefully.
            if (viewMode === 'recommended') setJobs([]);
            else setError("Failed to load internships.");
        } finally {
            setLoading(false);
        }
    };

    const handleApply = async (jobId) => {
        if (!jobId) {
            alert('Invalid job ID');
            return;
        }

        setApplyingId(jobId);
        setError('');

        try {
            const response = await api.post('/user/applications', { jobOfferId: jobId });
            console.log('Application response:', response);

            if (response.status === 'success' || response.message) {
                alert(response.message || 'Application submitted successfully!');
                setAppliedJobIds(prev => new Set([...prev, jobId]));
            } else {
                throw new Error('Unexpected response format');
            }
        } catch (err) {
            console.error('Apply error:', err);
            const errorMsg = err.response?.data?.message || err.message || 'Failed to apply';
            setError(errorMsg);
            alert(`Error: ${errorMsg}`);
        } finally {
            setApplyingId(null);
        }
    };

    const openJobDetails = (job) => {
        setSelectedJob(job);
        setIsDialogOpen(true);
    };

    // Filter Logic
    const filteredJobs = jobs.filter(job =>
        job?.jobTitle?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job?.company?.companyName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job?.skillsRequired?.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">
                        {viewMode === 'recommended' ? 'Recommended for You' : 'Browse Internships'}
                    </h2>
                    <p className="text-slate-500">
                        {viewMode === 'recommended'
                            ? 'Opportunities matching your skills and profile.'
                            : 'Explore all available opportunities.'}
                    </p>
                </div>

                {/* Toggle View */}
                <div className="flex bg-white p-1 rounded-lg border shadow-sm">
                    <button
                        onClick={() => setViewMode('recommended')}
                        className={`px-4 py-2 text-sm font-medium rounded-md transition-all flex items-center gap-2 ${viewMode === 'recommended'
                            ? 'bg-blue-50 text-blue-700 shadow-sm'
                            : 'text-slate-500 hover:text-slate-700'
                            }`}
                    >
                        <Zap className="w-4 h-4" /> Recommended
                    </button>
                    <button
                        onClick={() => setViewMode('all')}
                        className={`px-4 py-2 text-sm font-medium rounded-md transition-all flex items-center gap-2 ${viewMode === 'all'
                            ? 'bg-blue-50 text-blue-700 shadow-sm'
                            : 'text-slate-500 hover:text-slate-700'
                            }`}
                    >
                        <Briefcase className="w-4 h-4" /> All Jobs
                    </button>
                </div>
            </div>

            {/* Search Bar */}
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                    type="text"
                    placeholder="Search by role, company, or skill..."
                    className="pl-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>

            {loading ? (
                <div className="flex justify-center p-12"><Loader2 className="animate-spin w-8 h-8 text-blue-600" /></div>
            ) : (
                <>
                    {(!filteredJobs || filteredJobs.length === 0) ? (
                        <div className="text-center p-12 bg-white rounded-xl border border-dashed text-slate-500">
                            <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Briefcase className="w-8 h-8 text-slate-400" />
                            </div>
                            <h3 className="text-lg font-medium text-slate-900">No jobs found</h3>
                            <p>Try adjusting your filters or checking back later.</p>
                            {viewMode === 'recommended' && (
                                <Button variant="link" onClick={() => setViewMode('all')} className="mt-2 text-blue-600">
                                    Browse All Jobs
                                </Button>
                            )}
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
                            {filteredJobs.map((job) => {
                                const isApplied = appliedJobIds.has(job._id);
                                return (
                                    <motion.div
                                        key={job._id}
                                        whileHover={{ y: -4 }}
                                        className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex flex-col h-full cursor-pointer hover:shadow-md transition-all"
                                        onClick={() => openJobDetails(job)}
                                    >
                                        <div className="flex items-start justify-between mb-3">
                                            <div className="flex-1">
                                                <h3 className="font-semibold text-slate-800 mb-1">{job.company?.companyName || 'Company'}</h3>
                                                <p className="text-sm text-slate-600 font-medium">{job.jobTitle}</p>
                                            </div>
                                            {job.match && (
                                                <div className="flex flex-col items-end">
                                                    <div className="flex items-center gap-1 text-green-600 mb-1">
                                                        <Target className="w-4 h-4" />
                                                        <span className="text-sm font-semibold">{job.match}%</span>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        <div className="space-y-2 mb-4 flex-1">
                                            <div className="flex items-center gap-2 text-sm text-slate-600">
                                                <MapPin className="w-4 h-4" />
                                                <span>{job.location || 'Remote'}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-sm text-slate-600">
                                                <DollarSign className="w-4 h-4" />
                                                <span>
                                                    {job.salary
                                                        ? `₹${job.salary}`
                                                        : (job.stipend ? `₹${job.stipend}` : 'Unpaid')}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap gap-1.5 mb-4">
                                            {Array.isArray(job.skillsRequired) && job.skillsRequired.slice(0, 3).map((skill) => (
                                                <span key={skill} className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs font-medium">
                                                    {skill}
                                                </span>
                                            ))}
                                            {(Array.isArray(job.skillsRequired) && job.skillsRequired.length > 3) && (
                                                <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">+{job.skillsRequired.length - 3}</span>
                                            )}
                                        </div>

                                        <div className="mt-auto">
                                            {isApplied ? (
                                                <Button disabled variant="outline" className="w-full bg-green-50 text-green-700 border-green-200">
                                                    <CheckCircle className="w-4 h-4 mr-2" /> Applied
                                                </Button>
                                            ) : (
                                                <Button
                                                    className="w-full bg-slate-700 hover:bg-slate-800"
                                                    onClick={(e) => {
                                                        e.stopPropagation(); // Don't open dialog
                                                        handleApply(job._id);
                                                    }}
                                                    disabled={applyingId === job._id}
                                                >
                                                    {applyingId === job._id ? <Loader2 className="w-4 h-4 animate-spin" /> : "Apply Now"}
                                                </Button>
                                            )}
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    )}
                </>
            )}

            <JobDetailsDialog
                isOpen={isDialogOpen}
                onClose={() => setIsDialogOpen(false)}
                job={selectedJob}
                onApply={handleApply}
                applyingId={applyingId}
                isApplied={selectedJob && appliedJobIds.has(selectedJob._id)}
            />
        </div>
    );
};

export default BrowseInternships;
