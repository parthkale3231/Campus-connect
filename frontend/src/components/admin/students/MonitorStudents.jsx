import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Badge } from '../../ui/badge';
import { Button } from '../../ui/button';
import { Search, MoreVertical, Shield, ShieldOff, Plus, AlertCircle, X, Check } from 'lucide-react';
import { adminService } from '../../../lib/services/adminService';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '../../ui/dialog';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';

const MonitorStudents = () => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [stats, setStats] = useState({ total: 0 });

    // Create Student State
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [newStudent, setNewStudent] = useState({ fullName: '', email: '', password: '', rollNumber: '', department: '', year: '', mobile: '' });
    const [createLoading, setCreateLoading] = useState(false);

    const fetchStudents = async () => {
        try {
            setLoading(true);
            // In a real app, search would be a query param. Mongoose query in controller supports simple matching.
            // For now, we fetch list then filter or send relevant params if backend supports.
            // Our backend supports department, year, status. We will stick to basic listing for now.
            const response = await adminService.getAllStudents({ limit: 50 });
            if (response.status === 'success') {
                setStudents(response.data);
                setStats({ total: response.meta.total });
            }
        } catch (error) {
            console.error("Failed to fetch students", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStudents();
    }, []);

    const handleCreateStudent = async (e) => {
        e.preventDefault();
        setCreateLoading(true);
        try {
            const res = await adminService.createStudent(newStudent);
            if (res.success) {
                setIsCreateOpen(false);
                setNewStudent({ fullName: '', email: '', password: '', rollNumber: '', department: '', year: '', mobile: '' });
                fetchStudents(); // Refresh list
                alert('Student created successfully!');
            }
        } catch (error) {
            alert(error.message || "Failed to create student");
        } finally {
            setCreateLoading(false);
        }
    };

    const toggleStudentStatus = async (id, currentStatus) => {
        const newStatus = currentStatus === 'Active' ? 'Suspended' : 'Active';
        if (!window.confirm(`Are you sure you want to ${newStatus === 'Active' ? 'unblock' : 'block'} this student?`)) return;

        try {
            await adminService.updateStudentStatus(id, newStatus);
            fetchStudents();
        } catch (error) {
            console.error("Failed to update status", error);
        }
    };

    // Simple Filter (Client-side for now for the search input)
    const filteredStudents = students.filter(s =>
        s.fullName.toLowerCase().includes(search.toLowerCase()) ||
        s.email.toLowerCase().includes(search.toLowerCase()) ||
        (s.rollNumber && s.rollNumber.toLowerCase().includes(search.toLowerCase()))
    );

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Monitor Students</h1>
                    <p className="text-gray-600">Manage student access and accounts. Total: {stats.total}</p>
                </div>
                <div className="flex gap-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                            type="text"
                            placeholder="Search students..."
                            className="pl-9 w-64"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <Button onClick={() => setIsCreateOpen(true)}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Student
                    </Button>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Registered Students</CardTitle>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="text-center py-4">Loading students...</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-gray-50 text-gray-600 font-medium">
                                    <tr>
                                        <th className="px-4 py-3">Name / Email</th>
                                        <th className="px-4 py-3">Roll No</th>
                                        <th className="px-4 py-3">Branch</th>
                                        <th className="px-4 py-3">Year</th>
                                        <th className="px-4 py-3">Status</th>
                                        <th className="px-4 py-3 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {filteredStudents.length > 0 ? (
                                        filteredStudents.map((student) => (
                                            <tr key={student._id} className="hover:bg-gray-50">
                                                <td className="px-4 py-3 font-medium text-gray-900">
                                                    <div>{student.fullName}</div>
                                                    <div className="text-xs text-gray-500">{student.email}</div>
                                                </td>
                                                <td className="px-4 py-3 text-gray-600">{student.rollNumber || 'N/A'}</td>
                                                <td className="px-4 py-3 text-gray-600">{student.department || 'N/A'}</td>
                                                <td className="px-4 py-3 text-gray-600">{student.year || 'N/A'}</td>
                                                <td className="px-4 py-3">
                                                    <Badge variant={student.accountStatus === 'Active' ? "success" : "destructive"}>
                                                        {student.accountStatus}
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-3 text-right">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className={student.accountStatus === 'Active' ? "text-red-500 hover:text-red-700" : "text-green-500 hover:text-green-700"}
                                                        onClick={() => toggleStudentStatus(student._id, student.accountStatus)}
                                                        title={student.accountStatus === 'Active' ? "Block Student" : "Unblock Student"}
                                                    >
                                                        {student.accountStatus === 'Active' ? <ShieldOff className="w-4 h-4" /> : <Shield className="w-4 h-4" />}
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="6" className="px-4 py-8 text-center text-gray-500">
                                                No students found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Create Student Modal */}
            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>Create Student Account</DialogTitle>
                        <DialogDescription>
                            Create a new student account directly. They can use these credentials to login.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreateStudent} className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="fullName">Full Name</Label>
                            <Input id="fullName" required value={newStudent.fullName} onChange={e => setNewStudent({ ...newStudent, fullName: e.target.value })} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" type="email" required value={newStudent.email} onChange={e => setNewStudent({ ...newStudent, email: e.target.value })} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="rollNumber">Roll Number</Label>
                            <Input id="rollNumber" required value={newStudent.rollNumber} onChange={e => setNewStudent({ ...newStudent, rollNumber: e.target.value })} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="department">Department</Label>
                                <select
                                    id="department"
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    required
                                    value={newStudent.department}
                                    onChange={e => setNewStudent({ ...newStudent, department: e.target.value })}
                                >
                                    <option value="">Select Dept</option>
                                    <option value="Computer">Computer</option>
                                    <option value="IT">IT</option>
                                    <option value="EnTC">EnTC</option>
                                    <option value="Mechanical">Mechanical</option>
                                    <option value="Civil">Civil</option>
                                </select>
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="year">Year</Label>
                                <select
                                    id="year"
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    required
                                    value={newStudent.year}
                                    onChange={e => setNewStudent({ ...newStudent, year: e.target.value })}
                                >
                                    <option value="">Select Year</option>
                                    <option value="FE">FE</option>
                                    <option value="SE">SE</option>
                                    <option value="TE">TE</option>
                                    <option value="BE">BE</option>
                                </select>
                            </div>
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="password">Password</Label>
                            <Input id="password" type="password" required minLength={6} value={newStudent.password} onChange={e => setNewStudent({ ...newStudent, password: e.target.value })} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="mobile">Mobile (Optional)</Label>
                            <Input id="mobile" value={newStudent.mobile} onChange={e => setNewStudent({ ...newStudent, mobile: e.target.value })} />
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
                            <Button type="submit" disabled={createLoading}>{createLoading ? 'Creating...' : 'Create Account'}</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default MonitorStudents;
