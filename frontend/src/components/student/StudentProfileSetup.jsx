import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, GraduationCap, Code, FileText, CheckCircle2, Loader2, X, AlertCircle, UploadCloud } from 'lucide-react';
import api from '../../lib/api';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Switch } from '../ui/switch';

const StudentProfileSetup = ({ onComplete, initialData, isEditMode = false, onClose }) => {
    const [step, setStep] = useState(0);
    const [loading, setLoading] = useState(false);
    const [resumeFile, setResumeFile] = useState(null);
    const [formData, setFormData] = useState({
        mobileNumber: '', dob: '', gender: '', address: '', aboutMe: '',
        languagesKnown: [], newLanguage: '', hobbies: [], newHobby: '',
        strengths: [], newStrength: '', weaknesses: [], newWeakness: '',
        linkedIn: '', github: '',
        cgpa: '', sgpa: '', backlogs: '0',
        ten_board: '', ten_year: '', ten_percentage: '', ten_school: '',
        twelve_board: '', twelve_year: '', twelve_percentage: '', twelve_college: '', twelve_stream: '',
        isDiploma: false,
        diploma_college: '', diploma_branch: '', diploma_year: '', diploma_percentage: '',
        skills: [], newSkill: '', domains: []
    });

    useEffect(() => {
        if (initialData) {
            setFormData(prev => ({
                ...prev,
                mobileNumber: initialData.personalInfo?.mobile || '',
                dob: initialData.personalInfo?.dateOfBirth?.split('T')[0] || '',
                gender: initialData.personalInfo?.gender || '',
                address: initialData.personalInfo?.currentAddress || '',
                aboutMe: initialData.personalInfo?.aboutMe || '',
                languagesKnown: initialData.personalInfo?.languagesKnown || [],
                hobbies: initialData.personalInfo?.hobbies || [],
                strengths: initialData.personalInfo?.strengths || [],
                weaknesses: initialData.personalInfo?.weaknesses || [],
                linkedIn: initialData.personalInfo?.linkedIn || '',
                github: initialData.personalInfo?.github || '',
                cgpa: initialData.academicDetails?.currentDegree?.currentCGPA || '',
                sgpa: initialData.academicDetails?.currentDegree?.latestSGPA || '',
                backlogs: initialData.academicDetails?.currentDegree?.backlogCount || '0',
                ten_board: initialData.academicDetails?.tenth?.boardName || '',
                ten_year: initialData.academicDetails?.tenth?.passingYear || '',
                ten_percentage: initialData.academicDetails?.tenth?.percentage || '',
                ten_school: initialData.academicDetails?.tenth?.schoolName || '',
                twelve_board: initialData.academicDetails?.twelfth?.boardName || '',
                twelve_year: initialData.academicDetails?.twelfth?.passingYear || '',
                twelve_percentage: initialData.academicDetails?.twelfth?.percentage || '',
                twelve_college: initialData.academicDetails?.twelfth?.collegeName || '',
                twelve_stream: initialData.academicDetails?.twelfth?.stream || '',
                isDiploma: initialData.academicDetails?.twelfth?.isDiploma || false,
                diploma_college: initialData.academicDetails?.diploma?.collegeName || '',
                diploma_branch: initialData.academicDetails?.diploma?.branch || '',
                diploma_year: initialData.academicDetails?.diploma?.passingYear || '',
                diploma_percentage: initialData.academicDetails?.diploma?.percentage || '',
                skills: initialData.skillsAndInterests?.technicalSkills?.programmingLanguages || [],
                domains: initialData.skillsAndInterests?.areasOfInterest?.domains || []
            }));
        }
    }, [initialData]);

    const steps = [
        { title: 'Personal', icon: User },
        { title: 'Academic', icon: GraduationCap },
        { title: 'Skills', icon: Code },
        { title: 'Resume', icon: FileText }
    ];

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleAddArrayItem = (field, newItemField) => {
        const val = formData[newItemField];
        if (val && val.trim()) {
            setFormData(prev => ({
                ...prev,
                [field]: [...(prev[field] || []), val.trim()],
                [newItemField]: ''
            }));
        }
    };

    const handleRemoveArrayItem = (field, index) => {
        setFormData(prev => ({
            ...prev,
            [field]: prev[field].filter((_, i) => i !== index)
        }));
    };

    const handleSaveStep = async () => {
        setLoading(true);
        try {
            if (step === 0) {
                if (!formData.mobileNumber || !formData.dob || !formData.gender) {
                    alert("Please fill required fields (Mobile, DOB, Gender)");
                    setLoading(false);
                    return;
                }
                const payload = {
                    mobile: formData.mobileNumber,
                    dateOfBirth: formData.dob,
                    gender: formData.gender,
                    currentAddress: formData.address,
                    aboutMe: formData.aboutMe,
                    languagesKnown: formData.languagesKnown,
                    hobbies: formData.hobbies,
                    strengths: formData.strengths,
                    weaknesses: formData.weaknesses,
                    linkedIn: formData.linkedIn,
                    github: formData.github
                };
                await api.put('/user/profile/personal-info', payload);
            } else if (step === 1) {
                const payload = {
                    currentDegree: {
                        currentCGPA: formData.cgpa,
                        latestSGPA: formData.sgpa,
                        backlogCount: formData.backlogs
                    },
                    tenth: {
                        boardName: formData.ten_board,
                        schoolName: formData.ten_school,
                        passingYear: formData.ten_year,
                        percentage: formData.ten_percentage
                    },
                    twelfth: !formData.isDiploma ? {
                        boardName: formData.twelve_board,
                        collegeName: formData.twelve_college,
                        stream: formData.twelve_stream,
                        passingYear: formData.twelve_year,
                        percentage: formData.twelve_percentage,
                        isDiploma: false
                    } : {},
                    diploma: formData.isDiploma ? {
                        collegeName: formData.diploma_college,
                        branch: formData.diploma_branch,
                        passingYear: formData.diploma_year,
                        percentage: formData.diploma_percentage
                    } : {}
                };
                await api.put('/user/profile/academic-details', payload);
            } else if (step === 2) {
                const payload = {
                    technicalSkills: {
                        programmingLanguages: formData.skills || [],
                        frameworks: [],
                        technologies: []
                    },
                    softSkills: [],
                    areasOfInterest: {
                        domains: formData.domains || [],
                        industries: []
                    }
                };
                console.log('[PROFILE SETUP] Saving skills:', payload);
                const response = await api.put('/user/profile/skills-interests', payload);
                console.log('[PROFILE SETUP] Skills saved successfully:', response);
            } else if (step === 3 && resumeFile) {
                const data = new FormData();
                data.append('resume', resumeFile);
                data.append('resumeType', 'General');
                data.append('isDefault', 'true');
                await api.post('/user/profile/resume', data);
            }

            if (step < steps.length - 1) {
                setStep(step + 1);
            } else {
                if (onComplete) onComplete();
            }
        } catch (error) {
            console.error("Save error:", error);
            alert(error.response?.data?.message || error.message || "Save failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col bg-white overflow-hidden max-h-[85vh] w-full h-full">
            {/* HEADER */}
            <div className="flex-none px-4 pt-4 pb-2 border-b bg-white z-10">
                {!isEditMode && <h2 className="text-lg font-bold text-slate-800 mb-2">Complete Profile</h2>}
                <div className="flex justify-between items-center">
                    {steps.map((s, i) => (
                        <div key={i} className="flex items-center flex-1">
                            <div className="flex flex-col items-center cursor-pointer" onClick={() => isEditMode && setStep(i)}>
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition ${i <= step ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-300 border-slate-200'}`}>
                                    {i < step ? <CheckCircle2 className="w-4 h-4" /> : <s.icon className="w-4 h-4" />}
                                </div>
                                <span className={`text-[10px] mt-1 font-medium ${i <= step ? 'text-slate-800' : 'text-slate-400'}`}>{s.title}</span>
                            </div>
                            {i < steps.length - 1 && <div className={`flex-1 h-[2px] mx-2 -mt-3 ${i < step ? 'bg-slate-800' : 'bg-slate-200'}`} />}
                        </div>
                    ))}
                </div>
            </div>

            {/* CONTENT */}
            <div className="flex-1 overflow-y-auto px-4 py-4 custom-scrollbar">
                <AnimatePresence mode="wait">
                    {step === 0 && (
                        <motion.div key="s0" className="space-y-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                            <div className="grid md:grid-cols-2 gap-4">
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium mb-1.5">About Me</label>
                                    <textarea name="aboutMe" value={formData.aboutMe} onChange={handleChange} placeholder="Brief intro..." className="w-full px-3 py-2 border rounded-md text-sm min-h-[80px]" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1.5">Mobile <span className="text-red-500">*</span></label>
                                    <Input name="mobileNumber" value={formData.mobileNumber} onChange={handleChange} className="text-sm" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1.5">DOB <span className="text-red-500">*</span></label>
                                    <Input type="date" name="dob" value={formData.dob} onChange={handleChange} className="text-sm" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1.5">Gender <span className="text-red-500">*</span></label>
                                    <select name="gender" value={formData.gender} onChange={handleChange} className="w-full px-3 py-2 border rounded-md text-sm bg-background">
                                        <option value="">Select</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1.5">Address</label>
                                    <Input name="address" value={formData.address} onChange={handleChange} className="text-sm" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1.5">LinkedIn</label>
                                    <Input name="linkedIn" value={formData.linkedIn} onChange={handleChange} className="text-sm" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1.5">GitHub</label>
                                    <Input name="github" value={formData.github} onChange={handleChange} className="text-sm" />
                                </div>
                            </div>
                            <div className="grid md:grid-cols-2 gap-4 pt-4 border-t">
                                <ArrayInput
                                    label="Languages"
                                    field="languagesKnown"
                                    newItemField="newLanguage"
                                    placeholder="English..."
                                    formData={formData}
                                    onRemove={handleRemoveArrayItem}
                                    onAdd={handleAddArrayItem}
                                    onChange={handleChange}
                                />
                                <ArrayInput
                                    label="Hobbies"
                                    field="hobbies"
                                    newItemField="newHobby"
                                    placeholder="Reading..."
                                    formData={formData}
                                    onRemove={handleRemoveArrayItem}
                                    onAdd={handleAddArrayItem}
                                    onChange={handleChange}
                                />
                                <ArrayInput
                                    label="Strengths"
                                    field="strengths"
                                    newItemField="newStrength"
                                    placeholder="Leadership..."
                                    formData={formData}
                                    onRemove={handleRemoveArrayItem}
                                    onAdd={handleAddArrayItem}
                                    onChange={handleChange}
                                />
                                <ArrayInput
                                    label="Weaknesses"
                                    field="weaknesses"
                                    newItemField="newWeakness"
                                    placeholder="Public Speaking..."
                                    formData={formData}
                                    onRemove={handleRemoveArrayItem}
                                    onAdd={handleAddArrayItem}
                                    onChange={handleChange}
                                />
                            </div>
                        </motion.div>
                    )}

                    {step === 1 && (
                        <motion.div key="s1" className="space-y-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                            <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                                <h3 className="font-semibold text-sm mb-3">Current Degree</h3>
                                <div className="grid md:grid-cols-3 gap-3">
                                    <div>
                                        <label className="block text-xs font-bold uppercase mb-1.5">CGPA</label>
                                        <Input name="cgpa" type="number" step="0.01" value={formData.cgpa} onChange={handleChange} className="text-sm" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold uppercase mb-1.5">SGPA</label>
                                        <Input name="sgpa" type="number" step="0.01" value={formData.sgpa} onChange={handleChange} className="text-sm" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold uppercase mb-1.5">Backlogs</label>
                                        <Input name="backlogs" type="number" value={formData.backlogs} onChange={handleChange} className="text-sm" />
                                    </div>
                                </div>
                            </div>

                            <div className="border rounded-lg p-4 bg-white">
                                <h4 className="font-semibold text-sm mb-3">Class X</h4>
                                <div className="grid md:grid-cols-2 gap-3">
                                    <Input placeholder="School Name" name="ten_school" value={formData.ten_school} onChange={handleChange} className="text-sm" />
                                    <Input placeholder="Board" name="ten_board" value={formData.ten_board} onChange={handleChange} className="text-sm" />
                                    <Input placeholder="Passing Year" name="ten_year" type="number" value={formData.ten_year} onChange={handleChange} className="text-sm" />
                                    <Input placeholder="Percentage" name="ten_percentage" type="number" value={formData.ten_percentage} onChange={handleChange} className="text-sm" />
                                </div>
                            </div>

                            <div className="border rounded-lg p-4 bg-white">
                                <div className="flex justify-between items-center mb-3">
                                    <h4 className="font-semibold text-sm">Class XII / Diploma</h4>
                                    <div className="flex items-center gap-2 text-xs bg-slate-100 p-1 rounded-lg">
                                        <span className={`px-2 py-1 rounded-md transition-colors ${!formData.isDiploma ? "bg-white shadow-sm font-bold" : "text-slate-500"}`}>XII</span>
                                        <Switch checked={formData.isDiploma} onCheckedChange={(c) => setFormData(p => ({ ...p, isDiploma: c }))} />
                                        <span className={`px-2 py-1 rounded-md transition-colors ${formData.isDiploma ? "bg-white shadow-sm font-bold" : "text-slate-500"}`}>Diploma</span>
                                    </div>
                                </div>
                                {!formData.isDiploma ? (
                                    <div className="grid md:grid-cols-2 gap-3">
                                        <Input placeholder="College Name" name="twelve_college" value={formData.twelve_college} onChange={handleChange} className="text-sm" />
                                        <Input placeholder="Board" name="twelve_board" value={formData.twelve_board} onChange={handleChange} className="text-sm" />
                                        <Input placeholder="Stream" name="twelve_stream" value={formData.twelve_stream} onChange={handleChange} className="text-sm" />
                                        <Input placeholder="Passing Year" name="twelve_year" type="number" value={formData.twelve_year} onChange={handleChange} className="text-sm" />
                                        <Input placeholder="Percentage" name="twelve_percentage" type="number" value={formData.twelve_percentage} onChange={handleChange} className="text-sm" />
                                    </div>
                                ) : (
                                    <div className="grid md:grid-cols-2 gap-3">
                                        <Input placeholder="College Name" name="diploma_college" value={formData.diploma_college} onChange={handleChange} className="text-sm" />
                                        <Input placeholder="Branch" name="diploma_branch" value={formData.diploma_branch} onChange={handleChange} className="text-sm" />
                                        <Input placeholder="Passing Year" name="diploma_year" type="number" value={formData.diploma_year} onChange={handleChange} className="text-sm" />
                                        <Input placeholder="Percentage" name="diploma_percentage" type="number" value={formData.diploma_percentage} onChange={handleChange} className="text-sm" />
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    )}

                    {step === 2 && (
                        <motion.div key="s2" className="space-y-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                            <ArrayInput
                                label="Technical Skills"
                                field="skills"
                                newItemField="newSkill"
                                placeholder="Java, Python..."
                                formData={formData}
                                onRemove={handleRemoveArrayItem}
                                onAdd={handleAddArrayItem}
                                onChange={handleChange}
                            />
                            <div>
                                <label className="block text-sm font-medium mb-3">Domains of Interest</label>
                                <div className="flex flex-wrap gap-2">
                                    {['Web Development', 'App Development', 'Machine Learning', 'Data Science', 'Cloud Computing', 'Cybersecurity', 'Blockchain', 'UI/UX Design'].map(d => (
                                        <button
                                            key={d}
                                            type="button"
                                            onClick={() => setFormData(p => ({
                                                ...p,
                                                domains: p.domains.includes(d) ? p.domains.filter(x => x !== d) : [...p.domains, d]
                                            }))}
                                            className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${formData.domains.includes(d) ? 'bg-slate-800 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                                        >
                                            {d}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="bg-blue-50 p-4 rounded-lg flex gap-3 text-blue-700 text-sm border border-blue-100">
                                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                                <p>Please ensure all details are accurate as they will be used for your profile and applications.</p>
                            </div>
                        </motion.div>
                    )}

                    {step === 3 && (
                        <motion.div key="s3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="py-8">
                            <div className="text-center p-10 border-2 border-dashed border-slate-300 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
                                <UploadCloud className="w-12 h-12 mx-auto mb-4 text-slate-400" />
                                <h3 className="text-lg font-semibold mb-2 text-slate-800">Upload Resume</h3>
                                <p className="text-sm text-slate-500 mb-6">Supported format: PDF only (Max 5MB)</p>
                                <input type="file" id="resume" accept=".pdf" className="hidden" onChange={(e) => setResumeFile(e.target.files[0])} />
                                <label htmlFor="resume">
                                    <div className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 cursor-pointer">
                                        {resumeFile ? 'Change File' : 'Select PDF'}
                                    </div>
                                </label>
                                {resumeFile && (
                                    <div className="mt-6 flex items-center justify-center gap-3 bg-white px-4 py-3 rounded-lg border shadow-sm max-w-sm mx-auto">
                                        <FileText className="w-5 h-5 text-red-500 flex-shrink-0" />
                                        <span className="text-sm font-medium text-slate-700 truncate">{resumeFile.name}</span>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* FOOTER */}
            <div className="flex-none px-6 py-4 border-t bg-gray-50 flex justify-between z-10">
                {isEditMode && step === 0 ? (
                    <Button variant="outline" onClick={onClose} size="sm">Cancel</Button>
                ) : (
                    <Button variant="outline" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0} size="sm">Previous</Button>
                )}
                <Button onClick={handleSaveStep} disabled={loading} className="bg-slate-800 hover:bg-slate-900 text-white min-w-[100px]" size="sm">
                    {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    {step < steps.length - 1 ? 'Save & Next' : 'Finish'}
                </Button>
            </div>
        </div>
    );
};

// Extracted Component to prevent re-render issues
const ArrayInput = ({ label, field, newItemField, placeholder, formData, onRemove, onAdd, onChange }) => (
    <div className="mb-4">
        <label className="block text-sm font-medium text-slate-700 mb-2">{label}</label>
        <div className="flex flex-wrap gap-2 mb-2 min-h-[28px]">
            {formData[field]?.map((item, i) => (
                <span key={i} className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-xs flex items-center gap-1.5 border border-slate-200">
                    {item}
                    <X className="w-3 h-3 cursor-pointer hover:text-red-500" onClick={() => onRemove(field, i)} />
                </span>
            ))}
        </div>
        <div className="flex gap-2">
            <Input
                placeholder={placeholder}
                name={newItemField}
                value={formData[newItemField] || ''}
                onChange={onChange}
                onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        onAdd(field, newItemField);
                    }
                }}
                className="text-sm"
            />
            <Button onClick={() => onAdd(field, newItemField)} variant="outline" type="button" size="sm">Add</Button>
        </div>
    </div>
);

export default StudentProfileSetup;
