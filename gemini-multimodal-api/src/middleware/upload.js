const multer = require('multer');
const path = require('path');
const fs = require('fs-extra');
const config = require('../config/config');

// Ensure upload directory exists
fs.ensureDirSync(config.upload.uploadDir);

// Configure storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Create category-specific subdirectories
    const category = req.params.category || 'general';
    const uploadPath = path.join(config.upload.uploadDir, category);
    fs.ensureDirSync(uploadPath);
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    // Generate unique filename with timestamp
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    const baseName = path.basename(file.originalname, ext);
    cb(null, `${baseName}-${uniqueSuffix}${ext}`);
  }
});

// File filter function
const fileFilter = (req, file, cb) => {
  const category = req.params.category;
  let allowedTypes = [];
  
  switch (category) {
    case 'image':
      allowedTypes = config.upload.allowedMimeTypes.images;
      break;
    case 'document':
      allowedTypes = config.upload.allowedMimeTypes.documents;
      break;
    case 'audio':
      allowedTypes = config.upload.allowedMimeTypes.audio;
      break;
    default:
      // Allow all types for general uploads
      allowedTypes = [
        ...config.upload.allowedMimeTypes.images,
        ...config.upload.allowedMimeTypes.documents,
        ...config.upload.allowedMimeTypes.audio
      ];
  }
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`File type ${file.mimetype} is not allowed for ${category} uploads`), false);
  }
};

// Create multer instance
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: config.upload.maxFileSize,
    files: 5 // Maximum 5 files per request
  }
});

// Error handling middleware
const handleUploadError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    switch (error.code) {
      case 'LIMIT_FILE_SIZE':
        return res.status(400).json({
          error: 'File too large',
          message: `Maximum file size is ${config.upload.maxFileSize / (1024 * 1024)}MB`
        });
      case 'LIMIT_FILE_COUNT':
        return res.status(400).json({
          error: 'Too many files',
          message: 'Maximum 5 files allowed per request'
        });
      case 'LIMIT_UNEXPECTED_FILE':
        return res.status(400).json({
          error: 'Unexpected field',
          message: 'Unexpected file field'
        });
      default:
        return res.status(400).json({
          error: 'Upload error',
          message: error.message
        });
    }
  } else if (error) {
    return res.status(400).json({
      error: 'File validation error',
      message: error.message
    });
  }
  next();
};

// Cleanup middleware to remove uploaded files on error
const cleanupOnError = (req, res, next) => {
  const originalSend = res.send;
  
  res.send = function(data) {
    if (res.statusCode >= 400 && req.files) {
      // Remove uploaded files if there was an error
      const filesToRemove = Array.isArray(req.files) ? req.files : [req.files];
      filesToRemove.forEach(file => {
        if (file && file.path) {
          fs.remove(file.path).catch(err => 
            console.error('Error removing file:', err)
          );
        }
      });
    }
    originalSend.call(this, data);
  };
  
  next();
};

// File validation middleware
const validateFiles = (req, res, next) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({
      error: 'No files uploaded',
      message: 'Please select at least one file to upload'
    });
  }
  
  // Add file metadata to request
  req.filesMetadata = req.files.map(file => ({
    originalName: file.originalname,
    filename: file.filename,
    path: file.path,
    size: file.size,
    mimetype: file.mimetype,
    category: req.params.category || 'general'
  }));
  
  next();
};

module.exports = {
  upload,
  handleUploadError,
  cleanupOnError,
  validateFiles,
  
  // Specific upload configurations
  uploadSingle: upload.single('file'),
  uploadMultiple: upload.array('files', 5),
  uploadFields: upload.fields([
    { name: 'images', maxCount: 3 },
    { name: 'documents', maxCount: 3 },
    { name: 'audio', maxCount: 2 }
  ])
};
