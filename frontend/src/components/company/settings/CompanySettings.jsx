import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../ui/card';
import { Button } from '../../ui/button';
import { Switch } from '../../ui/switch';
import { Label } from '../../ui/label';
import { Input } from '../../ui/input';
import { Bell, Shield, Building, Globe, Loader2, Save } from 'lucide-react';
import api from '../../../lib/api';

const CompanySettings = ({ user }) => {
    // Initialize with user prop if checking for immediate display, but we should fetch fresh data
    const [company, setCompany] = useState(user || null);
    const [loading, setLoading] = useState(!user);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({});

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await api.get('/company/profile');
                if (response.company || response.data?.company) {
                    const data = response.company || response.data.company;
                    setCompany(data);
                    setFormData(data);
                }
            } catch (error) {
                console.error("Failed to fetch profile:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const handleUpdate = async () => {
        try {
            // Prepare payload - only send editable fields
            const payload = {
                companyName: formData.companyName,
                websiteURL: formData.websiteURL,
                industry: formData.industry,
                companyDescription: formData.companyDescription,
                headOfficeLocation: formData.headOfficeLocation,
                contactPerson: formData.contactPerson // if editable
            };

            const response = await api.put('/company/profile', payload);
            if (response.company || response.data?.company) {
                const data = response.company || response.data.company;
                setCompany(data);
                setFormData(data);
                setIsEditing(false);
                alert("Profile updated successfully!");
            }
        } catch (error) {
            console.error("Failed to update profile:", error);
            alert("Failed to update profile. " + (error.message || ""));
        }
    };

    if (loading) return <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>;
    if (!company) return <div>Failed to load settings.</div>;

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-slate-900">Company Settings</h1>
            <p className="text-slate-600">Manage company profile and account preferences.</p>

            <div className="grid gap-6">
                {/* Company Profile Settings */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Building className="w-5 h-5 text-blue-600" />
                                <CardTitle>Company Profile</CardTitle>
                            </div>
                            <Button variant="outline" onClick={() => {
                                if (isEditing) handleUpdate();
                                else setIsEditing(true);
                            }}>
                                {isEditing ? <><Save className="w-4 h-4 mr-2" /> Save Changes</> : 'Edit Company Details'}
                            </Button>
                        </div>
                        <CardDescription>Update your company's public information.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <Label>Company Name</Label>
                                <Input
                                    disabled={!isEditing}
                                    value={formData.companyName || ''}
                                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                                />
                            </div>
                            <div>
                                <Label>Industry</Label>
                                <Input
                                    disabled={!isEditing}
                                    value={formData.industry || ''}
                                    onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                                />
                            </div>
                            <div>
                                <Label>Head Office Location</Label>
                                <Input
                                    disabled={!isEditing}
                                    value={formData.headOfficeLocation || ''}
                                    onChange={(e) => setFormData({ ...formData, headOfficeLocation: e.target.value })}
                                />
                            </div>
                            <div>
                                <Label>Website URL</Label>
                                <Input
                                    disabled={!isEditing}
                                    value={formData.websiteURL || ''}
                                    onChange={(e) => setFormData({ ...formData, websiteURL: e.target.value })}
                                />
                            </div>
                            <div className="col-span-2">
                                <Label>Description</Label>
                                <Input
                                    disabled={!isEditing}
                                    value={formData.companyDescription || ''}
                                    onChange={(e) => setFormData({ ...formData, companyDescription: e.target.value })}
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Notifications */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Bell className="w-5 h-5 text-blue-600" />
                            <CardTitle>Recruitment Notifications</CardTitle>
                        </div>
                        <CardDescription>Manage alerts for new applications.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label className="text-base">New Application Alerts</Label>
                                <p className="text-sm text-slate-500">Receive email when a student applies.</p>
                            </div>
                            <Switch checked={true} disabled />
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label className="text-base">Daily Summary</Label>
                                <p className="text-sm text-slate-500">Receive a daily digest of activities.</p>
                            </div>
                            <Switch checked={true} disabled />
                        </div>
                    </CardContent>
                </Card>

                {/* Integration */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Globe className="w-5 h-5 text-blue-600" />
                            <CardTitle>Integrations</CardTitle>
                        </div>
                        <CardDescription>Connect with external ATS or tools.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="p-4 border rounded-lg bg-slate-50 flex justify-between items-center">
                            <div>
                                <p className="font-medium">LinkedIn Integration</p>
                                <p className="text-sm text-slate-500">Coming soon</p>
                            </div>
                            <Button size="sm" variant="outline" disabled>Connect</Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default CompanySettings;
