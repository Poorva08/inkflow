const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 50 * 1024 * 1024 }, // 50mb
    fileFilter: (req, file, cb) => {
        const isImageMime = file.mimetype.startsWith('image/');
        const extname = path.extname(file.originalname).toLowerCase();
        const validExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
        const isImageExt = validExtensions.includes(extname);

        console.log('--- FINAL_UPLOAD_CHECK ---');
        console.log('File:', file.originalname);
        console.log('Mime:', file.mimetype, '| Ext:', extname);
        console.log('Checks:', { isImageMime, isImageExt });

        if (isImageMime || isImageExt) {
            return cb(null, true);
        } else {
            const error = new Error(`Only image files are allowed! Your file type: ${file.mimetype}`);
            error.status = 400;
            cb(error);
        }
    }
});

module.exports = upload;
