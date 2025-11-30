const express = require('express');
const multer = require('multer');
const app = express();

// Set storage for uploaded files
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/')
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname)
    }
});

const upload = multer({ storage: storage });

app.post('/upload', upload.single('profilePic'), (req, res) => {
    res.send({ message: 'Profile photo uploaded!', filePath: req.file.path });
});

app.listen(3000, () => console.log('Server running on port 3000'));
