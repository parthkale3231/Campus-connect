import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Badge } from '../../ui/badge';
import { Button } from '../../ui/button';
import { Search, Filter, Brain, Loader2, Zap, Briefcase, SlidersHorizontal, X, CheckSquare, Mail, Users, CheckCircle, Clock, ThumbsUp, Heart } from 'lucide-react';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter
} from "../../ui/dialog";
import api from '../../../lib/api';
import StudentProfileDialog from './StudentProfileDialog';
import InterviewDialog from './InterviewDialog';

const RecommendedStudents = () => {
    const [viewMode, setViewMode] = useState('recommended'); // 'recommended' or 'all'
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Search & Filter State
    const [showFilters, setShowFilters] = useState(false);
    const [filters, setFilters] = useState({
        minCPGA: '',
        department: '',
        year: '',
        skills: ''
    });

    // Job Context State
    const [activeJobs, setActiveJobs] = useState([]);
    const [selectedJobFilter, setSelectedJobFilter] = useState('All'); // 'All' or job._id

    // Bulk Invite State
    const [selectedStudentIds, setSelectedStudentIds] = useState([]);
    const [isBulkMode, setIsBulkMode] = useState(false);
    const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);
    const [selectedJobIdForInvite, setSelectedJobIdForInvite] = useState('');
    const [inviteLoading, setInviteLoading] = useState(false);

    // Dialog State
    const [selectedStudentId, setSelectedStudentId] = useState(null);
    const [isProfileDialogOpen, setIsProfileDialogOpen] = useState(false);

    // Direct Action State
    const [isInterviewDialogOpen, setIsInterviewDialogOpen] = useState(false);
    const [directActionStudentId, setDirectActionStudentId] = useState(null);

    useEffect(() => {
        fetchData();
        fetchActiveJobs();
    }, [viewMode]);

    const fetchData = async () => {
        setLoading(true);
        setError('');
        try {
            let response;
            if (viewMode === 'recommended') {
                response = await api.get('/company/students/recommended');
            } else {
                response = await api.post('/company/students/search', {});
            }

            let fetchedStudents = response.students || response.data?.students || [];
            setStudents(fetchedStudents);
        } catch (err) {
            console.error(`Failed to fetch ${viewMode} students:`, err);
            setStudents([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchActiveJobs = async () => {
        try {
            const response = await api.get('/company/jobs');
            const jobs = response.jobs || response.data?.jobs || [];
            setActiveJobs(jobs.filter(job => job.status === 'Active'));
        } catch (err) {
            console.error("Failed to fetch jobs:", err);
        }
    };

    const handleSearch = async () => {
        setLoading(true);
        try {
            const payload = {};
            if (filters.minCPGA) payload.minCGPA = filters.minCPGA;
            if (filters.department && filters.department !== 'Any') payload.department = filters.department;
            if (filters.year && filters.year !== 'Any') payload.year = filters.year;
            if (filters.skills) payload.skills = filters.skills.split(',').map(s => s.trim());

            const response = await api.post('/company/students/search', payload);
            setStudents(response.students || response.data?.students || []);
            if (viewMode === 'recommended') setViewMode('all');
        } catch (err) {
            console.error("Search failed:", err);
            setError("Search failed.");
        } finally {
            setLoading(false);
        }
    };

    const handleClearFilters = () => {
        setFilters({ minCPGA: '', department: '', year: '', skills: '' });
        fetchData();
    };

    const handleViewProfile = (studentId) => {
        setSelectedStudentId(studentId);
        setIsProfileDialogOpen(true);
    };

    // Bulk Actions
    const toggleSelection = (id) => {
        setSelectedStudentIds(prev =>
            prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]
        );
    };

    const toggleSelectAll = () => {
        if (selectedStudentIds.length === filteredStudents.length) {
            setSelectedStudentIds([]); // Deselect All
        } else {
            setSelectedStudentIds(filteredStudents.map(s => s._id)); // Select All Visible
        }
    };

    const handleBulkInvite = async () => {
        const jobId = selectedJobIdForInvite || (selectedJobFilter !== 'All' ? selectedJobFilter : '');

        if (!jobId) {
            alert('Please select a job to invite students to.');
            return;
        }
        setInviteLoading(true);
        try {
            await api.post('/company/students/bulk-invite', {
                studentIds: selectedStudentIds,
                jobOfferId: jobId
            });
            alert(`Success! ${selectedStudentIds.length} students have been invited.`);
            setIsInviteDialogOpen(false);
            setSelectedStudentIds([]);
            setIsBulkMode(false);
            setSelectedJobIdForInvite('');
        } catch (err) {
            console.error("Failed to bulk invite:", err);
            alert("Failed to send invites.");
        } finally {
            setInviteLoading(false);
        }
    };

    const handleBulkShortlist = async () => {
        const jobId = selectedJobFilter !== 'All' ? selectedJobFilter : '';
        if (!jobId) {
            alert('Please select a Job Context (from the cards above) to shortlist for.');
            return;
        }

        if (!confirm(`Confirm shortlisting ${selectedStudentIds.length} candidates for this job?`)) return;

        setInviteLoading(true);
        try {
            await api.post('/company/applications/bulk-direct-action', {
                studentIds: selectedStudentIds,
                jobOfferId: jobId,
                status: 'Shortlisted'
            });
            alert(`Success! ${selectedStudentIds.length} candidates shortlisted.`);
            setSelectedStudentIds([]);
            setIsBulkMode(false);
        } catch (err) {
            console.error("Failed to bulk shortlist:", err);
            alert("Failed to shortlist candidates.");
        } finally {
            setInviteLoading(false);
        }
    };

    // Direct Actions (Hire/Reject/Schedule)
    const handleDirectAction = async (studentId, status, interviewDetails = null) => {
        // We MUST have a job context
        const jobId = selectedJobFilter !== 'All' ? selectedJobFilter : '';

        if (!jobId) {
            alert("Please select a specific Job Context (from the cards above) to perform this action.");
            setSelectedJobFilter(activeJobs[0]?._id || 'All'); // Hint to user
            return;
        }

        // if (!confirm(`Are you sure you want to mark this candidate as ${status} for the selected job?`)) return; 
        // Quick "Like" shouldn't confirm every time maybe? But let's keep it safe.
        // Actually for "Like" (Shortlist) maybe no confirm is better UX?
        // Let's keep confirm for now for safety.

        try {
            await api.post('/company/applications/direct-action', {
                studentId,
                jobOfferId: jobId,
                status,
                interviewDetails
            });
            alert(`Action Successful! Candidate marked as ${status}.`);
        } catch (err) {
            console.error("Direct Action failed:", err);
            alert("Failed to update candidate status.");
        }
    };

    const openDirectSchedule = (studentId) => {
        const jobId = selectedJobFilter !== 'All' ? selectedJobFilter : '';
        if (!jobId) {
            alert("Please select a specific Job Context (from the cards above) to schedule an interview.");
            return;
        }
        setDirectActionStudentId(studentId);
        setIsInterviewDialogOpen(true);
    };

    // Custom submit for interview dialog
    const handleInterviewSubmit = async (formData) => {
        await handleDirectAction(directActionStudentId, 'Interview Scheduled', formData);
    };

    // Filter Logic
    const filteredStudents = students.filter(student => {
        if (selectedJobFilter === 'All') return true;
        if (viewMode === 'recommended' && student.recommendedFor) {
            const selectedJob = activeJobs.find(j => j._id === selectedJobFilter);
            if (selectedJob && student.recommendedFor === selectedJob.jobTitle) {
                return true;
            }
            return false;
        }
        return true;
    });

    // Count stats for cards
    const jobStats = activeJobs.map(job => {
        if (viewMode === 'all') return { ...job, count: 0 };
        const count = students.filter(s => s.recommendedFor === job.jobTitle).length;
        return { ...job, count };
    });


    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Candidate Discovery</h1>
                    <p className="text-gray-600">Find and directly Manage candidates.</p>
                </div>
                <div className="flex gap-2">
                    <Button
                        variant={isBulkMode ? "secondary" : "outline"}
                        onClick={() => {
                            setIsBulkMode(!isBulkMode);
                            setSelectedStudentIds([]);
                        }}
                    >
                        <CheckSquare className="w-4 h-4 mr-2" />
                        {isBulkMode ? "Cancel Selection" : "Bulk Actions"}
                    </Button>

                    {isBulkMode && (
                        <>
                            {/* Select All Button */}
                            <Button variant="ghost" onClick={toggleSelectAll}>
                                {selectedStudentIds.length === filteredStudents.length ? "Deselect All" : "Select All"}
                            </Button>

                            {selectedStudentIds.length > 0 && (
                                <>
                                    <Button
                                        onClick={handleBulkShortlist}
                                        className="bg-amber-600 hover:bg-amber-700 text-white"
                                        disabled={inviteLoading}
                                    >
                                        <ThumbsUp className="w-4 h-4 mr-2" />
                                        Shortlist ({selectedStudentIds.length})
                                    </Button>
                                    <Button
                                        onClick={() => setIsInviteDialogOpen(true)}
                                        disabled={inviteLoading}
                                    >
                                        <Mail className="w-4 h-4 mr-2" />
                                        Invite ({selectedStudentIds.length})
                                    </Button>
                                </>
                            )}
                        </>
                    )}
                </div>
            </div>

            {/* View Toggles */}
            <div className="flex items-center justify-between">
                <div className="flex gap-2 bg-gray-100 p-1 rounded-lg w-fit">
                    <button
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${viewMode === 'recommended' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                        onClick={() => {
                            setViewMode('recommended');
                            setSelectedJobFilter('All');
                        }}
                    >
                        <div className="flex items-center gap-2">
                            <Brain className="w-4 h-4" />
                            AI Recommended
                        </div>
                    </button>
                    <button
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${viewMode === 'all' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                        onClick={() => {
                            setViewMode('all');
                            setSelectedJobFilter('All');
                        }}
                    >
                        <div className="flex items-center gap-2">
                            <Users className="w-4 h-4" />
                            Browse All Students
                        </div>
                    </button>
                </div>
            </div>

            {/* Job Context Cards (Only helpful in Recommended Mode mostly) */}
            {viewMode === 'recommended' && (
                <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                    <Card
                        className={`min-w-[200px] cursor-pointer transition-all hover:shadow-md ${selectedJobFilter === 'All' ? 'ring-2 ring-blue-600 bg-blue-50' : ''}`}
                        onClick={() => setSelectedJobFilter('All')}
                    >
                        <CardHeader className="p-4">
                            <CardTitle className="text-sm font-medium text-gray-500">All Recommendations</CardTitle>
                            <div className="mt-2 flex items-baseline gap-2">
                                <span className="text-2xl font-bold">{students.length}</span>
                                <span className="text-xs text-gray-500">Total</span>
                            </div>
                        </CardHeader>
                    </Card>

                    {jobStats.map(job => (
                        <Card
                            key={job._id}
                            className={`min-w-[240px] cursor-pointer transition-all hover:shadow-md ${selectedJobFilter === job._id ? 'ring-2 ring-blue-600 bg-blue-50' : ''}`}
                            onClick={() => setSelectedJobFilter(job._id)}
                        >
                            <CardContent className="p-4 space-y-3">
                                <div>
                                    <h3 className="font-semibold text-gray-900 truncate" title={job.jobTitle}>{job.jobTitle}</h3>
                                    <p className="text-xs text-gray-500">{job.department}</p>
                                </div>
                                <div className="flex items-center gap-1.5 text-sm" title="Recommended Candidates">
                                    <Zap className="w-4 h-4 text-amber-500" />
                                    <span className="font-medium">{job.count} matches</span>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            {/* Context Warning for Direct Actions */}
            {selectedJobFilter === 'All' && !isBulkMode && (
                <div className="bg-blue-50 text-blue-800 px-4 py-2 rounded-md text-sm flex items-center gap-2">
                    <Briefcase className="w-4 h-4" />
                    Select a Job Card above to enable Hire/Shortlist actions.
                </div>
            )}

            {/* Search Bar */}
            <div className="bg-white p-4 rounded-lg border shadow-sm space-y-4">
                <div className="flex gap-4 items-center">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                            type="text"
                            placeholder="Search by skill, name, or keywords..."
                            className="pl-9"
                            value={filters.skills}
                            onChange={(e) => setFilters({ ...filters, skills: e.target.value })}
                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                        />
                    </div>
                    <Button
                        variant={showFilters ? "secondary" : "outline"}
                        className="flex items-center gap-2"
                        onClick={() => setShowFilters(!showFilters)}
                    >
                        <SlidersHorizontal className="w-4 h-4" />
                        Filters
                    </Button>
                    <Button onClick={handleSearch}>Search</Button>
                </div>

                {/* Filters */}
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

            {loading ? (
                <div className="flex justify-center p-12"><Loader2 className="animate-spin w-8 h-8 text-blue-600" /></div>
            ) : (
                <div className="grid gap-4">
                    {filteredStudents.length === 0 ? (
                        <div className="text-center p-8 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                            <Brain className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                            <h3 className="text-lg font-medium text-gray-900">No Candidates Found</h3>
                            <p className="text-gray-500">Try adjusting your filters or switching views.</p>
                        </div>
                    ) : filteredStudents.map((student) => (
                        <Card key={student._id} className={`hover:shadow-md transition-shadow border-l-4 ${selectedStudentIds.includes(student._id) ? 'border-l-blue-700 bg-blue-50' : (student.matchScore ? 'border-l-green-500' : 'border-l-gray-300')}`}>
                            <CardContent className="p-6">
                                <div className="flex items-center gap-4">
                                    {isBulkMode && (
                                        <input
                                            type="checkbox"
                                            className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                            checked={selectedStudentIds.includes(student._id)}
                                            onChange={() => toggleSelection(student._id)}
                                        />
                                    )}
                                    <div className="flex-1 flex flex-col md:flex-row gap-6 justify-between">
                                        <div className="flex gap-4">
                                            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-xl uppercase relative">
                                                {student.fullName?.charAt(0) || 'S'}
                                            </div>
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2">
                                                    <h3 className="font-bold text-lg text-gray-900">{student.fullName}</h3>
                                                    {student.matchScore && (
                                                        <Badge className="bg-green-100 text-green-700 border-green-200">
                                                            <Zap className="w-3 h-3 mr-1 fill-green-700" />
                                                            {Math.round(student.matchScore)}% Match
                                                        </Badge>
                                                    )}
                                                </div>
                                                <p className="text-gray-600">{student.department || 'Engineering'} • {student.year || 'Student'}</p>
                                                {student.matchAnalysis?.summary && (
                                                    <p className="text-xs text-green-600 italic">"Good fit for {student.recommendedFor}"</p>
                                                )}
                                                <div className="flex gap-4 text-sm text-gray-500 mt-1">
                                                    <span>CGPA: <b>{student.academicDetails?.currentDegree?.currentCGPA || 'N/A'}</b></span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-col gap-2 min-w-[240px]">
                                            <div className="flex flex-wrap gap-2">
                                                {(student.skillsAndInterests?.technicalSkills?.programmingLanguages || []).slice(0, 3).map((skill, idx) => (
                                                    <Badge key={`lang-${idx}`} variant="secondary" className="text-xs">
                                                        {skill}
                                                    </Badge>
                                                ))}
                                            </div>

                                            {/* Action Buttons */}
                                            <div className="mt-auto pt-2 grid grid-cols-2 gap-2">
                                                <Button size="sm" variant="outline" className="w-full col-span-2" onClick={() => handleViewProfile(student._id)}>Profile</Button>

                                                {!isBulkMode && selectedJobFilter !== 'All' && (
                                                    <>
                                                        <Button size="sm" className="bg-amber-100 text-amber-700 hover:bg-amber-200 border-amber-200" onClick={() => handleDirectAction(student._id, 'Shortlisted')}>
                                                            <ThumbsUp className="w-3 h-3 mr-1" /> Shortlist
                                                        </Button>
                                                        <Button size="sm" className="bg-purple-100 text-purple-700 hover:bg-purple-200 border-purple-200" onClick={() => openDirectSchedule(student._id)}>
                                                            <Clock className="w-3 h-3 mr-1" /> Meet
                                                        </Button>
                                                    </>
                                                )}

                                                {/* "Like" Button Shortcut if Job Selected but user wants single click? 
                                                     User said "Shortlist option like button". I used ThumbsUp above. 
                                                     Maybe a small icon button next to profile?
                                                  */}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            {/* Profile Dialog */}
            <StudentProfileDialog
                isOpen={isProfileDialogOpen}
                onClose={() => setIsProfileDialogOpen(false)}
                studentId={selectedStudentId}
            />

            {/* Invite Dialog */}
            <Dialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Invite Candidates</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <Label>Select Job to Invite For</Label>
                        <select
                            className="w-full px-3 py-2 border rounded-md"
                            value={selectedJobIdForInvite || (selectedJobFilter !== 'All' ? selectedJobFilter : '')}
                            onChange={(e) => setSelectedJobIdForInvite(e.target.value)}
                            disabled={selectedJobFilter !== 'All'} // If filtered by job, force that job
                        >
                            <option value="">Select a Job...</option>
                            {activeJobs.map(job => (
                                <option key={job._id} value={job._id}>{job.jobTitle}</option>
                            ))}
                        </select>
                        <p className="text-sm text-gray-500">
                            Inviting {selectedStudentIds.length} candidate(s). They will receive a notification to apply for this job.
                        </p>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsInviteDialogOpen(false)}>Cancel</Button>
                        <Button onClick={handleBulkInvite} disabled={inviteLoading}>
                            {inviteLoading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                            Send Invites
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <InterviewDialog
                isOpen={isInterviewDialogOpen}
                onClose={() => setIsInterviewDialogOpen(false)}
                onSubmit={handleInterviewSubmit}
            />
        </div>
    );
};

export default RecommendedStudents;
