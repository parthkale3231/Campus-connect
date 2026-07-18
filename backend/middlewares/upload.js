const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { FILE_LIMITS } = require('../config/constants');

// Ensure upload directory exists
const uploadDir = process.env.UPLOAD_DIR || 'uploads/resumes';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Storage configuration
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        const name = path.basename(file.originalname, ext);
        cb(null, `${name}-${uniqueSuffix}${ext}`);
    }
});

// File filter
const fileFilter = (req, file, cb) => {
    if (FILE_LIMITS.ALLOWED_RESUME_TYPES.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type. Only PDF and DOC files are allowed.'), false);
    }
};

// Multer configuration
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: FILE_LIMITS.MAX_RESUME_SIZE
    }
});

// Middleware for single file upload
const uploadResume = upload.single('resume');

// Error handling middleware for multer
const handleUploadError = (err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                status: 'error',
                message: 'File size too large. Maximum size is 5MB'
            });
        }
        return res.status(400).json({
            status: 'error',
            message: err.message
        });
    } else if (err) {
        return res.status(400).json({
            status: 'error',
            message: err.message
        });
    }
    next();
};

module.exports = {
    uploadResume,
    handleUploadError
};
