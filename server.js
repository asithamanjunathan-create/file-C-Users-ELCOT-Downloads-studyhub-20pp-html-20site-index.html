const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Storage configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// In-memory storage for profiles
let profiles = [];

// Upload endpoint
app.post('/upload', upload.single('profilePic'), (req, res) => {
    const { name, role } = req.body;
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const newProfile = {
        id: Date.now(),
        name,
        role,
        photoUrl: `http://localhost:3000/${req.file.path}`
    };
    profiles.push(newProfile);

    res.json({ message: `${role} profile uploaded successfully!`, profile: newProfile });
});

// Get all profiles
app.get('/profiles', (req, res) => {
    res.json(profiles);
});

app.listen(3000, () => console.log("Server running on http://localhost:3000"));
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Storage configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// In-memory storage for profiles
let profiles = [];

// Upload endpoint
app.post('/upload', upload.single('profilePic'), (req, res) => {
    const { name, role, department } = req.body;
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const newProfile = {
        id: Date.now(),
        name,
        role,
        department,
        photoUrl: `http://localhost:3000/${req.file.path}`
    };
    profiles.push(newProfile);

    res.json({ message: `${role} profile uploaded successfully!`, profile: newProfile });
});

// Get all profiles or filter by department
app.get('/profiles', (req, res) => {
    const { department } = req.query;
    if (department) {
        const filtered = profiles.filter(p => p.department === department);
        return res.json(filtered);
    }
    res.json(profiles);
});

app.listen(3000, () => console.log("Server running on http://localhost:3000"));
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Multer storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// In-memory storage
let users = [
    { username: 'admin', password: 'admin123', role: 'admin' },
    { username: 'teacher1', password: 'teach123', role: 'teacher', department: 'CSE' },
    { username: 'student1', password: 'stud123', role: 'student', department: 'CSE' }
];
let profiles = [];

// Login endpoint
app.post('/login', (req, res) => {
    const { username, password } = req.body;
    const user = users.find(u => u.username === username && u.password === password);
    if (user) return res.json({ success: true, user });
    res.json({ success: false, message: 'Invalid credentials' });
});

// Upload profile
app.post('/upload', upload.single('profilePic'), (req, res) => {
    const { name, role, department } = req.body;
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const newProfile = {
        id: Date.now(),
        name,
        role,
        department,
        photoUrl: `http://localhost:3000/${req.file.path}`
    };
    profiles.push(newProfile);

    // Emit to all clients
    io.emit('profileAdded', newProfile);

    res.json({ message: `${role} profile uploaded successfully!`, profile: newProfile });
});

// Get profiles (optional department filter)
app.get('/profiles', (req, res) => {
    const { department } = req.query;
    if (department) return res.json(profiles.filter(p => p.department === department));
    res.json(profiles);
});

// Real-time connection
io.on('connection', socket => {
    console.log('Client connected');
    socket.on('disconnect', () => console.log('Client disconnected'));
});

server.listen(3000, () => console.log('Server running on http://localhost:3000'));
// In-memory storage
let groups = [];
let materials = [];

// Create a group (teacher only)
app.post('/createGroup', (req, res) => {
    const { name, department, createdBy } = req.body;
    if (!name || !department || !createdBy) return res.status(400).json({ message: "Missing fields" });

    const newGroup = { id: Date.now(), name, department, createdBy };
    groups.push(newGroup);

    // Notify clients in department
    io.emit('groupCreated', newGroup);
    res.json({ me
