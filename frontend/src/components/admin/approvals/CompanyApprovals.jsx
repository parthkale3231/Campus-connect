import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Button } from '../../ui/button';
import StatusBadge from '../../common/StatusBadge';
import { CheckCircle, XCircle, Eye } from 'lucide-react';
import mockCompanies from '../../../data/mockCompanies';

const CompanyApprovals = () => {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Company Approvals</h1>
                <p className="text-gray-600 mt-1">Review and approve company registrations</p>
            </div>

            <div className="grid grid-cols-1 gap-4">
                {mockCompanies.map((company, index) => (
                    <Card key={company.id || index}>
                        <CardHeader>
                            <div className="flex justify-between items-start">
                                <div>
                                    <CardTitle>{company.name}</CardTitle>
                                    <p className="text-sm text-gray-600 mt-1">{company.industry}</p>
                                </div>
                                <StatusBadge status={company.approvalStatus === 'approved' ? 'active' : 'pending'} />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="grid md:grid-cols-2 gap-4 mb-4">
                                <div className="space-y-2 text-sm">
                                    <div>
                                        <span className="text-gray-600">Location:</span>
                                        <span className="font-medium ml-2">{company.location}</span>
                                    </div>
                                    <div>
                                        <span className="text-gray-600">Company Size:</span>
                                        <span className="font-medium ml-2">{company.size} employees</span>
                                    </div>
                                    <div>
                                        <span className="text-gray-600">Founded:</span>
                                        <span className="font-medium ml-2">{company.foundedYear}</span>
                                    </div>
                                </div>
                                <div className="space-y-2 text-sm">
                                    {company.contactPerson && (
                                        <>
                                            <div>
                                                <span className="text-gray-600">Contact Person:</span>
                                                <span className="font-medium ml-2">{company.contactPerson.name}</span>
                                            </div>
                                            <div>
                                                <span className="text-gray-600">Email:</span>
                                                <span className="font-medium ml-2">{company.contactPerson.email}</span>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>

                            {company.approvalStatus === 'pending' ? (
                                <div className="flex gap-2">
                                    <Button size="sm" className="bg-green-600 hover:bg-green-700">
                                        <CheckCircle className="w-4 h-4 mr-2" />
                                        Approve
                                    </Button>
                                    <Button size="sm" variant="outline" className="text-red-600">
                                        <XCircle className="w-4 h-4 mr-2" />
                                        Reject
                                    </Button>
                                    <Button size="sm" variant="outline">
                                        <Eye className="w-4 h-4 mr-2" />
                                        View Details
                                    </Button>
                                </div>
                            ) : (
                                <div className="flex gap-2">
                                    <Button size="sm" variant="outline">
                                        <Eye className="w-4 h-4 mr-2" />
                                        View Details
                                    </Button>
                                    <span className="text-sm text-gray-600 py-2">Approved on {company.approvalDate}</span>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
};

export default CompanyApprovals;
