import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// ---------- User ----------
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 8, select: false },
  role: { type: String, enum: ['student', 'recruiter', 'admin'], default: 'student' },
  phone: String,
  headline: String,
  skills: [String],
  education: String,
  company: String,
  website: String,
  location: String,
  resumeUrl: String
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});
userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

// ---------- Job ----------
const jobSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  company: { type: String, required: true, trim: true },
  description: { type: String, required: true, maxlength: 10000 },
  requirements: [String],
  skills: [String],
  location: { type: String, default: 'Remote' },
  type: { type: String, enum: ['Internship', 'Full-time', 'Part-time', 'Contract'], default: 'Internship' },
  workMode: { type: String, enum: ['Remote', 'Hybrid', 'On-site'], default: 'Remote' },
  stipend: { type: String, default: 'Not disclosed' },
  category: String,
  deadline: Date,
  status: { type: String, enum: ['active', 'closed'], default: 'active' },
  recruiter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });
jobSchema.index({ title: 'text', company: 'text', description: 'text', skills: 'text' });

// ---------- Application ----------
const applicationSchema = new mongoose.Schema({
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  coverLetter: { type: String, maxlength: 3000 },
  resumeUrl: String,
  status: { type: String, enum: ['Submitted', 'Under Review', 'Shortlisted', 'Rejected', 'Hired'], default: 'Submitted' }
}, { timestamps: true });
applicationSchema.index({ job: 1, student: 1 }, { unique: true });

export const User = mongoose.model('User', userSchema);
export const Job = mongoose.model('Job', jobSchema);
export const Application = mongoose.model('Application', applicationSchema);
