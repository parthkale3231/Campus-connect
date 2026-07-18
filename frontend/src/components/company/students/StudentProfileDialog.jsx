import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "../../ui/dialog";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import { Loader2, Mail, Phone, MapPin, GraduationCap, Briefcase, Code, FileText, ExternalLink } from "lucide-react";
import api from '../../../lib/api';

const StudentProfileDialog = ({ studentId, isOpen, onClose }) => {
    const [student, setStudent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (isOpen && studentId) {
            setLoading(true);
            setError(null);
            const fetchStudent = async () => {
                try {
                    const response = await api.get(`/company/students/${studentId}`);
                    setStudent(response.student || response.data?.student);
                } catch (err) {
                    console.error("Failed to fetch student details:", err);
                    setError("Failed to load student profile.");
                } finally {
                    setLoading(false);
                }
            };
            fetchStudent();
        } else {
            setStudent(null);
        }
    }, [isOpen, studentId]);

    const handleClose = () => {
        setStudent(null);
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                {loading ? (
                    <div className="flex h-64 items-center justify-center">
                        <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
                    </div>
                ) : error ? (
                    <div className="flex h-64 flex-col items-center justify-center text-red-500">
                        <p>{error}</p>
                        <Button variant="outline" onClick={handleClose} className="mt-4">Close</Button>
                    </div>
                ) : student ? (
                    <>
                        <DialogHeader>
                            <div className="flex items-start gap-4">
                                <div className="h-16 w-16 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 text-2xl font-bold">
                                    {student.fullName?.charAt(0) || "S"}
                                </div>
                                <div>
                                    <DialogTitle className="text-2xl">{student.fullName}</DialogTitle>
                                    <DialogDescription className="text-base">
                                        {student.department} • {student.year} Year
                                    </DialogDescription>
                                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                                        <div className="flex items-center gap-1">
                                            <Mail className="h-3.5 w-3.5" />
                                            {student.email}
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <GraduationCap className="h-3.5 w-3.5" />
                                            Roll: {student.rollNumber}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </DialogHeader>

                        <div className="space-y-6 py-4">
                            {/* Academic Data */}
                            <div>
                                <h3 className="text-lg font-semibold flex items-center gap-2 mb-3">
                                    <GraduationCap className="h-5 w-5 text-gray-500" />
                                    Academic Information
                                </h3>
                                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-lg">
                                    <div>
                                        <label className="text-xs text-gray-500 uppercase">Current CGPA</label>
                                        <p className="font-semibold text-lg text-primary-700">{student.academicDetails?.currentDegree?.currentCGPA || "N/A"}</p>
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-500 uppercase">Backlogs</label>
                                        <p className="font-medium">{student.academicDetails?.currentDegree?.backlogCount || 0}</p>
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-500 uppercase">10th Score</label>
                                        <p className="font-medium">{student.academicDetails?.tenth?.percentage || "N/A"}%</p>
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-500 uppercase">12th Score</label>
                                        <p className="font-medium">{student.academicDetails?.twelfth?.percentage || "N/A"}%</p>
                                    </div>
                                </div>
                            </div>

                            {/* Skills */}
                            <div>
                                <h3 className="text-lg font-semibold flex items-center gap-2 mb-3">
                                    <Code className="h-5 w-5 text-gray-500" />
                                    Technical Skills
                                </h3>
                                <div className="space-y-3">
                                    {student.skillsAndInterests?.technicalSkills?.programmingLanguages?.length > 0 && (
                                        <div>
                                            <p className="text-sm text-gray-500 mb-1">Languages</p>
                                            <div className="flex flex-wrap gap-2">
                                                {student.skillsAndInterests.technicalSkills.programmingLanguages.map(skill => (
                                                    <Badge key={skill} variant="secondary">{skill}</Badge>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                    {student.skillsAndInterests?.technicalSkills?.frameworks?.length > 0 && (
                                        <div>
                                            <p className="text-sm text-gray-500 mb-1">Frameworks</p>
                                            <div className="flex flex-wrap gap-2">
                                                {student.skillsAndInterests.technicalSkills.frameworks.map(skill => (
                                                    <Badge key={skill} variant="secondary">{skill}</Badge>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Projects */}
                            {student.projectsAndExperience?.projects?.length > 0 && (
                                <div>
                                    <h3 className="text-lg font-semibold flex items-center gap-2 mb-3">
                                        <Briefcase className="h-5 w-5 text-gray-500" />
                                        Projects
                                    </h3>
                                    <div className="space-y-4">
                                        {student.projectsAndExperience.projects.map((project, idx) => (
                                            <div key={idx} className="border rounded-lg p-4">
                                                <div className="flex justify-between items-start">
                                                    <h4 className="font-medium">{project.title}</h4>
                                                    {project.link && (
                                                        <a href={project.link} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline flex items-center gap-1 text-xs">
                                                            View <ExternalLink className="h-3 w-3" />
                                                        </a>
                                                    )}
                                                </div>
                                                <p className="text-sm text-gray-600 mt-1">{project.description}</p>
                                                <div className="flex flex-wrap gap-1 mt-2">
                                                    {project.technologiesUsed?.map(tech => (
                                                        <span key={tech} className="text-xs bg-gray-100 px-2 py-0.5 rounded text-gray-600">{tech}</span>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Bio */}
                            {student.bio && (
                                <div>
                                    <h3 className="text-lg font-semibold flex items-center gap-2 mb-3">
                                        <FileText className="h-5 w-5 text-gray-500" />
                                        Bio
                                    </h3>
                                    <p className="text-sm text-gray-600 italic bg-slate-50 p-4 rounded-lg">
                                        "{student.bio}"
                                    </p>
                                </div>
                            )}

                        </div>
                    </>
                ) : null}
            </DialogContent>
        </Dialog>
    );
};

export default StudentProfileDialog;
