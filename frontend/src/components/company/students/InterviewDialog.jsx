import React, { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter
} from "../../ui/dialog";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { Loader2, Calendar, Clock, MapPin, Video, FileText } from "lucide-react";
import api from '../../../lib/api';
import { Textarea } from "../../ui/textarea";

const InterviewDialog = ({ applicationId, isOpen, onClose, onSuccess, onSubmit }) => {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        scheduledDate: '',
        scheduledTime: '',
        mode: 'Online',
        location: '',
        duration: '30',
        instructions: ''
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (onSubmit) {
                await onSubmit(formData);
            } else {
                await api.put(`/company/applications/${applicationId}/schedule-interview`, formData);
            }

            if (onSuccess) onSuccess();
            onClose();
            alert("Interview scheduled successfully!");
        } catch (error) {
            console.error("Failed to schedule interview:", error);
            alert("Failed to schedule interview. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Schedule Interview</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="date">Date</Label>
                            <div className="relative">
                                <Calendar className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                                <Input
                                    id="date"
                                    type="date"
                                    className="pl-9"
                                    required
                                    value={formData.scheduledDate}
                                    onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="time">Time</Label>
                            <div className="relative">
                                <Clock className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                                <Input
                                    id="time"
                                    type="time"
                                    className="pl-9"
                                    required
                                    value={formData.scheduledTime}
                                    onChange={(e) => setFormData({ ...formData, scheduledTime: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Mode</Label>
                        <div className="flex gap-4">
                            <label className="flex items-center gap-2 text-sm cursor-pointer">
                                <input
                                    type="radio"
                                    name="mode"
                                    value="Online"
                                    checked={formData.mode === 'Online'}
                                    onChange={(e) => setFormData({ ...formData, mode: e.target.value })}
                                    className="text-blue-600"
                                />
                                <Video className="w-4 h-4 text-gray-500" /> Online
                            </label>
                            <label className="flex items-center gap-2 text-sm cursor-pointer">
                                <input
                                    type="radio"
                                    name="mode"
                                    value="Offline"
                                    checked={formData.mode === 'Offline'}
                                    onChange={(e) => setFormData({ ...formData, mode: e.target.value })}
                                    className="text-blue-600"
                                />
                                <MapPin className="w-4 h-4 text-gray-500" /> Offline
                            </label>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="location">{formData.mode === 'Online' ? 'Meeting Link' : 'Location Address'}</Label>
                        <Input
                            id="location"
                            placeholder={formData.mode === 'Online' ? "https://meet.google.com/..." : "Conference Room 1"}
                            required
                            value={formData.location}
                            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="duration">Duration (mins)</Label>
                        <Input
                            id="duration"
                            type="number"
                            min="15"
                            step="15"
                            required
                            value={formData.duration}
                            onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="instructions">Instructions (Optional)</Label>
                        <Textarea
                            id="instructions"
                            placeholder="e.g. Please bring your resume..."
                            value={formData.instructions}
                            onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                        />
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                        <Button type="submit" disabled={loading}>
                            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                            Schedule
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default InterviewDialog;
