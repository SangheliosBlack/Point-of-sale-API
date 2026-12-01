const validateFile = (req, res, next) => {

  if (!req.file) {

    return res.sendResponse('You must upload a file', 400);

  }

  next();

};

export default validateFile;