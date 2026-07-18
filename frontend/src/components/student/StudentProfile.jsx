import React, { useState, useEffect } from 'react';
import api from '../../lib/api';
import { Mail, GraduationCap, Award, Code, Briefcase, Edit, Loader2, User as UserIcon, Heart, Zap, AlertTriangle } from 'lucide-react';
import StudentProfileSetup from './StudentProfileSetup';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '../ui/dialog';

const StudentProfile = ({ initialUser }) => {
    const [student, setStudent] = useState(initialUser || null);
    const [loading, setLoading] = useState(!initialUser);
    const [isEditing, setIsEditing] = useState(false);

    const fetchProfile = async () => {
        setLoading(true);
        try {
            const response = await api.get('/user/profile');
            setStudent(response.user || response.data?.user);
        } catch (error) {
            console.error("Failed to fetch profile:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!initialUser) {
            fetchProfile();
        } else {
            setStudent(initialUser);
            setLoading(false);
        }
    }, [initialUser]);

    // Helper to get initials
    const getInitials = (name) => {
        return name ? name.split(' ').map(n => n[0]).join('') : 'U';
    };

    const handleEditComplete = async () => {
        setIsEditing(false);
        setLoading(true);
        await fetchProfile(); // Wait for data to refresh
        setLoading(false);
    };

    if (loading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin w-8 h-8 text-blue-600" /></div>;
    if (!student) return <div className="text-center p-12">Failed to load profile.</div>;

    // Combine all technical skills for display
    const technicalSkills = [
        ...(student.skillsAndInterests?.technicalSkills?.programmingLanguages || []),
        ...(student.skillsAndInterests?.technicalSkills?.frameworks || []),
        ...(student.skillsAndInterests?.technicalSkills?.technologies || [])
    ];

    const personalInfo = student.personalInfo || {};

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-xl p-6 border border-slate-200">
                <div className="flex flex-col md:flex-row items-start justify-between mb-6 gap-4">
                    <div className="flex items-center gap-4">
                        <div className="w-20 h-20 bg-slate-700 text-white rounded-full flex items-center justify-center text-2xl font-bold uppercase shrink-0">
                            {getInitials(student.fullName)}
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-slate-800">{student.fullName}</h2>
                            <p className="text-slate-600">{student.department} • {student.year}</p>
                            <p className="text-slate-500 text-sm font-medium mt-0.5">PICT Pune</p>
                            <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500 mt-2">
                                <span className="flex items-center gap-1"><Mail className="w-4 h-4" /> {student.email}</span>
                                {personalInfo.mobile && <span>📱 {personalInfo.mobile}</span>}
                            </div>
                        </div>
                    </div>

                    <Button
                        onClick={() => setIsEditing(true)}
                        className="flex items-center gap-2 bg-slate-700 hover:bg-slate-800 text-white shrink-0"
                    >
                        <Edit className="w-4 h-4" />
                        Edit Profile
                    </Button>
                </div>

                {/* About Me */}
                {personalInfo.aboutMe && (
                    <div className="mb-6 bg-slate-50 p-4 rounded-lg">
                        <h3 className="font-semibold text-slate-800 mb-1 flex items-center gap-2"><UserIcon className="w-4 h-4" /> About Me</h3>
                        <p className="text-slate-600 text-sm leading-relaxed">{personalInfo.aboutMe}</p>
                    </div>
                )}

                <div className="grid md:grid-cols-2 gap-6">
                    {/* Education Section */}
                    <div className="md:col-span-2">
                        <div className="flex items-center gap-2 mb-3">
                            <GraduationCap className="w-5 h-5 text-slate-700" />
                            <h3 className="font-semibold text-slate-800">Education History</h3>
                        </div>
                        <div className="grid md:grid-cols-3 gap-4 pl-0 md:pl-7">
                            {/* Current Degree */}
                            <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                                <p className="text-xs text-slate-500 uppercase font-bold mb-2">Current Degree (BE)</p>
                                <p className="font-medium text-slate-900">PICT</p>
                                <div className="space-y-1 mt-2 pt-2 border-t border-slate-200">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-600">CGPA</span>
                                        <span className="font-bold text-green-600">{student.academicDetails?.currentDegree?.currentCGPA || 'N/A'}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-600">SGPA (Latest)</span>
                                        <span className="font-bold text-slate-700">{student.academicDetails?.currentDegree?.latestSGPA || 'N/A'}</span>
                                    </div>
                                    {student.academicDetails?.currentDegree?.backlogCount > 0 && (
                                        <div className="flex justify-between text-sm text-red-600 font-medium">
                                            <span>Active Backlogs</span>
                                            <span>{student.academicDetails?.currentDegree?.backlogCount}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* 12th / Diploma */}
                            {student.academicDetails?.twelfth?.isDiploma && student.academicDetails?.diploma ? (
                                <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                                    <p className="text-xs text-slate-500 uppercase font-bold mb-2">Diploma</p>
                                    <p className="font-medium text-slate-900 truncate" title={student.academicDetails.diploma.collegeName}>{student.academicDetails.diploma.collegeName || 'Details pending'}</p>
                                    <p className="text-xs text-slate-500">{student.academicDetails.diploma.branch}</p>
                                    <div className="flex justify-between mt-2 pt-2 border-t border-slate-200">
                                        <span className="text-sm text-slate-600">{student.academicDetails.diploma.passingYear}</span>
                                        <span className="text-sm font-bold text-blue-600">{student.academicDetails.diploma.percentage}%</span>
                                    </div>
                                </div>
                            ) : (
                                student.academicDetails?.twelfth?.boardName && (
                                    <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                                        <p className="text-xs text-slate-500 uppercase font-bold mb-2">Class XII</p>
                                        <p className="font-medium text-slate-900 truncate" title={student.academicDetails.twelfth.collegeName || student.academicDetails.twelfth.instituteName}>{student.academicDetails.twelfth.collegeName || student.academicDetails.twelfth.instituteName || student.academicDetails.twelfth.boardName}</p>
                                        <p className="text-xs text-slate-500">{student.academicDetails.twelfth.stream}</p>
                                        <div className="flex justify-between mt-2 pt-2 border-t border-slate-200">
                                            <span className="text-sm text-slate-600">{student.academicDetails.twelfth.passingYear}</span>
                                            <span className="text-sm font-bold text-blue-600">{student.academicDetails.twelfth.percentage}%</span>
                                        </div>
                                    </div>
                                )
                            )}

                            {/* 10th */}
                            {student.academicDetails?.tenth?.boardName && (
                                <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                                    <p className="text-xs text-slate-500 uppercase font-bold mb-2">Class X</p>
                                    <p className="font-medium text-slate-900 truncate" title={student.academicDetails.tenth.schoolName}>{student.academicDetails.tenth.schoolName || student.academicDetails.tenth.boardName}</p>
                                    <div className="flex justify-between mt-2 pt-2 border-t border-slate-200">
                                        <span className="text-sm text-slate-600">{student.academicDetails.tenth.passingYear}</span>
                                        <span className="text-sm font-bold text-blue-600">{student.academicDetails.tenth.percentage}%</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Tech Skills */}
                    <div>
                        <div className="flex items-center gap-2 mb-3">
                            <Code className="w-5 h-5 text-slate-700" />
                            <h3 className="font-semibold text-slate-800">Technical Skills</h3>
                        </div>
                        <div className="flex flex-wrap gap-2 pl-0 md:pl-7">
                            {technicalSkills.length > 0 ? technicalSkills.map((skill, index) => (
                                <span key={index} className="px-3 py-1 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium">
                                    {skill}
                                </span>
                            )) : <span className="text-slate-500 italic">No skills added yet.</span>}
                        </div>
                    </div>

                    {/* Personal & Hobbies */}
                    <div>
                        <div className="flex items-center gap-2 mb-3">
                            <Heart className="w-5 h-5 text-slate-700" />
                            <h3 className="font-semibold text-slate-800">Interests & Languages</h3>
                        </div>
                        <div className="space-y-4 pl-0 md:pl-7">
                            {personalInfo.languagesKnown?.length > 0 && (
                                <div>
                                    <p className="text-xs font-bold text-slate-500 uppercase mb-1">Languages</p>
                                    <p className="text-sm text-slate-700">{personalInfo.languagesKnown.join(', ')}</p>
                                </div>
                            )}
                            {personalInfo.hobbies?.length > 0 && (
                                <div>
                                    <p className="text-xs font-bold text-slate-500 uppercase mb-1">Hobbies</p>
                                    <p className="text-sm text-slate-700">{personalInfo.hobbies.join(', ')}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Strengths & Weaknesses */}
                    <div className="md:col-span-2 grid md:grid-cols-2 gap-6">
                        {personalInfo.strengths?.length > 0 && (
                            <div>
                                <div className="flex items-center gap-2 mb-2">
                                    <Zap className="w-4 h-4 text-yellow-600" />
                                    <h3 className="font-semibold text-slate-800">Strengths</h3>
                                </div>
                                <div className="flex flex-wrap gap-2 pl-6">
                                    {personalInfo.strengths.map((s, i) => (
                                        <span key={i} className="px-2 py-1 bg-yellow-50 text-yellow-800 border border-yellow-100 rounded text-xs">{s}</span>
                                    ))}
                                </div>
                            </div>
                        )}
                        {personalInfo.weaknesses?.length > 0 && (
                            <div>
                                <div className="flex items-center gap-2 mb-2">
                                    <AlertTriangle className="w-4 h-4 text-slate-400" />
                                    <h3 className="font-semibold text-slate-800">Weaknesses</h3>
                                </div>
                                <div className="flex flex-wrap gap-2 pl-6">
                                    {personalInfo.weaknesses.map((s, i) => (
                                        <span key={i} className="px-2 py-1 bg-slate-50 text-slate-600 border border-slate-100 rounded text-xs">{s}</span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Resume Section */}
                    <div className="md:col-span-2">
                        <div className="flex items-center gap-2 mb-3">
                            <Briefcase className="w-5 h-5 text-slate-700" />
                            <h3 className="font-semibold text-slate-800">Resume</h3>
                        </div>
                        <div className="pl-0 md:pl-7">
                            {student.resumes && student.resumes.length > 0 ? (
                                <div className="grid md:grid-cols-2 gap-4">
                                    {student.resumes.map((resume, index) => (
                                        <div key={index} className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-lg group hover:border-blue-200 transition-colors">
                                            <div className="flex items-center gap-3 overflow-hidden">
                                                <div className="w-10 h-10 bg-red-100 rounded flex items-center justify-center flex-shrink-0">
                                                    <span className="text-red-600 font-bold text-xs">PDF</span>
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-sm font-medium text-slate-700 truncate">{resume.fileName}</p>
                                                    <p className="text-xs text-slate-500">{resume.resumeType || 'General'} • {new Date(resume.uploadedAt).toLocaleDateString()}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                {resume.isDefault && (
                                                    <span className="px-2 py-0.5 bg-green-100 text-green-700 text-[10px] font-bold uppercase rounded-full">Default</span>
                                                )}
                                                <a
                                                    href={`http://localhost:5000/${resume.filePath.replace(/\\/g, '/')}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="p-2 text-slate-400 hover:text-blue-600 hover:bg-white rounded-full transition-colors"
                                                    title="Download Resume"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" x2="12" y1="15" y2="3" /></svg>
                                                </a>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="p-6 text-center border-2 border-dashed border-slate-200 rounded-lg bg-slate-50">
                                    <p className="text-sm text-slate-500 mb-2">No resume uploaded yet.</p>
                                    <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>Upload Resume</Button>
                                </div>
                            )}
                        </div>
                    </div>

                </div>
            </div>

            {/* Edit Dialog - Using Dialog so we don't lose context of Profile page */}
            <Dialog open={isEditing} onOpenChange={setIsEditing}>
                <DialogContent className="max-w-4xl p-0 overflow-hidden max-h-[85vh] flex flex-col">
                    <DialogTitle className="sr-only">Edit Profile</DialogTitle>
                    <DialogDescription className="sr-only">Update your profile information</DialogDescription>
                    <StudentProfileSetup
                        initialData={student}
                        isEditMode={true}
                        onComplete={handleEditComplete}
                        onClose={() => setIsEditing(false)}
                    />
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default StudentProfile;
