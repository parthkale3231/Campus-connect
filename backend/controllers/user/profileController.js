const User = require('../../models/User');
const { sendSuccess, sendError } = require('../../utils/responseHelper');

/**
 * Get complete user profile
 * @route GET /api/user/profile
 */
const getProfile = async (req, res, next) => {
    try {
        console.log('[PROFILE] Getting profile. Session:', req.session?.userId ? 'Valid' : 'Invalid');

        if (!req.session || !req.session.userId) {
            return sendError(res, 401, 'Session not found. Please login again.');
        }

        const user = await User.findById(req.session.userId);

        if (!user) {
            console.error('[PROFILE] User not found for ID:', req.session.userId);
            return sendError(res, 404, 'User not found');
        }

        // Calculate profile completion
        const completion = user.calculateProfileCompletion();
        await user.save();

        const userData = user.toSafeObject();
        console.log('[PROFILE] Profile retrieved successfully for:', user.email);

        sendSuccess(res, 200, 'Profile retrieved successfully', {
            user: userData,
            profileCompletionPercentage: completion
        });
    } catch (error) {
        console.error('[PROFILE] Error getting profile:', error);
        next(error);
    }
};

/**
 * Update Section 1: Personal Information
 * @route PUT /api/user/profile/personal-info
 */
const updatePersonalInfo = async (req, res, next) => {
    try {
        const { mobile, dateOfBirth, gender, currentAddress, linkedIn, github, aboutMe, languagesKnown, hobbies, strengths, weaknesses } = req.body;

        const user = await User.findById(req.session.userId);
        if (!user) {
            return sendError(res, 404, 'User not found');
        }

        user.personalInfo = {
            mobile,
            dateOfBirth,
            gender,
            currentAddress,
            linkedIn,
            github,
            aboutMe,
            languagesKnown,
            hobbies,
            strengths,
            weaknesses
        };

        user.calculateProfileCompletion();
        await user.save();

        sendSuccess(res, 200, 'Personal information updated successfully', {
            personalInfo: user.personalInfo,
            profileCompletionPercentage: user.profileCompletionPercentage
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update Section 2: Academic Details
 * @route PUT /api/user/profile/academic-details
 */
const updateAcademicDetails = async (req, res, next) => {
    try {
        const { tenth, twelfth, diploma, currentDegree } = req.body;

        const user = await User.findById(req.session.userId);
        if (!user) {
            return sendError(res, 404, 'User not found');
        }

        user.academicDetails = {
            tenth,
            twelfth,
            diploma,
            currentDegree
        };

        user.calculateProfileCompletion();
        await user.save();

        sendSuccess(res, 200, 'Academic details updated successfully', {
            academicDetails: user.academicDetails,
            profileCompletionPercentage: user.profileCompletionPercentage
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update Section 3: Skills & Interests
 * @route PUT /api/user/profile/skills-interests
 */
const updateSkillsAndInterests = async (req, res, next) => {
    try {
        const { technicalSkills, softSkills, areasOfInterest } = req.body;

        const user = await User.findById(req.session.userId);
        if (!user) {
            return sendError(res, 404, 'User not found');
        }

        user.skillsAndInterests = {
            technicalSkills,
            softSkills,
            areasOfInterest
        };

        user.calculateProfileCompletion();
        await user.save();

        sendSuccess(res, 200, 'Skills and interests updated successfully', {
            skillsAndInterests: user.skillsAndInterests,
            profileCompletionPercentage: user.profileCompletionPercentage
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update Section 4: Projects & Experience
 * @route PUT /api/user/profile/projects-experience
 */
const updateProjectsAndExperience = async (req, res, next) => {
    try {
        const { projects, internships } = req.body;

        const user = await User.findById(req.session.userId);
        if (!user) {
            return sendError(res, 404, 'User not found');
        }

        user.projectsAndExperience = {
            projects: projects || [],
            internships: internships || []
        };

        user.calculateProfileCompletion();
        await user.save();

        sendSuccess(res, 200, 'Projects and experience updated successfully', {
            projectsAndExperience: user.projectsAndExperience,
            profileCompletionPercentage: user.profileCompletionPercentage
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update Section 5: Career Preferences
 * @route PUT /api/user/profile/career-preferences
 */
const updateCareerPreferences = async (req, res, next) => {
    try {
        const { dreamCompanies, preferredLocations, workMode, jobType, expectedStipend, expectedSalary } = req.body;

        const user = await User.findById(req.session.userId);
        if (!user) {
            return sendError(res, 404, 'User not found');
        }

        user.careerPreferences = {
            dreamCompanies,
            preferredLocations,
            workMode,
            jobType,
            expectedStipend,
            expectedSalary
        };

        user.calculateProfileCompletion();
        await user.save();

        sendSuccess(res, 200, 'Career preferences updated successfully', {
            careerPreferences: user.careerPreferences,
            profileCompletionPercentage: user.profileCompletionPercentage
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Upload resume (Section 6)
 * @route POST /api/user/profile/resume
 */
const uploadResume = async (req, res, next) => {
    try {
        if (!req.file) {
            return sendError(res, 400, 'Please upload a PDF file');
        }

        const { resumeType, isDefault } = req.body;

        const user = await User.findById(req.session.userId);
        if (!user) {
            return sendError(res, 404, 'User not found');
        }

        // If this resume is set as default, unset all others
        if (isDefault === 'true' || isDefault === true) {
            user.resumes.forEach(resume => {
                resume.isDefault = false;
            });
        }

        // Add new resume
        user.resumes.push({
            fileName: req.file.filename,
            filePath: req.file.path,
            resumeType: resumeType || 'General',
            isDefault: isDefault === 'true' || isDefault === true || user.resumes.length === 0
        });

        user.calculateProfileCompletion();
        await user.save();

        sendSuccess(res, 200, 'Resume uploaded successfully', {
            resumes: user.resumes,
            profileCompletionPercentage: user.profileCompletionPercentage
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Delete resume
 * @route DELETE /api/user/profile/resume/:resumeId
 */
const deleteResume = async (req, res, next) => {
    try {
        const { resumeId } = req.params;

        const user = await User.findById(req.session.userId);
        if (!user) {
            return sendError(res, 404, 'User not found');
        }

        user.resumes = user.resumes.filter(resume => resume._id.toString() !== resumeId);

        // If deleted resume was default and other resumes exist, make first one default
        if (user.resumes.length > 0 && !user.resumes.some(r => r.isDefault)) {
            user.resumes[0].isDefault = true;
        }

        user.calculateProfileCompletion();
        await user.save();

        sendSuccess(res, 200, 'Resume deleted successfully', {
            resumes: user.resumes,
            profileCompletionPercentage: user.profileCompletionPercentage
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Set default resume
 * @route PUT /api/user/profile/resume/:resumeId/set-default
 */
const setDefaultResume = async (req, res, next) => {
    try {
        const { resumeId } = req.params;

        const user = await User.findById(req.session.userId);
        if (!user) {
            return sendError(res, 404, 'User not found');
        }

        // Unset all defaults
        user.resumes.forEach(resume => {
            resume.isDefault = resume._id.toString() === resumeId;
        });

        await user.save();

        sendSuccess(res, 200, 'Default resume updated successfully', {
            resumes: user.resumes
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get profile completion status
 * @route GET /api/user/profile/completion-status
 */
const getProfileCompletionStatus = async (req, res, next) => {
    try {
        const user = await User.findById(req.session.userId);
        if (!user) {
            return sendError(res, 404, 'User not found');
        }

        const completion = user.calculateProfileCompletion();
        await user.save();

        const sectionStatus = {
            personalInfo: !!(user.personalInfo?.mobile && user.personalInfo?.dateOfBirth),
            academicDetails: !!(user.academicDetails?.tenth?.boardName && user.academicDetails?.currentDegree?.currentCGPA),
            skillsAndInterests: !!(user.skillsAndInterests?.technicalSkills?.programmingLanguages?.length > 0),
            projectsAndExperience: !!(user.projectsAndExperience?.projects?.length > 0),
            careerPreferences: !!(user.careerPreferences?.dreamCompanies?.length > 0),
            resumes: user.resumes?.length > 0
        };

        sendSuccess(res, 200, 'Profile completion status', {
            overallCompletion: completion,
            profileCompleted: user.profileCompleted,
            sectionStatus
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update user preferences (notifications, privacy)
 * @route PUT /api/user/profile/preferences
 */
const updatePreferences = async (req, res, next) => {
    try {
        const { emailNotifications, statusUpdates, weeklyDigest, profileVisible, showContact } = req.body;

        const user = await User.findById(req.session.userId);
        if (!user) {
            return sendError(res, 404, 'User not found');
        }

        user.preferences = {
            emailNotifications: emailNotifications !== undefined ? emailNotifications : user.preferences?.emailNotifications ?? true,
            statusUpdates: statusUpdates !== undefined ? statusUpdates : user.preferences?.statusUpdates ?? true,
            weeklyDigest: weeklyDigest !== undefined ? weeklyDigest : user.preferences?.weeklyDigest ?? false,
            profileVisible: profileVisible !== undefined ? profileVisible : user.preferences?.profileVisible ?? true,
            showContact: showContact !== undefined ? showContact : user.preferences?.showContact ?? false
        };

        await user.save();

        sendSuccess(res, 200, 'Preferences updated successfully', {
            preferences: user.preferences
        });
    } catch (error) {
        next(error);
    }
};


module.exports = {
    getProfile,
    updatePersonalInfo,
    updateAcademicDetails,
    updateSkillsAndInterests,
    updateProjectsAndExperience,
    updateCareerPreferences,
    uploadResume,
    deleteResume,
    setDefaultResume,
    getProfileCompletionStatus,
    updatePreferences
};
