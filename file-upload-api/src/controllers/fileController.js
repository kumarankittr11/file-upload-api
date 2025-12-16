const File = require('../models/File');
const fs = require('fs').promises;
const path = require('path');

exports.uploadFile = async (req, res) => {
  try {
    const uploadedFile = req.file;
    if (!uploadedFile) {
      return res.status(400).json({ success: false, message: 'File required' });
    }

    let storagePath = '';
    let targetDir = '';

    if (uploadedFile.mimetype.startsWith('image/')) {
      storagePath = 'images';
      targetDir = path.join(process.env.UPLOAD_DIR || 'uploads', 'images');
    } else if (uploadedFile.mimetype === 'application/pdf') {
      storagePath = 'pdfs';
      targetDir = path.join(process.env.UPLOAD_DIR || 'uploads', 'pdfs');
    } else {
      return res.status(400).json({ success: false, message: 'Invalid file type' });
    }

    await fs.mkdir(targetDir, { recursive: true });

    const ext = path.extname(uploadedFile.originalname);
    const uniqueName = `file-${Date.now()}${ext}`;
    const finalPath = path.join(targetDir, uniqueName);

    await fs.rename(uploadedFile.path, finalPath);

    const fileMetadata = await File.create({
      fileName: uniqueName,
      originalName: uploadedFile.originalname,
      fileType: uploadedFile.mimetype,
      fileSize: uploadedFile.size,
      filePath: finalPath,
      storagePath,
      uploadedBy: req.body.uploader || 'anonymous'
    });

    res.status(201).json({
      success: true,
      message: 'File uploaded successfully',
      data: fileMetadata
    });

  } catch (error) {
    if (req.file?.path) await fs.unlink(req.file.path);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.downloadFile = async (req, res) => {
  const file = await File.findOne({ fileName: req.params.filename, isActive: true });
  if (!file) return res.status(404).json({ message: 'File not found' });

  res.download(file.filePath, file.originalName);
};

exports.getFileMetadata = async (req, res) => {
  const file = await File.findById(req.params.fileId);
  if (!file) return res.status(404).json({ message: 'File not found' });
  res.json(file);
};

exports.listFiles = async (req, res) => {
  const files = await File.find({ isActive: true }).select('-filePath');
  res.json(files);
};

exports.deleteFile = async (req, res) => {
  const file = await File.findById(req.params.fileId);
  if (!file) return res.status(404).json({ message: 'File not found' });

  file.isActive = false;
  await file.save();
  res.json({ success: true, message: 'File deleted successfully' });
};
