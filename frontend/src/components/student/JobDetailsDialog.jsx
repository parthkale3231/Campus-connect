import React from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter
} from "../ui/dialog";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { MapPin, Clock, DollarSign, Briefcase, Calendar, CheckCircle, Loader2 } from 'lucide-react';

const JobDetailsDialog = ({ isOpen, onClose, job, onApply, applyingId, isApplied }) => {
    if (!job) return null;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <div className="flex justify-between items-start gap-4">
                        <div>
                            <DialogTitle className="text-2xl font-bold text-gray-900">{job.jobTitle}</DialogTitle>
                            <DialogDescription className="text-gray-600 mt-1 flex items-center gap-2">
                                <Briefcase className="w-4 h-4" />
                                {job.company?.companyName || 'Company Name'}
                            </DialogDescription>
                        </div>
                        {job.match && (
                            <Badge variant="secondary" className="bg-green-100 text-green-800 text-sm px-3 py-1">
                                {job.match}% Match
                            </Badge>
                        )}
                    </div>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    {/* Key Details */}
                    <div className="flex flex-wrap gap-4 text-sm text-gray-600 bg-gray-50 p-4 rounded-lg">
                        <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4" />
                            {job.location || 'Remote'}
                        </div>
                        <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4" />
                            {job.duration || 'Flexible'}
                        </div>
                        <div className="flex items-center gap-2">
                            <DollarSign className="w-4 h-4" />
                            {job.salary ? `₹${job.salary}` : (job.stipend ? `₹${job.stipend}` : 'Unpaid')}
                        </div>
                        <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4" />
                            Apply by {job.deadline ? new Date(job.deadline).toLocaleDateString() : 'N/A'}
                        </div>
                    </div>

                    {/* Description */}
                    <div className="space-y-2">
                        <h3 className="font-semibold text-gray-900">About the Role</h3>
                        <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">
                            {job.jobDescription || "No description provided."}
                        </p>
                    </div>

                    {/* Skills */}
                    <div className="space-y-2">
                        <h3 className="font-semibold text-gray-900">Required Skills</h3>
                        <div className="flex flex-wrap gap-2">
                            {(job.skillsRequired || []).map((skill, i) => (
                                <Badge key={i} variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                                    {skill}
                                </Badge>
                            ))}
                        </div>
                    </div>

                    {/* Responsibilities (Mocked if not in DB schema yet, or standard list) */}
                    {job.responsibilities && (
                        <div className="space-y-2">
                            <h3 className="font-semibold text-gray-900">Responsibilities</h3>
                            <ul className="list-disc list-inside text-gray-600 space-y-1">
                                {Array.isArray(job.responsibilities)
                                    ? job.responsibilities.map((r, i) => <li key={i}>{r}</li>)
                                    : job.responsibilities.split('\n').map((r, i) => <li key={i}>{r}</li>)
                                }
                            </ul>
                        </div>
                    )}
                </div>

                <DialogFooter className="border-t pt-4">
                    <Button variant="outline" onClick={onClose}>Close</Button>
                    {isApplied ? (
                        <Button disabled className="bg-green-100 text-green-700 hover:bg-green-200 border-green-200">
                            <CheckCircle className="w-4 h-4 mr-2" /> Applied
                        </Button>
                    ) : (
                        <Button
                            onClick={() => onApply(job._id)}
                            disabled={applyingId === job._id}
                            className="bg-slate-800 hover:bg-slate-900 text-white"
                        >
                            {applyingId === job._id ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : "Apply Now"}
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default JobDetailsDialog;
