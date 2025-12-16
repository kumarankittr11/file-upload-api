const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema({
    fileName: {
        type: String,
        required: [true, 'File name is required'],
        trim: true
    },
    originalName: {
        type: String,
        required: [true, 'Original name is required']
    },
    fileType: {
        type: String,
        required: [true, 'File type is required'],
        enum: ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf']
    },
    fileSize: {
        type: Number,
        required: [true, 'File size is required'],
        min: [1, 'File size must be at least 1 byte']
    },
    filePath: {
        type: String,
        required: [true, 'File path is required']
    },
    storagePath: {
        type: String,
        enum: ['images', 'pdfs'],
        required: true
    },
    uploadDate: {
        type: Date,
        default: Date.now
    },
    uploadedBy: {
        type: String,
        default: 'anonymous'
    },
    downloadCount: {
        type: Number,
        default: 0
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

fileSchema.index({ fileName: 1, uploadDate: -1 });
fileSchema.index({ fileType: 1 });
fileSchema.index({ isActive: 1 });

fileSchema.virtual('formattedSize').get(function() {
    const bytes = this.fileSize;
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
});

fileSchema.virtual('formattedUploadDate').get(function() {
    return this.uploadDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
});

const File = mongoose.model('File', fileSchema);

module.exports = File;