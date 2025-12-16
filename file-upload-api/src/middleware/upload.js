const multer = require('multer');
const path = require('path');

const tempDir = path.join(process.env.UPLOAD_DIR || 'uploads', 'temp');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, tempDir); // ❗ multer will create it safely
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }
});

const uploadSingle = (fieldName) => upload.single(fieldName);

module.exports = { uploadSingle };
