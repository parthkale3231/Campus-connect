/**
 * Calculate profile completeness percentage
 * @param {Object} user - User object
 * @returns {Number} - Completeness percentage
 */
const calculateProfileCompleteness = (user) => {
    let completeness = 0;

    // Basic Information (40%)
    if (user.firstName && user.lastName) completeness += 10;
    if (user.email) completeness += 5;
    if (user.phone) completeness += 5;
    if (user.dateOfBirth) completeness += 5;
    if (user.gender) completeness += 5;

    // Education (30%)
    if (user.rollNumber) completeness += 5;
    if (user.department) completeness += 10;
    if (user.year) completeness += 5;
    if (user.cgpa) completeness += 10;

    // Skills & Experience (20%)
    if (user.skills && user.skills.length > 0) completeness += 15;
    if (user.projects && user.projects.length > 0) completeness += 5;

    // Resume & Links (10%)
    if (user.resume && user.resume.path) completeness += 5;
    if (user.linkedIn || user.github || user.portfolio) completeness += 5;

    return completeness;
};

/**
 * Get missing required fields
 * @param {Object} user - User object
 * @returns {Array} - Array of missing field names
 */
const getMissingFields = (user) => {
    const missingFields = [];

    if (!user.firstName || !user.lastName) missingFields.push('Full Name');
    if (!user.phone) missingFields.push('Phone Number');
    if (!user.department) missingFields.push('Department');
    if (!user.year) missingFields.push('Year');
    if (!user.cgpa) missingFields.push('CGPA');
    if (!user.skills || user.skills.length === 0) missingFields.push('Skills');
    if (!user.resume || !user.resume.path) missingFields.push('Resume');

    return missingFields;
};

/**
 * Validate profile data
 * @param {Object} profileData - Profile data to validate
 * @returns {Object} - Validation result
 */
const validateProfileData = (profileData) => {
    const errors = [];

    if (profileData.cgpa && (profileData.cgpa < 0 || profileData.cgpa > 10)) {
        errors.push('CGPA must be between 0 and 10');
    }

    if (profileData.backlogs && profileData.backlogs < 0) {
        errors.push('Backlogs cannot be negative');
    }

    if (profileData.phone && !/^\d{10}$/.test(profileData.phone.replace(/[-()\s]/g, ''))) {
        errors.push('Phone number must be 10 digits');
    }

    if (profileData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileData.email)) {
        errors.push('Invalid email format');
    }

    return {
        isValid: errors.length === 0,
        errors
    };
};

module.exports = {
    calculateProfileCompleteness,
    getMissingFields,
    validateProfileData
};
