import React, { useState } from 'react';
import { Bell, Lock, Shield, Save, AlertCircle } from 'lucide-react';
import api from '../../lib/api';
import { Button } from '../ui/button';

const StudentSettings = () => {
    const [preferences, setPreferences] = useState({
        emailNotifications: true,
        statusUpdates: true,
        weeklyDigest: false,
        profileVisible: true,
        showContact: false
    });
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    const handleToggle = (key) => {
        setPreferences(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const handleSave = async () => {
        setSaving(true);
        setMessage('');
        try {
            await api.put('/user/profile/preferences', preferences);
            setMessage('Settings saved successfully!');
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            setMessage('Failed to save settings. ' + (error.response?.data?.message || ''));
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-xl p-6 border border-slate-200">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-slate-800">Settings</h2>
                    <Button onClick={handleSave} disabled={saving} className="flex items-center gap-2">
                        <Save className="w-4 h-4" />
                        {saving ? 'Saving...' : 'Save Changes'}
                    </Button>
                </div>

                {message && (
                    <div className={`mb-4 p-3 rounded-lg flex items-center gap-2 text-sm ${message.includes('success') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                        <AlertCircle className="w-4 h-4" />
                        {message}
                    </div>
                )}

                <div className="space-y-6">
                    <div>
                        <div className="flex items-center gap-2 mb-4">
                            <Bell className="w-5 h-5 text-slate-700" />
                            <h3 className="font-semibold text-slate-800">Notifications</h3>
                        </div>
                        <div className="space-y-3 pl-7">
                            <label className="flex items-center justify-between cursor-pointer">
                                <span className="text-sm text-slate-600">Email notifications for new opportunities</span>
                                <input
                                    type="checkbox"
                                    checked={preferences.emailNotifications}
                                    onChange={() => handleToggle('emailNotifications')}
                                    className="w-4 h-4 cursor-pointer"
                                />
                            </label>
                            <label className="flex items-center justify-between cursor-pointer">
                                <span className="text-sm text-slate-600">Application status updates</span>
                                <input
                                    type="checkbox"
                                    checked={preferences.statusUpdates}
                                    onChange={() => handleToggle('statusUpdates')}
                                    className="w-4 h-4 cursor-pointer"
                                />
                            </label>
                            <label className="flex items-center justify-between cursor-pointer">
                                <span className="text-sm text-slate-600">Weekly opportunity digest</span>
                                <input
                                    type="checkbox"
                                    checked={preferences.weeklyDigest}
                                    onChange={() => handleToggle('weeklyDigest')}
                                    className="w-4 h-4 cursor-pointer"
                                />
                            </label>
                        </div>
                    </div>

                    <div className="border-t pt-6">
                        <div className="flex items-center gap-2 mb-4">
                            <Lock className="w-5 h-5 text-slate-700" />
                            <h3 className="font-semibold text-slate-800">Privacy</h3>
                        </div>
                        <div className="space-y-3 pl-7">
                            <label className="flex items-center justify-between cursor-pointer">
                                <span className="text-sm text-slate-600">Make profile visible to companies</span>
                                <input
                                    type="checkbox"
                                    checked={preferences.profileVisible}
                                    onChange={() => handleToggle('profileVisible')}
                                    className="w-4 h-4 cursor-pointer"
                                />
                            </label>
                            <label className="flex items-center justify-between cursor-pointer">
                                <span className="text-sm text-slate-600">Show contact information to companies</span>
                                <input
                                    type="checkbox"
                                    checked={preferences.showContact}
                                    onChange={() => handleToggle('showContact')}
                                    className="w-4 h-4 cursor-pointer"
                                />
                            </label>
                        </div>
                    </div>

                    <div className="border-t pt-6">
                        <div className="flex items-center gap-2 mb-4">
                            <Shield className="w-5 h-5 text-slate-700" />
                            <h3 className="font-semibold text-slate-800">Account</h3>
                        </div>
                        <div className="space-y-3 pl-7">
                            <button className="text-sm text-slate-700 hover:text-slate-900 font-medium">
                                Change Password
                            </button>
                            <br />
                            <button className="text-sm text-red-600 hover:text-red-700 font-medium">
                                Deactivate Account
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentSettings;
