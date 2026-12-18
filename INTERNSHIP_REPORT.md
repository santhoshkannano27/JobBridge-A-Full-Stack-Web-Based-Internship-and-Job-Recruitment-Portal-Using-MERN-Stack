# INTERNSHIP PROJECT REPORT
## JobBridge — Internship and Job Portal

**Student Name:** [Enter your name]  
**Register Number:** [Enter register number]  
**Institution:** [Enter institution]  
**Department:** [Enter department]  
**Internship Organization:** [Enter organization]  
**Internship Duration:** [Enter dates]  
**Project Domain:** Full Stack Web Development  
**Technologies:** React.js, Node.js, Express.js, MongoDB

---

## 1. Abstract
JobBridge is a web-based recruitment platform that connects students and job seekers with recruiters. Students can create profiles, search opportunities, submit applications and monitor application progress. Recruiters can publish opportunities and review candidate applications. The system uses a MERN architecture with a REST API and role-based access control.

## 2. Problem Statement
Students often search across disconnected sources for internships, while recruiters need a simple way to publish roles and organize applications. JobBridge centralizes opportunity discovery and application tracking in one platform.

## 3. Objectives
- Build a responsive web application using the MERN stack.
- Implement secure registration and login.
- Provide separate student and recruiter workflows.
- Support job posting, search, application submission and status updates.
- Store application and profile data in MongoDB.
- Demonstrate REST API design and role-based authorization.

## 4. Scope
The application supports student, recruiter and administrator roles. The current version includes authentication, profile updates, resume PDF upload, opportunity management, applications, recruiter status updates and basic admin statistics. Production deployment would require additional operational controls such as email verification, password recovery, malware scanning and private cloud file storage.

## 5. System Architecture
The React client communicates with the Express REST API over HTTP. Express validates requests, applies authentication and role authorization, and uses Mongoose to read/write MongoDB documents. JWTs identify authenticated users.

**Flow:** Browser → React UI → Axios REST request → Express middleware/controllers → Mongoose → MongoDB.

## 6. Modules
### Student
Registration/login, profile editing through the profile API, PDF resume upload, job discovery, application submission and application tracking.

### Recruiter
Recruiter registration, job creation and management, applicant listing and application status changes.

### Administrator
Platform counts and user listing/role management through protected admin endpoints.

## 7. Database Design
- **User:** name, email, password hash, role, profile details and resume path.
- **Job:** title, company, description, skills, requirements, location, employment type, work mode, stipend, deadline, status and recruiter reference.
- **Application:** job reference, student reference, cover letter, resume path and status.

A compound unique index on `(job, student)` prevents duplicate applications to the same job.

## 8. Security
Passwords are hashed using bcrypt. JWTs are signed using a server-side secret. Protected routes enforce role access. Helmet, CORS and API rate limiting are configured. Resume uploads are restricted to PDF MIME type and a configurable size limit. For production, validate file signatures, scan uploads and use private object storage.

## 9. Installation and Execution
1. Install Node.js 20+ and MongoDB.
2. Configure `backend/.env` using `.env.example`.
3. Run `npm install` and `npm run dev` in `backend`.
4. Configure `frontend/.env`.
5. Run `npm install` and `npm run dev` in `frontend`.
6. Visit the Vite local URL.

## 10. Testing Plan
| Test | Expected result |
|---|---|
| Register with valid details | Account created and token returned |
| Register with duplicate email | Conflict error |
| Login with incorrect password | Unauthorized response |
| Student opens recruiter-only endpoint | Forbidden response |
| Recruiter posts a valid job | Job saved |
| Student applies twice to same job | Duplicate application rejected |
| Recruiter changes application status | Status updated |
| Upload non-PDF resume | Upload rejected |
| Search jobs by keyword | Matching active jobs returned |

## 11. Future Enhancements
Email notifications, forgot-password flow, email verification, saved jobs, recruiter company verification, interview scheduling, cloud file storage, audit logs, advanced analytics and automated tests.

## 12. Conclusion
JobBridge demonstrates an end-to-end MERN application with database integration, REST APIs, authentication, authorization, file uploads and role-specific workflows. It provides a foundation that can be extended into a production recruitment platform.

## 13. Declaration
I declare that this project work titled **JobBridge — Internship and Job Portal** was completed by me as part of my internship/academic project work. All external libraries and tools used are acknowledged in the source code and documentation.

**Student Signature:** ____________________  
**Date:** ____________________
