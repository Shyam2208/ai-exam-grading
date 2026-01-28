# 🔧 Backend Integration Guide

## For Backend Developers

This guide explains how to integrate a backend with this frontend prototype for the AI Exam Grading System.

---

## 📋 Table of Contents

1. [Frontend Architecture Overview](#frontend-architecture-overview)
2. [API Endpoints Required](#api-endpoints-required)
3. [Authentication Flow](#authentication-flow)
4. [File Upload Integration](#file-upload-integration)
5. [AI Grading Pipeline](#ai-grading-pipeline)
6. [Data Models](#data-models)
7. [WebSocket Events](#websocket-events)
8. [Integration Steps](#integration-steps)
9. [Security Considerations](#security-considerations)

---

## 🏗️ Frontend Architecture Overview

### Current Implementation
- **Single Page Application (SPA)** with client-side routing
- **State Management**: Centralized `AppState` object in `js/app.js`
- **Mock Data**: Hardcoded in `MockData` object
- **No HTTP Requests**: All operations are client-side

### Integration Points
Replace these components with real API calls:

```javascript
// Current: Mock authentication
function handleLogin(event) {
    const user = MockData.users.find(...);
    // Replace with: API call to /api/auth/login
}

// Current: Mock data loading
const exams = MockData.exams;
// Replace with: fetch('/api/exams')

// Current: Simulated file upload
function startUploadAndGrading() {
    showGradingProgress();
    // Replace with: FormData upload to /api/submissions
}
```

---

## 🔌 API Endpoints Required

### Authentication Endpoints

#### POST `/api/auth/login`
**Request:**
```json
{
  "email": "teacher@school.edu",
  "password": "teacher123"
}
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 2,
    "email": "teacher@school.edu",
    "role": "teacher",
    "name": "Dr. Sarah Johnson"
  }
}
```

#### POST `/api/auth/logout`
**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

#### GET `/api/auth/me`
**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "id": 2,
  "email": "teacher@school.edu",
  "role": "teacher",
  "name": "Dr. Sarah Johnson"
}
```

---

### Exam Management Endpoints

#### GET `/api/exams`
**Query Parameters:**
- `role`: teacher | student
- `userId`: number

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "Midterm Exam - Computer Science",
      "subject": "Computer Science",
      "date": "2024-01-15T00:00:00Z",
      "totalMarks": 100,
      "duration": "2 hours",
      "questionsCount": 20,
      "submissionsCount": 45,
      "gradedCount": 45,
      "status": "completed",
      "avgScore": 78.5,
      "createdBy": 2,
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ]
}
```

#### POST `/api/exams`
**Request:**
```json
{
  "title": "Final Exam - Physics",
  "subject": "Physics",
  "date": "2024-02-15",
  "totalMarks": 100,
  "duration": "3 hours",
  "questionsCount": 15,
  "questions": [
    {
      "id": 1,
      "text": "Explain Newton's Laws of Motion",
      "type": "descriptive",
      "marks": 10
    }
  ]
}
```

#### GET `/api/exams/:examId`
**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Midterm Exam - Computer Science",
    "questions": [...],
    "rubric": {...}
  }
}
```

---

### Submission & Grading Endpoints

#### POST `/api/exams/:examId/submit`
**Request:** `multipart/form-data`
```
examId: 1
files: [file1.pdf, file2.jpg, file3.png]
studentId: 3 (optional, if teacher uploading)
metadata: {"notes": "Batch upload"}
```

**Response:**
```json
{
  "success": true,
  "submissionId": "sub_12345",
  "filesUploaded": 3,
  "status": "processing",
  "message": "Files uploaded successfully. Grading in progress."
}
```

#### GET `/api/submissions/:submissionId/status`
**Response:**
```json
{
  "success": true,
  "submissionId": "sub_12345",
  "status": "processing",
  "progress": {
    "step": "ocr_processing",
    "percentage": 45,
    "message": "Extracting handwritten text from page 2 of 3"
  }
}
```

#### GET `/api/submissions/:submissionId/result`
**Response:**
```json
{
  "success": true,
  "result": {
    "submissionId": "sub_12345",
    "examId": 1,
    "studentId": 3,
    "totalMarks": 100,
    "scoredMarks": 87,
    "percentage": 87,
    "grade": "A",
    "overallFeedback": "Excellent performance!",
    "questionWise": [
      {
        "questionId": 1,
        "question": "Explain OOP",
        "extractedAnswer": "Object-Oriented Programming is...",
        "maxMarks": 10,
        "scoredMarks": 9,
        "feedback": "Very good explanation...",
        "aiConfidence": 0.92
      }
    ],
    "gradedAt": "2024-01-15T14:30:00Z",
    "gradedBy": "ai",
    "reviewStatus": "pending"
  }
}
```

#### PUT `/api/submissions/:submissionId/review`
**Request:**
```json
{
  "questionId": 1,
  "adjustedMarks": 10,
  "teacherFeedback": "Added bonus point for excellent example",
  "approved": true
}
```

---

### Student Results Endpoints

#### GET `/api/students/:studentId/results`
**Response:**
```json
{
  "success": true,
  "data": [
    {
      "examId": 1,
      "examTitle": "Midterm Exam - Computer Science",
      "subject": "Computer Science",
      "date": "2024-01-15T00:00:00Z",
      "totalMarks": 100,
      "scoredMarks": 87,
      "percentage": 87,
      "grade": "A",
      "feedback": "Excellent performance!",
      "questionWise": [...],
      "published": true,
      "publishedAt": "2024-01-15T16:00:00Z"
    }
  ]
}
```

---

### Analytics Endpoints

#### GET `/api/analytics/teacher/:teacherId`
**Response:**
```json
{
  "success": true,
  "data": {
    "totalExams": 3,
    "totalStudents": 45,
    "totalSubmissions": 83,
    "pendingGrading": 26,
    "avgScore": 75.4,
    "scoreDistribution": {
      "0-20": 2,
      "21-40": 5,
      "41-60": 12,
      "61-80": 18,
      "81-100": 8
    },
    "performanceTrend": [
      {"exam": "Exam 1", "avgScore": 72},
      {"exam": "Exam 2", "avgScore": 75}
    ],
    "subjectWiseAvg": {
      "Computer Science": 78.5,
      "Mathematics": 72.3
    }
  }
}
```

#### GET `/api/analytics/student/:studentId`
**Response:**
```json
{
  "success": true,
  "data": {
    "totalExams": 5,
    "avgScore": 85.5,
    "classRank": 3,
    "totalStudents": 45,
    "performanceTrend": [
      {"exam": "Quiz 1", "yourScore": 82, "classAvg": 75},
      {"exam": "Midterm", "yourScore": 87, "classAvg": 78}
    ]
  }
}
```

---

### Admin Endpoints

#### GET `/api/admin/users`
**Query:** `?role=teacher&status=active`

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 2,
      "name": "Dr. Sarah Johnson",
      "email": "teacher@school.edu",
      "role": "teacher",
      "status": "active",
      "createdAt": "2023-09-01T00:00:00Z"
    }
  ],
  "total": 12
}
```

#### POST `/api/admin/users`
**Request:**
```json
{
  "name": "John Smith",
  "email": "john@school.edu",
  "role": "teacher",
  "password": "temp123"
}
```

---

## 🔐 Authentication Flow

### Recommended: JWT (JSON Web Tokens)

```javascript
// Frontend: Store token after login
localStorage.setItem('authToken', response.token);

// Frontend: Add token to all requests
fetch('/api/exams', {
    headers: {
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
        'Content-Type': 'application/json'
    }
});

// Backend: Verify token middleware
function authenticateToken(req, res, next) {
    const token = req.headers['authorization']?.split(' ')[1];
    if (!token) return res.status(401).json({error: 'Unauthorized'});
    
    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) return res.status(403).json({error: 'Invalid token'});
        req.user = user;
        next();
    });
}
```

---

## 📤 File Upload Integration

### Frontend Changes Required

Replace the mock upload function:

```javascript
async function startUploadAndGrading() {
    const examId = document.getElementById('examSelect').value;
    const fileInput = document.getElementById('fileInput');
    const files = fileInput.files;
    
    if (!examId || files.length === 0) {
        showNotification('Please select exam and files', 'error');
        return;
    }
    
    // Create FormData
    const formData = new FormData();
    formData.append('examId', examId);
    Array.from(files).forEach(file => {
        formData.append('files', file);
    });
    
    closeModal('uploadModal');
    showGradingProgress();
    
    try {
        // Upload files
        const uploadResponse = await fetch(`/api/exams/${examId}/submit`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            },
            body: formData
        });
        
        const uploadData = await uploadResponse.json();
        
        if (!uploadData.success) {
            throw new Error(uploadData.message);
        }
        
        // Poll for progress
        pollGradingStatus(uploadData.submissionId);
        
    } catch (error) {
        closeModal('gradingModal');
        showNotification('Upload failed: ' + error.message, 'error');
    }
}

async function pollGradingStatus(submissionId) {
    const interval = setInterval(async () => {
        try {
            const response = await fetch(`/api/submissions/${submissionId}/status`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('authToken')}`
                }
            });
            
            const data = await response.json();
            
            // Update progress UI
            updateGradingProgress(data.progress);
            
            if (data.status === 'completed') {
                clearInterval(interval);
                closeModal('gradingModal');
                showNotification('Grading completed!', 'success');
                // Refresh exam list
                loadExams();
            } else if (data.status === 'failed') {
                clearInterval(interval);
                closeModal('gradingModal');
                showNotification('Grading failed', 'error');
            }
            
        } catch (error) {
            clearInterval(interval);
            showNotification('Error checking status', 'error');
        }
    }, 2000); // Poll every 2 seconds
}
```

### Backend File Handling

```javascript
// Express.js example with multer
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

