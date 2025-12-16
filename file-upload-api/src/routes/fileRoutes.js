const express = require('express');
const router = express.Router();

const fileController = require('../controllers/fileController');
const { uploadSingle } = require('../middleware/upload');
const { validateFileUpload } = require('../middleware/validation');

router.post(
  '/upload',
  uploadSingle('file'),
  validateFileUpload,
  fileController.uploadFile
);

router.get('/download/:filename', fileController.downloadFile);
router.get('/metadata/:fileId', fileController.getFileMetadata);
router.get('/', fileController.listFiles);
router.delete('/:fileId', fileController.deleteFile);

module.exports = router;
