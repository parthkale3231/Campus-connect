const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    // ============================================
    // 🔹 REGISTRATION FIELDS (Mandatory at signup)
    // ============================================
    fullName: {
        type: String,
        required: [true, 'Full name is required'],
        trim: true
    },
    email: {
        type: String,
        required: [true, 'College email is required'],
        unique: true,
        lowercase: true,
        trim: true,
        validate: {
            validator: function (email) {
                const allowedDomains = ['@vit.edu', '@pict.edu'];
                return allowedDomains.some(domain => email.endsWith(domain));
            },
            message: 'Please use a valid college email (@vit.edu or @pict.edu)'
        }
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [6, 'Password must be at least 6 characters'],
        select: false
    },
    rollNumber: {
        type: String,
        required: [true, 'Roll number is required'],
        unique: true,
        trim: true,
        uppercase: true
    },
    department: {
        type: String,
        required: [true, 'Department is required'],
        trim: true
    },
    year: {
        type: String,
        required: [true, 'Year of study is required'],
        enum: ['FE', 'SE', 'TE', 'BE']
    },

    // ============================================
    // 🔹 SECTION 1: PERSONAL INFORMATION
    // ============================================
    personalInfo: {
        mobile: String,
        dateOfBirth: Date,
        gender: {
            type: String,
            enum: ['Male', 'Female', 'Other', '']
        },
        currentAddress: String,
        linkedIn: String,
        github: String,
        aboutMe: String, // "basic all type que" - General intro
        languagesKnown: [String],
        hobbies: [String], // "habbits"
        strengths: [String],
        weaknesses: [String]
    },

    // ============================================
    // 🔹 SECTION 2: ACADEMIC DETAILS
    // ============================================
    academicDetails: {
        tenth: {
            boardName: String,
            schoolName: String,
            passingYear: Number,
            percentage: Number
        },
        twelfth: {
            boardName: String,
            collegeName: String, // "school name" equivalent for 12th/Diploma
            stream: String, // Science, Commerce, Arts
            passingYear: Number,
            percentage: Number,
            isDiploma: { type: Boolean, default: false } // Option for Diploma
        },
        diploma: { // Explicit diploma object if they prefer structure over flag
            collegeName: String,
            branch: String,
            passingYear: Number,
            percentage: Number
        },
        currentDegree: {
            degreeName: String,
            branch: String,
            currentYear: String,
            currentCGPA: Number,
            latestSGPA: Number,
            hasBacklogs: {
                type: Boolean,
                default: false
            },
            backlogCount: {
                type: Number,
                default: 0
            }
        }
    },

    // ============================================
    // 🔹 SECTION 3: SKILLS & INTERESTS
    // ============================================
    skillsAndInterests: {
        technicalSkills: {
            programmingLanguages: [String],
            frameworks: [String],
            databases: [String],
            technologies: [String]
        },
        softSkills: [String],
        areasOfInterest: {
            domains: [String],
            preferredRoles: [String]
        }
    },

    // ============================================
    // 🔹 SECTION 4: PROJECTS & EXPERIENCE
    // ============================================
    projectsAndExperience: {
        projects: [{
            title: String,
            description: String,
            technologiesUsed: [String],
            githubLink: String,
            liveLink: String
        }],
        internships: [{
            companyName: String,
            role: String,
            duration: String,
            description: String,
            startDate: Date,
            endDate: Date
        }]
    },

    // ============================================
    // 🔹 SECTION 5: CAREER PREFERENCES
    // ============================================
    careerPreferences: {
        dreamCompanies: [String],
        preferredLocations: [String],
        workMode: {
            type: String,
            enum: ['Onsite', 'Remote', 'Hybrid', '']
        },
        jobType: {
            type: String,
            enum: ['Internship', 'Full-time', 'Both', '']
        },
        expectedStipend: Number,
        expectedSalary: Number
    },

    // ============================================
    // 🔹 SECTION 6: RESUME MANAGEMENT
    // ============================================
    resumes: [{
        fileName: String,
        filePath: String,
        resumeType: String, // e.g., 'Web Development', 'AI/ML', 'General'
        isDefault: {
            type: Boolean,
            default: false
        },
        uploadedAt: {
            type: Date,
            default: Date.now
        }
    }],

    // ============================================
    // 🔹 USER PREFERENCES & SETTINGS
    // ============================================
    preferences: {
        emailNotifications: { type: Boolean, default: true },
        statusUpdates: { type: Boolean, default: true },
        weeklyDigest: { type: Boolean, default: false },
        profileVisible: { type: Boolean, default: true },
        showContact: { type: Boolean, default: false }
    },

    // ============================================
    // 🔹 SYSTEM FIELDS
    // ============================================
    accountStatus: {
        type: String,
        enum: ['Active', 'Inactive', 'Suspended'],
        default: 'Active'
    },
    profileCompleted: {
        type: Boolean,
        default: false
    },
    profileCompletionPercentage: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    }
}, {
    timestamps: true
});

// ============================================
// METHODS
// ============================================

// Hash password before saving
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 12);
    next();
});

// Verify password
userSchema.methods.comparePassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

// Get safe user object (without password)
userSchema.methods.toSafeObject = function () {
    const userObject = this.toObject();
    delete userObject.password;
    return userObject;
};

// Calculate profile completion percentage
userSchema.methods.calculateProfileCompletion = function () {
    let completionScore = 0;
    const maxScore = 100;

    // Section 1: Personal Info (15 points)
    if (this.personalInfo?.mobile) completionScore += 3;
    if (this.personalInfo?.dateOfBirth) completionScore += 3;
    if (this.personalInfo?.currentAddress) completionScore += 3;
    if (this.personalInfo?.linkedIn) completionScore += 3;
    if (this.personalInfo?.github) completionScore += 3;

    // Section 2: Academic Details (25 points)
    if (this.academicDetails?.tenth?.boardName) completionScore += 5;
    if (this.academicDetails?.tenth?.percentage) completionScore += 5;
    if (this.academicDetails?.twelfth?.instituteName) completionScore += 5;
    if (this.academicDetails?.twelfth?.percentage) completionScore += 5;
    if (this.academicDetails?.currentDegree?.currentCGPA) completionScore += 5;

    // Section 3: Skills (20 points)
    if (this.skillsAndInterests?.technicalSkills?.programmingLanguages?.length > 0) completionScore += 7;
    if (this.skillsAndInterests?.technicalSkills?.frameworks?.length > 0) completionScore += 7;
    if (this.skillsAndInterests?.areasOfInterest?.domains?.length > 0) completionScore += 6;

    // Section 4: Projects & Experience (20 points)
    if (this.projectsAndExperience?.projects?.length > 0) completionScore += 10;
    if (this.projectsAndExperience?.internships?.length > 0) completionScore += 10;

    // Section 5: Career Preferences (10 points)
    if (this.careerPreferences?.dreamCompanies?.length > 0) completionScore += 5;
    if (this.careerPreferences?.preferredLocations?.length > 0) completionScore += 5;

    // Section 6: Resume (10 points)
    if (this.resumes?.length > 0) completionScore += 10;

    this.profileCompletionPercentage = Math.min(completionScore, maxScore);

    // Mark profile as completed if >= 70%
    this.profileCompleted = this.profileCompletionPercentage >= 70;

    return this.profileCompletionPercentage;
};

module.exports = mongoose.model('User', userSchema);
