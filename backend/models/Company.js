const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const companySchema = new mongoose.Schema({
    // ============================================
    // 🔹 AUTHENTICATION FIELDS (Predefined)
    // ============================================
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        select: false
    },

    // ============================================
    // 🔹 PASSWORD MANAGEMENT
    // ============================================
    isFirstLogin: {
        type: Boolean,
        default: true
    },
    passwordChangedAt: Date,

    // ============================================
    // 🔹 BASIC INFORMATION
    // ============================================
    companyName: {
        type: String,
        required: [true, 'Company name is required'],
        trim: true
    },
    industry: {
        type: String,
        trim: true
    },
    companyDescription: {
        type: String,
        trim: true
    },
    yearOfEstablishment: {
        type: Number,
        min: 1800,
        max: new Date().getFullYear()
    },

    // ============================================
    // 🔹 LOCATION & CONTACT
    // ============================================
    headOfficeLocation: {
        type: String,
        trim: true
    },
    websiteURL: {
        type: String,
        trim: true
    },
    contactPerson: {
        name: String,
        email: String,
        phone: String
    },

    // ============================================
    // 🔹 ORGANIZATION DETAILS
    // ============================================
    companySize: {
        type: String,
        enum: ['Small', 'Medium', 'Large', '']
    },
    companyType: {
        type: String,
        enum: ['Startup', 'MNC', 'Service', 'Product', '']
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
    },
    isVerified: {
        type: Boolean,
        default: true // Predefined companies are verified
    }
}, {
    timestamps: true
});

// ============================================
// METHODS
// ============================================

// Hash password before saving
companySchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 12);
    next();
});

// Verify password
companySchema.methods.comparePassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

// Get safe company object (without password)
companySchema.methods.toSafeObject = function () {
    const companyObject = this.toObject();
    delete companyObject.password;
    return companyObject;
};

// Calculate profile completion percentage
companySchema.methods.calculateProfileCompletion = function () {
    let completionScore = 0;

    // Basic Information (40 points)
    if (this.companyName) completionScore += 10;
    if (this.industry) completionScore += 10;
    if (this.companyDescription) completionScore += 10;
    if (this.yearOfEstablishment) completionScore += 10;

    // Location & Contact (40 points)
    if (this.headOfficeLocation) completionScore += 10;
    if (this.websiteURL) completionScore += 10;
    if (this.contactPerson?.name) completionScore += 10;
    if (this.contactPerson?.email && this.contactPerson?.phone) completionScore += 10;

    // Organization Details (20 points)
    if (this.companySize) completionScore += 10;
    if (this.companyType) completionScore += 10;

    this.profileCompletionPercentage = completionScore;
    this.profileCompleted = completionScore === 100;

    return completionScore;
};

// Check if company can post jobs
companySchema.methods.canPostJobs = function () {
    return this.profileCompleted && this.accountStatus === 'Active';
};

module.exports = mongoose.model('Company', companySchema);
