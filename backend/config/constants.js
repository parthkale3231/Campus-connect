// Application-wide constants

// User roles
const USER_ROLES = {
    STUDENT: 'student',
    COMPANY: 'company',
    ADMIN: 'admin'
};

// Application status
const APPLICATION_STATUS = {
    PENDING: 'pending',
    SHORTLISTED: 'shortlisted',
    REJECTED: 'rejected',
    SELECTED: 'selected',
    WITHDRAWN: 'withdrawn'
};

// Job offer status
const JOB_STATUS = {
    ACTIVE: 'active',
    INACTIVE: 'inactive',
    CLOSED: 'closed',
    DRAFT: 'draft'
};

// Profile completion sections
const PROFILE_SECTIONS = {
    PERSONAL_INFO: 'personalInfo',
    EDUCATION: 'education',
    SKILLS: 'skills',
    EXPERIENCE: 'experience',
    RESUME: 'resume'
};

// File upload limits
const FILE_LIMITS = {
    MAX_RESUME_SIZE: 5 * 1024 * 1024, // 5MB
    ALLOWED_RESUME_TYPES: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
};

module.exports = {
    USER_ROLES,
    APPLICATION_STATUS,
    JOB_STATUS,
    PROFILE_SECTIONS,
    FILE_LIMITS
};
