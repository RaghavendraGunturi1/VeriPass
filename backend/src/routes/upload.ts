import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

export const uploadRoute = express.Router();

const uploadDir = path.join(__dirname, '../../data/uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

const upload = multer({ storage: storage });

uploadRoute.post('/', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  // Construct local URL for the uploaded file
  const fileUrl = `http://localhost:3000/uploads/${req.file.filename}`;

  res.json({ 
    message: 'File uploaded successfully (Local Mock)',
    fileUrl 
  });
});