app.post('/api/exams/:examId/submit', 
    authenticateToken,
    upload.array('files', 10),
    async (req, res) => {
        try {
            const { examId } = req.params;
            const files = req.files;
            
            // Create submission record
            const submission = await createSubmission({
                examId,
                teacherId: req.user.id,
                filesCount: files.length,
                status: 'processing'
            });
            
            // Start async grading process
            startGradingPipeline(submission.id, files);
            
            res.json({
                success: true,
                submissionId: submission.id,
                filesUploaded: files.length,
                status: 'processing'
            });
            
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }
);
```

---

## 🤖 AI Grading Pipeline

### Backend Processing Steps

```javascript
async function startGradingPipeline(submissionId, files) {
    try {
        // Step 1: Upload to cloud storage
        updateProgress(submissionId, 'uploading', 10);
        const fileUrls = await uploadToS3(files);
        
        // Step 2: OCR Processing
        updateProgress(submissionId, 'ocr_processing', 30);
        const extractedText = await processOCR(fileUrls);
        
        // Step 3: NLP Analysis
        updateProgress(submissionId, 'nlp_analysis', 60);
        const gradingResults = await analyzeAnswers(extractedText);
        
        // Step 4: Generate Results
        updateProgress(submissionId, 'generating_results', 90);
        await saveResults(submissionId, gradingResults);
        
        // Complete
        updateProgress(submissionId, 'completed', 100);
        
    } catch (error) {
        updateProgress(submissionId, 'failed', 0, error.message);
    }
}

async function processOCR(fileUrls) {
    // Example: Google Cloud Vision API
    const vision = require('@google-cloud/vision');
    const client = new vision.ImageAnnotatorClient();
    
    const results = [];
    for (const url of fileUrls) {
        const [result] = await client.textDetection(url);
        results.push(result.fullTextAnnotation.text);
    }
    return results;
}

async function analyzeAnswers(extractedText) {
    // Example: OpenAI GPT-4 API
    const openai = require('openai');
    
    const completion = await openai.chat.completions.create({
        model: "gpt-4",
        messages: [
            {
                role: "system",
                content: "You are an expert exam grader. Evaluate answers based on accuracy, completeness, and clarity."
            },
            {
                role: "user",
                content: `Question: ${question}\nStudent Answer: ${extractedText}\nRubric: ${rubric}\n\nProvide score and feedback.`
            }
        ]
    });
    
    return parseGradingResponse(completion.choices[0].message.content);
}
```

---

## 📊 Data Models

### Database Schema (PostgreSQL Example)

```sql
-- Users Table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'teacher', 'student')),
    student_id VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Exams Table
