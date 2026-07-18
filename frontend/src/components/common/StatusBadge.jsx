import React from 'react';
import { Badge } from '../ui/badge';
import { cn } from '../../lib/utils';

const StatusBadge = ({ status }) => {
    const variants = {
        applied: { variant: 'default', text: 'Applied' },
        shortlisted: { variant: 'warning', text: 'Shortlisted' },
        interview: { variant: 'default', text: 'Interview' },
        selected: { variant: 'success', text: 'Selected' },
        rejected: { variant: 'danger', text: 'Rejected' },
        pending: { variant: 'secondary', text: 'Pending' },
        active: { variant: 'success', text: 'Active' },
        closed: { variant: 'secondary', text: 'Closed' },
    };

    const config = variants[status] || variants.pending;

    return (
        <Badge variant={config.variant}>
            {config.text}
        </Badge>
    );
};

export default StatusBadge;
