import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Button } from '../../ui/button';
import StatusBadge from '../../common/StatusBadge';
import { Eye, Users, MapPin, Clock, Loader2, Trash2 } from 'lucide-react';
import api from '../../../lib/api';

import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Textarea } from '../../ui/textarea';

// Initial state for new job
const initialJobState = {
    jobTitle: '',
    offerType: 'Internship',
    duration: '',
    stipend: '',
    workMode: 'Onsite',
    workLocation: '',
    minCGPA: 0,
    skills: '',
    jobDescription: '',
    numberOfOpenings: 1,
    department: 'Computer Science',
    applicationDeadline: ''
};

const ManageInternships = ({ onNavigate }) => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [isCreating, setIsCreating] = useState(false);
    const [currentJobId, setCurrentJobId] = useState(null);
    const [formData, setFormData] = useState(initialJobState);

    const fetchJobs = async () => {
        try {
            const response = await api.get('/company/jobs');
            if (response.jobs || response.data?.jobs) {
                setJobs(response.jobs || response.data.jobs);
            }
        } catch (error) {
            console.error("Error fetching jobs:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobs();
    }, []);

    const handleEditClick = (job) => {
        setIsEditing(true);
        setIsCreating(false);
        setCurrentJobId(job._id);

        // Populate form
        setFormData({
            jobTitle: job.jobTitle,
            offerType: job.offerType,
            duration: job.duration,
            stipend: job.compensation?.amount || 0,
            workMode: job.workMode,
            workLocation: job.workLocation,
            minCGPA: job.eligibilityCriteria?.minimumCGPA || 0,
            skills: job.requiredSkills?.join(', ') || '',
            jobDescription: job.jobDescription,
            numberOfOpenings: job.numberOfOpenings,
            department: job.department || 'Computer Science', // assuming field exists
            applicationDeadline: job.applicationDeadline ? new Date(job.applicationDeadline).toISOString().split('T')[0] : ''
        });
    };

    const handleCreateClick = () => {
        setIsCreating(true);
        setIsEditing(false);
        setFormData(initialJobState);
    };

    const handleDeleteClick = async (id) => {
        if (!window.confirm("Are you sure you want to delete this job?")) return;
        try {
            await api.delete(`/company/jobs/${id}`);
            fetchJobs();
        } catch (error) {
            console.error("Failed to delete job:", error);
            alert("Failed to delete job");
        }
    };

    const handleSubmit = async () => {
        try {
            // Construct payload
            const payload = {
                jobTitle: formData.jobTitle,
                jobDescription: formData.jobDescription,
                offerType: formData.offerType,
                duration: formData.duration,
                workMode: formData.workMode,
                workLocation: formData.workLocation,
                numberOfOpenings: parseInt(formData.numberOfOpenings),
                department: formData.department,
                applicationDeadline: formData.applicationDeadline || undefined,

                compensation: {
                    isPaid: parseFloat(formData.stipend) > 0,
                    amount: parseFloat(formData.stipend),
                    currency: 'INR'
                },

                requiredSkills: formData.skills.split(',').map(s => s.trim()).filter(s => s),

                eligibilityCriteria: {
                    minimumCGPA: parseFloat(formData.minCGPA),
                    allowedBranches: ['CSE', 'IT', 'AIDS', 'ENTC'], // Defaulting for now
                    allowedYears: ['TE', 'BE'],
                    maxBacklogs: 0
                }
            };

            if (isCreating) {
                await api.post('/company/jobs', payload);
                alert("Job posted successfully!");
            } else if (isEditing) {
                await api.put(`/company/jobs/${currentJobId}`, payload);
                alert("Job updated successfully!");
            }

            // Reset and refresh
            setIsCreating(false);
            setIsEditing(false);
            setCurrentJobId(null);
            fetchJobs();

        } catch (error) {
            console.error("Operation failed:", error);
            alert("Operation failed: " + (error.response?.data?.message || error.message));
        }
    };

    if (loading) return <div className="flex justify-center p-8"><Loader2 className="animate-spin text-primary-600" /></div>;

    // Form View (Create or Edit)
    if (isEditing || isCreating) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>{isCreating ? 'Post New Internship' : 'Edit Internship'}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <Label>Job Title</Label>
                            <Input
                                value={formData.jobTitle}
                                onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })}
                            />
                        </div>
                        <div>
                            <Label>Offer Type</Label>
                            <select
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                value={formData.offerType}
                                onChange={(e) => setFormData({ ...formData, offerType: e.target.value })}
                            >
                                <option value="Internship">Internship</option>
                                <option value="Full-Time">Full-Time</option>
                            </select>
                        </div>
                        <div>
                            <Label>Duration</Label>
                            <Input
                                placeholder="e.g. 6 months"
                                value={formData.duration}
                                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                            />
                        </div>
                        <div>
                            <Label>Stipend (₹)</Label>
                            <Input
                                type="number"
                                value={formData.stipend}
                                onChange={(e) => setFormData({ ...formData, stipend: e.target.value })}
                            />
                        </div>
                        <div>
                            <Label>Work Mode</Label>
                            <select
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                value={formData.workMode}
                                onChange={(e) => setFormData({ ...formData, workMode: e.target.value })}
                            >
                                <option value="Onsite">Onsite</option>
                                <option value="Remote">Remote</option>
                                <option value="Hybrid">Hybrid</option>
                            </select>
                        </div>
                        <div>
                            <Label>Location</Label>
                            <Input
                                value={formData.workLocation}
                                onChange={(e) => setFormData({ ...formData, workLocation: e.target.value })}
                            />
                        </div>
                        <div>
                            <Label>Department</Label>
                            <select
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                value={formData.department}
                                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                            >
                                <option value="Computer Science">Computer Science</option>
                                <option value="Information Technology">Information Technology</option>
                                <option value="Electronics">Electronics</option>
                                <option value="Any">Any</option>
                            </select>
                        </div>
                        <div>
                            <Label>Number of Openings</Label>
                            <Input
                                type="number"
                                value={formData.numberOfOpenings}
                                onChange={(e) => setFormData({ ...formData, numberOfOpenings: e.target.value })}
                            />
                        </div>
                        <div>
                            <Label>Min CGPA</Label>
                            <Input
                                type="number"
                                step="0.1"
                                value={formData.minCGPA}
                                onChange={(e) => setFormData({ ...formData, minCGPA: e.target.value })}
                            />
                        </div>
                        <div>
                            <Label>Deadline</Label>
                            <Input
                                type="date"
                                value={formData.applicationDeadline}
                                onChange={(e) => setFormData({ ...formData, applicationDeadline: e.target.value })}
                            />
                        </div>
                        <div className="col-span-2">
                            <Label>Required Skills (comma separated)</Label>
                            <Input
                                placeholder="React, Node.js, Python"
                                value={formData.skills}
                                onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                            />
                        </div>
                        <div className="col-span-2">
                            <Label>Description</Label>
                            <Textarea
                                className="min-h-[100px]"
                                value={formData.jobDescription}
                                onChange={(e) => setFormData({ ...formData, jobDescription: e.target.value })}
                            />
                        </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-4">
                        <Button variant="outline" onClick={() => { setIsEditing(false); setIsCreating(false); }}>Cancel</Button>
                        <Button onClick={handleSubmit}>{isCreating ? 'Post Job' : 'Update Job'}</Button>
                    </div>
                </CardContent>
            </Card>
        );
    }

    // List View
    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">My Internships</h1>
                    <p className="text-gray-600 mt-1">Manage your posted internship opportunities</p>
                </div>
                <Button onClick={handleCreateClick}>+ Create New</Button>
            </div>

            <div className="grid grid-cols-1 gap-4">
                {jobs.length === 0 ? <p className="text-center py-8 text-gray-500">No jobs posted yet.</p> : jobs.map((internship) => (
                    <Card key={internship._id}>
                        <CardHeader>
                            <div className="flex justify-between items-start">
                                <div>
                                    <CardTitle>{internship.jobTitle}</CardTitle>
                                    <p className="text-sm text-gray-600 mt-1">Posted on {internship.createdAt ? new Date(internship.createdAt).toLocaleDateString() : 'N/A'}</p>
                                </div>
                                <StatusBadge status={internship.status} />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="grid md:grid-cols-2 gap-4 mb-4">
                                <div className="space-y-2 text-sm">
                                    <div className="flex items-center gap-2 text-gray-600">
                                        <MapPin className="w-4 h-4" />
                                        <span>{internship.workLocation} • {internship.workMode}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-gray-600">
                                        <Clock className="w-4 h-4" />
                                        <span>{internship.duration}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-gray-600">
                                        <Users className="w-4 h-4" />
                                        <span>{internship.numberOfOpenings} openings</span>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-600">Total Applications:</span>
                                        <span className="font-semibold">{internship.totalApplications || 0}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-600">Shortlisted:</span>
                                        <span className="font-semibold text-amber-600">{internship.shortlistedCount || 0}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-600">Deadline:</span>
                                        <span className="font-semibold">{internship.applicationDeadline ? new Date(internship.applicationDeadline).toLocaleDateString() : 'N/A'}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                {/* Pass the job ID to onNavigate if needed, or handle viewing applications internally/via routing */}
                                <Button size="sm" variant="outline" onClick={() => onNavigate('students')}>
                                    <Eye className="w-4 h-4 mr-2" />
                                    View Applications
                                </Button>
                                <Button size="sm" variant="outline" onClick={() => handleEditClick(internship)}>Edit</Button>
                                <Button size="sm" variant="destructive" onClick={() => handleDeleteClick(internship._id)}>
                                    <Trash2 className="w-4 h-4" />
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
};

export default ManageInternships;