CREATE TABLE exams (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    subject VARCHAR(100) NOT NULL,
    date TIMESTAMP NOT NULL,
    total_marks INTEGER NOT NULL,
    duration VARCHAR(50),
    questions_count INTEGER,
    status VARCHAR(20) DEFAULT 'upcoming',
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Submissions Table
CREATE TABLE submissions (
    id VARCHAR(50) PRIMARY KEY,
    exam_id INTEGER REFERENCES exams(id),
    student_id INTEGER REFERENCES users(id),
    teacher_id INTEGER REFERENCES users(id),
    status VARCHAR(20) DEFAULT 'processing',
    files_count INTEGER,
    progress_step VARCHAR(50),
    progress_percentage INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Results Table
CREATE TABLE results (
    id SERIAL PRIMARY KEY,
    submission_id VARCHAR(50) REFERENCES submissions(id),
    exam_id INTEGER REFERENCES exams(id),
    student_id INTEGER REFERENCES users(id),
    total_marks INTEGER,
    scored_marks DECIMAL(5,2),
    percentage DECIMAL(5,2),
    grade VARCHAR(2),
    overall_feedback TEXT,
    graded_by VARCHAR(20) DEFAULT 'ai',
    review_status VARCHAR(20) DEFAULT 'pending',
    published BOOLEAN DEFAULT FALSE,
    published_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Question Results Table
CREATE TABLE question_results (
    id SERIAL PRIMARY KEY,
    result_id INTEGER REFERENCES results(id),
    question_id INTEGER,
    question_text TEXT,
    extracted_answer TEXT,
    max_marks INTEGER,
    scored_marks DECIMAL(5,2),
    ai_feedback TEXT,
    teacher_feedback TEXT,
    ai_confidence DECIMAL(3,2),
    adjusted BOOLEAN DEFAULT FALSE
);
```

---

## 🔌 WebSocket Events (Optional)

For real-time updates without polling:

### Backend (Socket.io Example)

```javascript
const io = require('socket.io')(server);

io.on('connection', (socket) => {
    socket.on('subscribe:submission', (submissionId) => {
        socket.join(`submission:${submissionId}`);
    });
});

function updateProgress(submissionId, step, percentage, message) {
    io.to(`submission:${submissionId}`).emit('grading:progress', {
        step,
        percentage,
        message
    });
}
```

### Frontend Integration

```javascript
const socket = io('http://localhost:3000');

socket.on('connect', () => {
    socket.emit('subscribe:submission', submissionId);
});

socket.on('grading:progress', (data) => {
    updateGradingProgressUI(data);
});
```

---

## 🔄 Integration Steps

### Phase 1: Authentication (Week 1)
1. Set up backend framework (Express/FastAPI)
2. Implement JWT authentication
3. Create user management endpoints
4. Update frontend login function to use API
5. Add token storage and refresh logic

### Phase 2: Data Loading (Week 2)
1. Set up database (PostgreSQL/MongoDB)
2. Create exam management endpoints
3. Replace `MockData.exams` with API calls
4. Replace `MockData.students` with API calls
5. Update all render functions to use fetched data

### Phase 3: File Upload (Week 3)
1. Set up file storage (AWS S3/Azure Blob)
2. Implement file upload endpoint
3. Add file validation and security
4. Update frontend upload function
5. Test with real files

### Phase 4: AI Integration (Week 4-6)
1. Set up OCR service (Google Vision/AWS Textract)
2. Integrate NLP API (OpenAI GPT-4)
3. Build grading pipeline
4. Implement progress tracking
5. Test accuracy and performance

### Phase 5: Real-time Updates (Week 7)
1. Set up WebSocket server (Socket.io)
2. Replace polling with WebSocket events
3. Test real-time grading updates

### Phase 6: Analytics (Week 8)
1. Create analytics aggregation functions
2. Build analytics endpoints
3. Replace mock chart data with real data
4. Test performance with large datasets

---

## 🔒 Security Considerations

### Essential Security Measures

1. **Authentication**
   - Use bcrypt for password hashing
   - Implement JWT with expiration
   - Add refresh token mechanism
   - Rate limiting on login attempts

2. **File Upload Security**
   - Validate file types (whitelist)
   - Limit file sizes (10MB max)
   - Scan for malware
   - Use signed URLs for downloads
   - Store files outside web root

3. **API Security**
   - HTTPS only in production
   - CORS configuration
   - Input validation and sanitization
   - SQL injection prevention (parameterized queries)
   - XSS protection

4. **Data Privacy**
   - Encrypt sensitive data at rest
   - FERPA compliance for student data
   - Audit logging
   - Regular backups
   - GDPR compliance (if applicable)

5. **Role-Based Access Control**
   ```javascript
   function requireRole(role) {
       return (req, res, next) => {
           if (req.user.role !== role) {
               return res.status(403).json({error: 'Forbidden'});
           }
           next();
       };
   }
   
   app.get('/api/admin/users', authenticateToken, requireRole('admin'), ...);
   ```

---

## 📞 API Testing

### Postman Collection Structure

```
AI Exam Grading API
├── Authentication
│   ├── Login
│   ├── Logout
│   └── Get Current User
├── Exams
│   ├── List Exams
│   ├── Create Exam
│   ├── Get Exam Details
│   └── Update Exam
├── Submissions
│   ├── Upload Answer Sheets
│   ├── Get Submission Status
│   └── Get Results
├── Analytics
│   ├── Teacher Analytics
│   └── Student Analytics
└── Admin
    ├── List Users
    ├── Create User
    └── Update User
```

---

## 🚀 Deployment Checklist

- [ ] Environment variables configured
- [ ] Database migrations run
- [ ] File storage bucket created
- [ ] AI API keys configured
- [ ] HTTPS certificates installed
- [ ] CORS configured for frontend domain
- [ ] Rate limiting enabled
- [ ] Logging configured
- [ ] Error monitoring set up (Sentry)
- [ ] Backup strategy in place

---

## 📚 Recommended Libraries

### Node.js/Express Stack
- **express**: Web framework
- **jsonwebtoken**: JWT authentication
- **bcrypt**: Password hashing
- **multer**: File upload handling
- **pg** / **mongoose**: Database ORM
- **socket.io**: Real-time communication
- **joi**: Request validation
- **helmet**: Security headers
- **cors**: CORS handling
- **winston**: Logging

### Python/FastAPI Stack
- **fastapi**: Web framework
- **python-jose**: JWT handling
- **passlib**: Password hashing
- **python-multipart**: File uploads
- **sqlalchemy**: Database ORM
- **python-socketio**: Real-time communication
- **pydantic**: Data validation

### AI/ML Services
- **@google-cloud/vision**: OCR
- **openai**: GPT-4 API
- **aws-sdk**: AWS services
- **@azure/cognitiveservices**: Azure AI

---

## 💬 Support

For questions about frontend integration points:
- Review the `js/app.js` file for current implementation
- Check the `MockData` object for expected data structures
- Test the frontend flows before implementing backend

For backend architecture questions:
- Refer to recommended tech stack section
- Review security considerations
- Check data model definitions

---

**Good luck with the integration! 🚀**

*This frontend provides a solid foundation. Focus on building a secure, scalable backend to match the excellent UX.*