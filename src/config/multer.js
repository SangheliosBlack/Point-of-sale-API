import multer from 'multer';
import path from 'path';

const fileFilter = (req, file, cb) => {

  const extension = path.extname(file.originalname).toLowerCase();
  const imageExtension = /\.(jpe?g|png)$/.test(extension);
  const imageMimeType = /^image\/(jpeg|png)$/.test(file.mimetype);
  const isPdf = extension === '.pdf'
    && ['application/pdf', 'application/octet-stream'].includes(file.mimetype);

  if ((imageExtension && imageMimeType) || isPdf) {
    return cb(null, true);
  }

  return cb(new Error('Formato de archivo no permitido'));
};

const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }
});

const avatarUpload = multer({
  storage: multer.memoryStorage(),
  fileFilter: (req, file, cb) => {
    if (/^image\/(jpeg|png)$/.test(file.mimetype) &&
        /\.(jpe?g|png)$/i.test(path.extname(file.originalname))) {
      return cb(null, true);
    }
    return cb(new Error('El avatar debe ser una imagen JPG o PNG'));
  },
  limits: { fileSize: 5 * 1024 * 1024 }
});

export default upload;
export { avatarUpload };