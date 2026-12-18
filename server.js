import 'dotenv/config';
import express, { Router } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'path';
import fs from 'fs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import mongoose from 'mongoose';
import { User } from './models.js';
import * as c from './controllers.js';

// ================= MIDDLEWARE =================
// Verifies the Bearer token and attaches the user to req.user
async function protect(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'Authentication required' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) return res.status(401).json({ message: 'Account not found' });
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

// Role-based access control
const allow = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) return res.status(403).json({ message: 'Access denied' });
  next();
};

// PDF resume upload (size limit from MAX_FILE_SIZE_MB)
const uploadDir = path.resolve('uploads');
fs.mkdirSync(uploadDir, { recursive: true });
const resumeUpload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => cb(null, `${req.user.id}-${Date.now()}${path.extname(file.originalname).toLowerCase()}`)
  }),
  limits: { fileSize: Number(process.env.MAX_FILE_SIZE_MB || 5) * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, file.mimetype === 'application/pdf')
});

function notFound(req, res, next) {
  res.status(404);
  next(new Error(`Route not found: ${req.originalUrl}`));
}
function errorHandler(err, req, res, next) {
  if (err.code === 11000) return res.status(409).json({ message: 'A record with this value already exists' });
  if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
  if (err.name === 'CastError') return res.status(404).json({ message: 'Invalid or unknown id' });
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ message: 'File is too large' });
  const status = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  console.error(err);
  res.status(status).json({ message: err.message || 'Server error' });
}

// ================= ROUTES =================
const auth = Router();
auth.post('/register', c.register);
auth.post('/login', c.login);
auth.get('/me', protect, c.me);

const users = Router();
users.use(protect);
users.get('/me', c.getProfile);
users.put('/me', c.updateProfile);
users.post('/resume', resumeUpload.single('resume'), c.uploadResume);

const jobs = Router();
jobs.get('/', c.listJobs);
jobs.get('/mine', protect, allow('recruiter', 'admin'), c.myJobs);
jobs.get('/:id', c.getJob);
jobs.post('/', protect, allow('recruiter', 'admin'), c.createJob);
jobs.put('/:id', protect, allow('recruiter', 'admin'), c.updateJob);
jobs.delete('/:id', protect, allow('recruiter', 'admin'), c.deleteJob);

const applications = Router();
applications.use(protect);
applications.get('/mine', allow('student'), c.myApplications);
applications.get('/recruiter', allow('recruiter', 'admin'), c.recruiterApplications);
applications.post('/:jobId', allow('student'), c.apply);
applications.patch('/:id/status', allow('recruiter', 'admin'), c.updateStatus);

const admin = Router();
admin.use(protect, allow('admin'));
admin.get('/stats', c.adminStats);
admin.get('/users', c.adminUsers);
admin.patch('/users/:id/role', c.changeRole);

// ================= APP =================
const app = express();
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: process.env.CLIENT_URL?.split(',') || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));
app.use('/uploads', express.static(uploadDir));

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'JobBridge API' }));
app.use('/api/auth', auth);
app.use('/api/users', users);
app.use('/api/jobs', jobs);
app.use('/api/applications', applications);
app.use('/api/admin', admin);
app.use(notFound);
app.use(errorHandler);

const port = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI)
  .then((m) => {
    console.log(`MongoDB connected: ${m.connection.host}`);
    app.listen(port, () => console.log(`JobBridge API running on ${port}`));
  })
  .catch((err) => { console.error('Database connection failed', err); process.exit(1); });
