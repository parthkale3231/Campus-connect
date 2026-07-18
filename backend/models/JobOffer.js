const mongoose = require('mongoose');

const jobOfferSchema = new mongoose.Schema({
    // ============================================
    // 🔹 COMPANY REFERENCE
    // ============================================
    company: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company',
        required: true
    },

    // ============================================
    // 🔹 SECTION 1: BASIC OFFER INFORMATION
    // ============================================
    jobTitle: {
        type: String,
        required: [true, 'Job title is required'],
        trim: true
    },
    offerType: {
        type: String,
        required: [true, 'Offer type is required'],
        enum: ['Internship', 'Full-Time', 'Part-Time']
    },
    jobDescription: {
        type: String,
        required: [true, 'Job description is required'],
        trim: true
    },
    department: {
        type: String,
        required: [true, 'Department is required'],
        trim: true
    },

    // ============================================
    // 🔹 SECTION 2: SKILLS & ELIGIBILITY CRITERIA
    // ============================================
    requiredSkills: [{
        type: String,
        trim: true
    }],
    eligibilityCriteria: {
        minimumCGPA: {
            type: Number,
            min: 0,
            max: 10
        },
        allowedBranches: [{
            type: String
        }],
        allowedYears: [{
            type: String,
            enum: ['FE', 'SE', 'TE', 'BE']
        }],
        maxBacklogs: {
            type: Number,
            default: 0
        }
    },
    numberOfOpenings: {
        type: Number,
        required: [true, 'Number of openings is required'],
        min: 1
    },

    // ============================================
    // 🔹 SECTION 3: INTERNSHIP/JOB DETAILS
    // ============================================
    duration: {
        type: String, // e.g., "3 months", "6 months", "Permanent"
        trim: true
    },
    compensation: {
        isPaid: {
            type: Boolean,
            default: true
        },
        amount: {
            type: Number,
            min: 0
        },
        currency: {
            type: String,
            default: 'INR'
        }
    },
    workMode: {
        type: String,
        required: [true, 'Work mode is required'],
        enum: ['Onsite', 'Remote', 'Hybrid']
    },
    workLocation: {
        type: String,
        trim: true
    },

    // ============================================
    // 🔹 SECTION 4: APPLICATION & SELECTION
    // ============================================
    applicationDeadline: {
        type: Date,
        required: [true, 'Application deadline is required']
    },
    selectionProcess: {
        type: String,
        trim: true
    },
    expectedJoiningDate: {
        type: Date
    },

    // ============================================
    // 🔹 SYSTEM FIELDS
    // ============================================
    status: {
        type: String,
        enum: ['Active', 'Inactive', 'Closed', 'Draft'],
        default: 'Active'
    },

    // Application Statistics
    totalApplications: {
        type: Number,
        default: 0
    },
    shortlistedCount: {
        type: Number,
        default: 0
    },
    selectedCount: {
        type: Number,
        default: 0
    },
    rejectedCount: {
        type: Number,
        default: 0
    },

    // Metadata
    postedBy: {
        type: String // Company contact person who posted
    },
    lastModifiedBy: {
        type: String
    }
}, {
    timestamps: true
});

// ============================================
// INDEXES
// ============================================
jobOfferSchema.index({ company: 1, status: 1 });
jobOfferSchema.index({ status: 1, applicationDeadline: 1 });
jobOfferSchema.index({ jobTitle: 'text', jobDescription: 'text', department: 'text' });

// ============================================
// METHODS
// ============================================

// Check if job is still accepting applications
jobOfferSchema.methods.isAcceptingApplications = function () {
    return (
        this.status === 'Active' &&
        new Date() <= this.applicationDeadline &&
        this.totalApplications < this.numberOfOpenings * 10 // Allow 10x applicants per opening
    );
};

// Check if student is eligible
jobOfferSchema.methods.isStudentEligible = function (student) {
    const criteria = this.eligibilityCriteria;

    // Check CGPA
    if (criteria.minimumCGPA && student.academicDetails?.currentDegree?.currentCGPA < criteria.minimumCGPA) {
        return { eligible: false, reason: `Minimum CGPA required: ${criteria.minimumCGPA}` };
    }

    // Check branch
    if (criteria.allowedBranches?.length > 0 && !criteria.allowedBranches.includes(student.department)) {
        return { eligible: false, reason: 'Your branch is not eligible for this position' };
    }

    // Check year
    if (criteria.allowedYears?.length > 0 && !criteria.allowedYears.includes(student.year)) {
        return { eligible: false, reason: 'Your year of study is not eligible' };
    }

    // Check backlogs
    if (student.academicDetails?.currentDegree?.backlogCount > (criteria.maxBacklogs || 0)) {
        return { eligible: false, reason: `Maximum ${criteria.maxBacklogs || 0} backlogs allowed` };
    }

    return { eligible: true };
};

module.exports = mongoose.model('JobOffer', jobOfferSchema);
