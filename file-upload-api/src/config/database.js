const mongoose = require('mongoose');
const fs = require('fs');
require('dotenv').config();

const connectDB = async () => {
    try {
        // ✅ NO deprecated options
        const conn = await mongoose.connect(process.env.MONGODB_URI);

        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);

        // 📁 Create upload folders safely
        const uploadDir = process.env.UPLOAD_DIR || 'uploads';
        const dirs = ['images', 'pdfs', 'temp'];

        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }

        dirs.forEach(dir => {
            const fullPath = `${uploadDir}/${dir}`;
            if (!fs.existsSync(fullPath)) {
                fs.mkdirSync(fullPath, { recursive: true });
            }
        });

    } catch (error) {
        console.error(`❌ MongoDB Connection Error: ${error.message}`);
        process.exit(1);
    }
};

module.exports = connectDB;
