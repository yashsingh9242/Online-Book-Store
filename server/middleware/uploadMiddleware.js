const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');
const ApiError = require('../utils/ApiError');

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.mimetype)) {
    return cb(new ApiError(400, 'Only JPEG, PNG, and WEBP image files are allowed'), false);
  }
  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

const uploadImageFile = async (file, folder = 'books') => {
  if (!file) return null;

  if (isCloudinaryConfigured()) {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: `booknest/${folder}`, resource_type: 'image' },
        (error, res) => {
          if (error) return reject(error);
          resolve(res);
        }
      );
      stream.end(file.buffer);
    });
    return {
      url: result.secure_url,
      publicId: result.public_id,
    };
  }

  const uploadDir = path.join(__dirname, '..', 'uploads', folder);
  fs.mkdirSync(uploadDir, { recursive: true });
  const ext = path.extname(file.originalname) || '.jpg';
  const safeBase = path
    .basename(file.originalname, ext)
    .replace(/[^a-zA-Z0-9-_]/g, '_')
    .slice(0, 40);
  const filename = `${Date.now()}-${safeBase}${ext}`;
  const fullPath = path.join(uploadDir, filename);
  fs.writeFileSync(fullPath, file.buffer);

  return {
    url: `/uploads/${folder}/${filename}`,
    publicId: '',
  };
};

module.exports = { upload, uploadImageFile };
