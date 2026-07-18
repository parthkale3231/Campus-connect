import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
    return twMerge(clsx(inputs));
}

export function formatDate(date) {
    return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

export function getMatchPercentage(studentSkills, requiredSkills) {
    if (!studentSkills || !requiredSkills) return 0;

    const matchedSkills = studentSkills.filter(skill =>
        requiredSkills.some(req =>
            req.toLowerCase() === skill.toLowerCase()
        )
    );

    return Math.round((matchedSkills.length / requiredSkills.length) * 100);
}

export function getStatusColor(status) {
    const colors = {
        applied: 'bg-blue-100 text-blue-700 border-blue-200',
        shortlisted: 'bg-amber-100 text-amber-700 border-amber-200',
        selected: 'bg-green-100 text-green-700 border-green-200',
        rejected: 'bg-red-100 text-red-700 border-red-200',
        pending: 'bg-gray-100 text-gray-700 border-gray-200',
    };
    return colors[status] || colors.pending;
}
