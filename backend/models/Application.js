const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
    // ============================================
    // 🔹 CORE REFERENCES
    // ============================================
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    jobOffer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'JobOffer',
        required: true
    },
    company: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company',
        required: true
    },

    // ============================================
    // 🔹 APPLICATION STATUS FLOW
    // ============================================
    status: {
        type: String,
        enum: ['Applied', 'Shortlisted', 'Interview Scheduled', 'Test Scheduled', 'Selected', 'Rejected', 'Withdrawn'],
        default: 'Applied'
    },

    // ============================================
    // 🔹 INTERVIEW/TEST SCHEDULING
    // ============================================
    interviewDetails: {
        scheduledDate: Date,
        scheduledTime: String,
        mode: {
            type: String,
            enum: ['Online', 'Offline', 'Hybrid', '']
        },
        location: String, // Physical location or meeting link
        instructions: String,
        duration: String // e.g., "1 hour"
    },

    // ============================================
    // 🔹 FEEDBACK & NOTES
    // ============================================
    companyNotes: {
        type: String,
        trim: true
    },
    feedbackToStudent: {
        type: String,
        trim: true
    },

    // ============================================
    // 🔹 APPLICATION DETAILS
    // ============================================
    resumeUsed: {
        fileName: String,
        filePath: String
    },
    coverLetter: {
        type: String,
        trim: true
    },
    appliedAt: {
        type: Date,
        default: Date.now
    },

    // ============================================
    // 🔹 STATUS HISTORY & TRACKING
    // ============================================
    statusHistory: [{
        status: {
            type: String,
            enum: ['Applied', 'Shortlisted', 'Interview Scheduled', 'Test Scheduled', 'Selected', 'Rejected', 'Withdrawn']
        },
        changedAt: {
            type: Date,
            default: Date.now
        },
        changedBy: String, // Company contact person or Admin
        notes: String
    }],

    // ============================================
    // 🔹 WITHDRAWAL
    // ============================================
    isWithdrawn: {
        type: Boolean,
        default: false
    },
    withdrawnAt: Date,
    withdrawalReason: String,

    // ============================================
    // 🔹 METADATA
    // ============================================
    lastUpdatedBy: {
        type: String
    },
    viewedByCompany: {
        type: Boolean,
        default: false
    },
    viewedAt: Date

}, {
    timestamps: true
});

// ============================================
// INDEXES
// ============================================
applicationSchema.index({ user: 1, jobOffer: 1 }, { unique: true });
applicationSchema.index({ company: 1, status: 1 });
applicationSchema.index({ jobOffer: 1, status: 1 });
applicationSchema.index({ status: 1, appliedAt: -1 });

// ============================================
// MIDDLEWARE
// ============================================

// Add to status history before saving
applicationSchema.pre('save', function (next) {
    if (this.isModified('status') && !this.isNew) {
        this.statusHistory.push({
            status: this.status,
            changedAt: new Date(),
            changedBy: this.lastUpdatedBy || 'System'
        });
    }
    next();
});

// Update job offer statistics after status change
applicationSchema.post('save', async function (doc) {
    const JobOffer = mongoose.model('JobOffer');

    try {
        const stats = await mongoose.model('Application').aggregate([
            { $match: { jobOffer: doc.jobOffer } },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        const updates = {
            totalApplications: 0,
            shortlistedCount: 0,
            selectedCount: 0,
            rejectedCount: 0
        };

        stats.forEach(stat => {
            if (stat._id === 'Shortlisted' || stat._id === 'Interview Scheduled' || stat._id === 'Test Scheduled') {
                updates.shortlistedCount += stat.count;
            }
            if (stat._id === 'Selected') {
                updates.selectedCount += stat.count;
            }
            if (stat._id === 'Rejected') {
                updates.rejectedCount += stat.count;
            }
            if (stat._id !== 'Withdrawn') {
                updates.totalApplications += stat.count;
            }
        });

        await JobOffer.findByIdAndUpdate(doc.jobOffer, updates);
    } catch (error) {
        console.error('Error updating job stats:', error);
    }
});

// ============================================
// METHODS
// ============================================

// Check if application can be withdrawn
applicationSchema.methods.canWithdraw = function () {
    return this.status !== 'Selected' && this.status !== 'Rejected' && !this.isWithdrawn;
};

// Get current stage progress (for progress bar)
applicationSchema.methods.getProgressStage = function () {
    const stages = {
        'Applied': 1,
        'Shortlisted': 2,
        'Interview Scheduled': 3,
        'Test Scheduled': 3,
        'Selected': 4,
        'Rejected': 4,
        'Withdrawn': 0
    };
    return stages[this.status] || 0;
};

module.exports = mongoose.model('Application', applicationSchema);
