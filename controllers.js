import jwt from 'jsonwebtoken';
import { User, Job, Application } from './models.js';

// Catches async errors and forwards them to the Express error handler
const h = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const signToken = (user) => jwt.sign(
  { id: user._id, role: user.role },
  process.env.JWT_SECRET,
  { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
);

const safeUser = (u) => ({
  id: u._id, name: u.name, email: u.email, role: u.role, phone: u.phone, headline: u.headline,
  skills: u.skills, education: u.education, company: u.company, website: u.website,
  location: u.location, resumeUrl: u.resumeUrl
});

// ================= AUTH =================
export const register = h(async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password are required' });
  if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' });
  if (role && !['student', 'recruiter'].includes(role)) return res.status(400).json({ message: 'Invalid registration role' });
  const user = await User.create({ name, email, password, role: role || 'student' });
  res.status(201).json({ token: signToken(user), user: safeUser(user) });
});

export const login = h(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: String(email).toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password || ''))) return res.status(401).json({ message: 'Invalid email or password' });
  res.json({ token: signToken(user), user: safeUser(user) });
});

export const me = (req, res) => res.json({ user: req.user });

// ================= USER PROFILE =================
export const getProfile = (req, res) => res.json({ user: req.user });

export const updateProfile = h(async (req, res) => {
  const fields = ['name', 'phone', 'headline', 'skills', 'education', 'company', 'website', 'location'];
  for (const key of fields) if (req.body[key] !== undefined) req.user[key] = req.body[key];
  await req.user.save();
  res.json({ user: safeUser(req.user) });
});

export const uploadResume = h(async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'Please upload a PDF resume' });
  req.user.resumeUrl = `/uploads/${req.file.filename}`;
  await req.user.save();
  res.json({ resumeUrl: req.user.resumeUrl });
});

// ================= JOBS =================
export const listJobs = h(async (req, res) => {
  const { q, location, type, workMode, page = 1, limit = 9 } = req.query;
  const filter = { status: 'active' };
  if (q) filter.$text = { $search: q };
  if (location) filter.location = { $regex: location, $options: 'i' };
  if (type) filter.type = type;
  if (workMode) filter.workMode = workMode;
  const p = Math.max(1, Number(page)), size = Math.min(30, Math.max(1, Number(limit)));
  const [jobs, total] = await Promise.all([
    Job.find(filter).populate('recruiter', 'name company').sort({ createdAt: -1 }).skip((p - 1) * size).limit(size),
    Job.countDocuments(filter)
  ]);
  res.json({ jobs, pagination: { page: p, pages: Math.ceil(total / size), total } });
});

export const getJob = h(async (req, res) => {
  const job = await Job.findById(req.params.id).populate('recruiter', 'name company website');
  if (!job) return res.status(404).json({ message: 'Job not found' });
  res.json({ job });
});

export const createJob = h(async (req, res) => {
  const job = await Job.create({ ...req.body, company: req.body.company || req.user.company || req.user.name, recruiter: req.user.id });
  res.status(201).json({ job });
});

export const updateJob = h(async (req, res) => {
  const job = await Job.findOne({ _id: req.params.id, recruiter: req.user.id });
  if (!job) return res.status(404).json({ message: 'Job not found or not owned by you' });
  const allowed = ['title', 'company', 'description', 'requirements', 'skills', 'location', 'type', 'workMode', 'stipend', 'category', 'deadline', 'status'];
  allowed.forEach(k => { if (req.body[k] !== undefined) job[k] = req.body[k]; });
  await job.save();
  res.json({ job });
});

export const deleteJob = h(async (req, res) => {
  const job = await Job.findOneAndDelete({ _id: req.params.id, recruiter: req.user.id });
  if (!job) return res.status(404).json({ message: 'Job not found or not owned by you' });
  res.json({ message: 'Job deleted' });
});

export const myJobs = h(async (req, res) => {
  const jobs = await Job.find({ recruiter: req.user.id }).sort({ createdAt: -1 });
  res.json({ jobs });
});

// ================= APPLICATIONS =================
export const apply = h(async (req, res) => {
  const job = await Job.findById(req.params.jobId);
  if (!job || job.status !== 'active') return res.status(404).json({ message: 'Active job not found' });
  if (String(job.recruiter) === String(req.user.id)) return res.status(400).json({ message: 'You cannot apply to your own job' });
  const application = await Application.create({ job: job._id, student: req.user.id, coverLetter: req.body.coverLetter, resumeUrl: req.user.resumeUrl });
  res.status(201).json({ application });
});

export const myApplications = h(async (req, res) => {
  const applications = await Application.find({ student: req.user.id }).populate('job', 'title company location type status').sort({ createdAt: -1 });
  res.json({ applications });
});

export const recruiterApplications = h(async (req, res) => {
  const jobs = await Job.find({ recruiter: req.user.id }).select('_id');
  const applications = await Application.find({ job: { $in: jobs.map(j => j._id) } })
    .populate('student', 'name email phone skills education resumeUrl')
    .populate('job', 'title company').sort({ createdAt: -1 });
  res.json({ applications });
});

export const updateStatus = h(async (req, res) => {
  const application = await Application.findById(req.params.id).populate('job');
  if (!application || String(application.job.recruiter) !== String(req.user.id)) return res.status(404).json({ message: 'Application not found' });
  const allowed = ['Under Review', 'Shortlisted', 'Rejected', 'Hired'];
  if (!allowed.includes(req.body.status)) return res.status(400).json({ message: 'Invalid status' });
  application.status = req.body.status;
  await application.save();
  res.json({ application });
});

// ================= ADMIN =================
export const adminStats = h(async (req, res) => {
  const [users, students, recruiters, jobs, applications] = await Promise.all([
    User.countDocuments(), User.countDocuments({ role: 'student' }), User.countDocuments({ role: 'recruiter' }),
    Job.countDocuments(), Application.countDocuments()
  ]);
  res.json({ stats: { users, students, recruiters, jobs, applications } });
});

export const adminUsers = h(async (req, res) => {
  const list = await User.find().select('-password').sort({ createdAt: -1 }).limit(200);
  res.json({ users: list });
});

export const changeRole = h(async (req, res) => {
  if (!['student', 'recruiter', 'admin'].includes(req.body.role)) return res.status(400).json({ message: 'Invalid role' });
  const user = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true }).select('-password');
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ user });
});
