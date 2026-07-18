import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Badge } from '../../ui/badge';
import { Button } from '../../ui/button';
import { Search, Shield, ShieldOff, Plus } from 'lucide-react';
import { adminService } from '../../../lib/services/adminService';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '../../ui/dialog';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';

const MonitorCompanies = () => {
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    // Create Company State
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [newCompany, setNewCompany] = useState({
        companyName: '',
        email: '',
        password: '',
        industry: '',
        location: ''
    });
    const [createLoading, setCreateLoading] = useState(false);

    const fetchCompanies = async () => {
        try {
            setLoading(true);
            const response = await adminService.getAllCompanies({ limit: 50 });
            if (response.status === 'success') {
                setCompanies(response.data);
            }
        } catch (error) {
            console.error("Failed to fetch companies", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCompanies();
    }, []);

    const handleCreateCompany = async (e) => {
        e.preventDefault();
        setCreateLoading(true);
        try {
            const res = await adminService.createCompany(newCompany);
            if (res.success) {
                setIsCreateOpen(false);
                setNewCompany({ companyName: '', email: '', password: '', industry: '', location: '' });
                fetchCompanies(); // Refresh list
                alert('Company created successfully!');
            }
        } catch (error) {
            alert(error.message || "Failed to create company");
        } finally {
            setCreateLoading(false);
        }
    };

    const toggleCompanyStatus = async (id, currentStatus) => {
        const newStatus = currentStatus === 'Active' ? 'Inactive' : 'Active';
        if (!window.confirm(`Are you sure you want to ${newStatus === 'Active' ? 'activate' : 'deactivate'} this company?`)) return;

        try {
            await adminService.updateCompanyStatus(id, newStatus);
            fetchCompanies();
        } catch (error) {
            console.error("Failed to update status", error);
        }
    };

    const filteredCompanies = companies.filter(c =>
        c.companyName.toLowerCase().includes(search.toLowerCase()) ||
        c.email.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Monitor Companies</h1>
                    <p className="text-gray-600">Overview of registered companies and their status.</p>
                </div>
                <div className="flex gap-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                            type="text"
                            placeholder="Search companies..."
                            className="pl-9 w-64"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <Button onClick={() => setIsCreateOpen(true)}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Company
                    </Button>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Registered Companies</CardTitle>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="text-center py-4">Loading companies...</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-gray-50 text-gray-600 font-medium">
                                    <tr>
                                        <th className="px-4 py-3">Company Name</th>
                                        <th className="px-4 py-3">Industry</th>
                                        <th className="px-4 py-3">Location</th>
                                        <th className="px-4 py-3">Contact</th>
                                        <th className="px-4 py-3">Status</th>
                                        <th className="px-4 py-3 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {filteredCompanies.length > 0 ? (
                                        filteredCompanies.map((company) => (
                                            <tr key={company._id} className="hover:bg-gray-50">
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                                                            {company.companyName.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <div className="font-medium text-gray-900">{company.companyName}</div>
                                                            <div className="text-xs text-gray-500">{company.email}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-gray-600">{company.industry || 'N/A'}</td>
                                                <td className="px-4 py-3 text-gray-600">{company.location || 'N/A'}</td>
                                                <td className="px-4 py-3 text-gray-600">{company.contactNumber || 'N/A'}</td>
                                                <td className="px-4 py-3">
                                                    <Badge variant={company.accountStatus === 'Active' ? "success" : "secondary"}>
                                                        {company.accountStatus}
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-3 text-right">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className={company.accountStatus === 'Active' ? "text-red-500 hover:text-red-700" : "text-green-500 hover:text-green-700"}
                                                        onClick={() => toggleCompanyStatus(company._id, company.accountStatus)}
                                                        title={company.accountStatus === 'Active' ? "Deactivate Company" : "Activate Company"}
                                                    >
                                                        {company.accountStatus === 'Active' ? <ShieldOff className="w-4 h-4" /> : <Shield className="w-4 h-4" />}
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="6" className="px-4 py-8 text-center text-gray-500">
                                                No companies found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Create Company Modal */}
            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>Create Company Account</DialogTitle>
                        <DialogDescription>
                            Create a new company account manually.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreateCompany} className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="companyName">Company Name</Label>
                            <Input id="companyName" required value={newCompany.companyName} onChange={e => setNewCompany({ ...newCompany, companyName: e.target.value })} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" type="email" required value={newCompany.email} onChange={e => setNewCompany({ ...newCompany, email: e.target.value })} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="industry">Industry</Label>
                            <Input id="industry" value={newCompany.industry} onChange={e => setNewCompany({ ...newCompany, industry: e.target.value })} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="location">Head Office Location</Label>
                            <Input id="location" value={newCompany.location} onChange={e => setNewCompany({ ...newCompany, location: e.target.value })} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="password">Password</Label>
                            <Input id="password" type="password" required minLength={6} value={newCompany.password} onChange={e => setNewCompany({ ...newCompany, password: e.target.value })} />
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

export default MonitorCompanies;
