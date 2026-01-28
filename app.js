// AI Exam Grading System - Main Application
// State Management
const AppState = {
    currentUser: null,
    currentView: 'login',
    exams: [],
    students: [],
    gradingInProgress: false,
    notifications: []
};

// --- BASE MOCK DATA ---
const BASE_MOCK_DATA = {
    users: [
        { id: 1, email: 'admin@school.edu', password: 'admin123', role: 'admin', name: 'Admin User' },
        { id: 2, email: 'teacher@school.edu', password: 'teacher123', role: 'teacher', name: 'Dr. Sarah Johnson' },
        { id: 3, email: 'student@school.edu', password: 'student123', role: 'student', name: 'John Doe', studentId: 'STU001' }
    ],
    exams: [
        {
            id: 1,
            title: 'Midterm Exam - Computer Science',
            subject: 'Computer Science',
            date: '2024-01-15',
            totalMarks: 100,
            duration: '2 hours',
            questionsCount: 20,
            submissionsCount: 45,
            gradedCount: 45,
            status: 'completed',
            avgScore: 78.5,
            questions: [
                { id: 1, text: 'Explain the concept of Object-Oriented Programming', maxMarks: 10, avgScore: 7.5 },
                { id: 2, text: 'What is the difference between Stack and Queue?', maxMarks: 10, avgScore: 9.2 },
                { id: 3, text: 'Write a program to implement Binary Search', maxMarks: 15, avgScore: 11.0 }
            ]
        },
        {
            id: 2,
            title: 'Final Exam - Mathematics',
            subject: 'Mathematics',
            date: '2024-01-20',
            totalMarks: 100,
            duration: '3 hours',
            questionsCount: 15,
            submissionsCount: 38,
            gradedCount: 12,
            status: 'in_progress',
            avgScore: 72.3,
            questions: [
                { id: 1, text: 'Solve the differential equation dy/dx + 2y = 4', maxMarks: 15, avgScore: 8.5 },
                { id: 2, text: 'Define Riemann Sums', maxMarks: 5, avgScore: 3.2 }
            ]
        },
        {
            id: 3,
            title: 'Quiz - Physics Chapter 5',
            subject: 'Physics',
            date: '2024-01-25',
            totalMarks: 50,
            duration: '1 hour',
            questionsCount: 10,
            submissionsCount: 0,
            gradedCount: 0,
            status: 'upcoming',
            avgScore: 0,
            questions: []
        }
    ],
    students: [
        { id: 1, name: 'John Doe', studentId: 'STU001', email: 'john@school.edu', class: '10-A', totalExams: 5, avgScore: 85.5 },
        { id: 2, name: 'Jane Smith', studentId: 'STU002', email: 'jane@school.edu', class: '10-A', totalExams: 5, avgScore: 92.3 },
        { id: 3, name: 'Mike Johnson', studentId: 'STU003', email: 'mike@school.edu', class: '10-B', totalExams: 5, avgScore: 78.9 },
        { id: 4, name: 'Emily Brown', studentId: 'STU004', email: 'emily@school.edu', class: '10-A', totalExams: 5, avgScore: 88.7 }
    ],
    studentResults: [
        {
            examId: 1,
            examTitle: 'Midterm Exam - Computer Science',
            subject: 'Computer Science',
            date: '2024-01-15',
            totalMarks: 100,
            scoredMarks: 87,
            percentage: 87,
            grade: 'A',
            feedback: 'Excellent performance! Strong understanding of core concepts.',
            questionWise: [
                { id: 1, question: 'Explain the concept of Object-Oriented Programming', maxMarks: 10, scored: 9, feedback: 'Very good explanation. Consider adding more real-world examples.' },
                { id: 2, question: 'What is the difference between Stack and Queue?', maxMarks: 10, scored: 10, feedback: 'Perfect answer with clear examples.' },
                { id: 3, question: 'Write a program to implement Binary Search', maxMarks: 15, scored: 13, feedback: 'Good implementation. Minor optimization possible in edge cases.' }
            ]
        }
    ],
    reviewSubmissions: [
        { studentId: 'STU001', studentName: 'John Doe', aiScore: 87, totalMarks: 100, status: 'Reviewed', hasDiscrepancy: false },
        { studentId: 'STU002', studentName: 'Jane Smith', aiScore: 92, totalMarks: 100, status: 'Pending', hasDiscrepancy: true },
        { studentId: 'STU003', studentName: 'Mike Johnson', aiScore: 78, totalMarks: 100, status: 'Pending', hasDiscrepancy: false },
        { studentId: 'STU004', studentName: 'Emily Brown', aiScore: 88, totalMarks: 100, status: 'Reviewed', hasDiscrepancy: true },
    ]
};

let MockData = {};
Object.assign(MockData, BASE_MOCK_DATA); // Initialize MockData with base values

// --- DATA PERSISTENCE FUNCTIONS ---
function saveDataToLocalStorage() {
    // Only save the dynamic parts of the data that the user can change
    localStorage.setItem('persistedUsers', JSON.stringify(MockData.users));
    localStorage.setItem('persistedStudents', JSON.stringify(MockData.students));
    localStorage.setItem('persistedExams', JSON.stringify(MockData.exams));
}

function loadDataFromLocalStorage() {
    const persistedUsers = localStorage.getItem('persistedUsers');
    const persistedStudents = localStorage.getItem('persistedStudents');
    const persistedExams = localStorage.getItem('persistedExams');
    
    if (persistedUsers) {
        MockData.users = JSON.parse(persistedUsers);
    }
    if (persistedStudents) {
        MockData.students = JSON.parse(persistedStudents);
    }
    if (persistedExams) {
        MockData.exams = JSON.parse(persistedExams);
    }
}

// Router
class Router {
    constructor() {
        this.routes = {};
    }

    register(path, handler) {
        this.routes[path] = handler;
    }

    navigate(path, params = {}) {
        AppState.currentView = path;
        if (this.routes[path]) {
            this.routes[path](params);
        }
        this.updateNavigation();
    }

    updateNavigation() {
        // Update active navigation items
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('bg-blue-100', 'text-blue-700', 'border-blue-500');
        });
    }
}

const router = new Router();

// Utility Functions
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 px-6 py-4 rounded-lg shadow-lg z-50 fade-in ${
        type === 'success' ? 'bg-green-500' : type === 'error' ? 'bg-red-500' : 'bg-blue-500'
    } text-white`;
    notification.innerHTML = `
        <div class="flex items-center gap-3">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
    `;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

// Authentication Functions
function handleLogin(event) {
    event.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    const user = MockData.users.find(u => u.email === email && u.password === password);
    
    if (user) {
        AppState.currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        showNotification(`Welcome back, ${user.name}!`, 'success');
        
        // Navigate to appropriate dashboard
        if (user.role === 'teacher') {
            router.navigate('teacher-dashboard');
        } else if (user.role === 'student') {
            router.navigate('student-dashboard');
        } else if (user.role === 'admin') {
            router.navigate('admin-dashboard');
        }
    } else {
        showNotification('Invalid credentials. Please try again.', 'error');
    }
}

function handleLogout() {
    AppState.currentUser = null;
    localStorage.removeItem('currentUser');
    showNotification('Logged out successfully', 'success');
    router.navigate('login');
}

// View Renderers
function renderLogin() {
    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="min-h-screen bg-gradient-to-br from-blue-50 via-slate-50 to-blue-100 flex items-center justify-center p-4">
            <div class="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 fade-in">
                <div class="text-center mb-8">
                    <div class="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full mb-4">
                        <i class="fas fa-graduation-cap text-white text-2xl"></i>
                    </div>
                    <h1 class="text-3xl font-bold text-slate-800 mb-2">AI Exam Grading</h1>
                    <p class="text-slate-600">Intelligent Assessment System</p>
                </div>

                <form id="loginForm" class="space-y-6">
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-2">Email Address</label>
                        <input type="email" id="email" required
                            class="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                            placeholder="Enter your email">
                    </div>
                    
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-2">Password</label>
                        <input type="password" id="password" required
                            class="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                            placeholder="Enter your password">
                    </div>

                    <button type="submit"
                        class="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition duration-200 transform hover:scale-105">
                        Sign In
                    </button>
                </form>

                <div class="mt-8 pt-6 border-t border-slate-200">
                    <p class="text-sm text-slate-600 font-medium mb-3">Demo Credentials:</p>
                    <div class="space-y-2 text-xs text-slate-600">
                        <div class="bg-slate-50 p-3 rounded-lg">
                            <p class="font-semibold text-blue-600">Teacher:</p>
                            <p>Email: teacher@school.edu</p>
                            <p>Password: teacher123</p>
                        </div>
                        <div class="bg-slate-50 p-3 rounded-lg">
                            <p class="font-semibold text-green-600">Student:</p>
                            <p>Email: student@school.edu</p>
                            <p>Password: student123</p>
                        </div>
                        <div class="bg-slate-50 p-3 rounded-lg">
                            <p class="font-semibold text-purple-600">Admin:</p>
                            <p>Email: admin@school.edu</p>
                            <p>Password: admin123</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.getElementById('loginForm').addEventListener('submit', handleLogin);
}

function renderTeacherDashboard() {
    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="min-h-screen bg-slate-50">
            <nav class="bg-white border-b border-slate-200 sticky top-0 z-40">
                <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div class="flex justify-between items-center h-16">
                        <div class="flex items-center gap-4">
                            <div class="flex items-center gap-3">
                                <div class="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                                    <i class="fas fa-graduation-cap text-white"></i>
                                </div>
                                <div>
                                    <h1 class="text-xl font-bold text-slate-800">AI Exam Grading</h1>
                                    <p class="text-xs text-slate-500">Teacher Dashboard</p>
                                </div>
                            </div>
                        </div>
                        
                        <div class="flex items-center gap-4">
                            <button class="p-2 hover:bg-slate-100 rounded-lg transition">
                                <i class="fas fa-bell text-slate-600"></i>
                            </button>
                            <div class="flex items-center gap-3">
                                <div class="text-right">
                                    <p class="text-sm font-semibold text-slate-800">${AppState.currentUser.name}</p>
                                    <p class="text-xs text-slate-500">${AppState.currentUser.role}</p>
                                </div>
                                <button onclick="handleLogout()" class="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition text-sm font-medium">
                                    <i class="fas fa-sign-out-alt mr-2"></i>Logout
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>

            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <div class="bg-white rounded-xl p-6 shadow-sm card-hover border border-slate-200">
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="text-slate-600 text-sm font-medium">Total Exams</p>
                                <p class="text-3xl font-bold text-slate-800 mt-2">${MockData.exams.length}</p>
                            </div>
                            <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                                <i class="fas fa-file-alt text-blue-600 text-xl"></i>
                            </div>
                        </div>
                    </div>
                    
                    <div class="bg-white rounded-xl p-6 shadow-sm card-hover border border-slate-200">
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="text-slate-600 text-sm font-medium">Total Students</p>
                                <p class="text-3xl font-bold text-slate-800 mt-2">${MockData.students.length}</p>
                            </div>
                            <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                                <i class="fas fa-users text-green-600 text-xl"></i>
                            </div>
                        </div>
                    </div>
                    
                    <div class="bg-white rounded-xl p-6 shadow-sm card-hover border border-slate-200">
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="text-slate-600 text-sm font-medium">Pending Grading</p>
                                <p class="text-3xl font-bold text-slate-800 mt-2">26</p>
                            </div>
                            <div class="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                                <i class="fas fa-clock text-orange-600 text-xl"></i>
                            </div>
                        </div>
                    </div>
                    
                    <div class="bg-white rounded-xl p-6 shadow-sm card-hover border border-slate-200">
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="text-slate-600 text-sm font-medium">Avg Score</p>
                                <p class="text-3xl font-bold text-slate-800 mt-2">75.4%</p>
                            </div>
                            <div class="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                                <i class="fas fa-chart-line text-purple-600 text-xl"></i>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="flex gap-4 mb-8">
                    <button onclick="showUploadModal()" class="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition duration-200 flex items-center gap-2">
                        <i class="fas fa-upload"></i>
                        Upload Answer Sheets
                    </button>
                    <button onclick="showCreateExamModalWrapper()" class="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition duration-200 flex items-center gap-2" id="createExamButton">
                        <i class="fas fa-plus"></i>
                        Create New Exam
                    </button>
                </div>

                <div class="bg-white rounded-xl shadow-sm border border-slate-200">
                    <div class="border-b border-slate-200">
                        <div class="flex gap-4 px-6">
                            <button onclick="switchTab('exams')" class="tab-btn px-4 py-4 font-semibold text-blue-600 border-b-2 border-blue-600" data-tab="exams">
                                Exams
                            </button>
                            <button onclick="switchTab('students')" class="tab-btn px-4 py-4 font-semibold text-slate-600 hover:text-slate-800" data-tab="students">
                                Students
                            </button>
                            <button onclick="switchTab('analytics')" class="tab-btn px-4 py-4 font-semibold text-slate-600 hover:text-slate-800" data-tab="analytics">
                                Analytics
                            </button>
                        </div>
                    </div>

                    <div id="tabContent" class="p-6">
                        ${renderExamsTab()}
                    </div>
                </div>
            </div>

            <div id="modalsContainer"></div>
        </div>
    `;
}

function renderExamsTab() {
    return `
        <div class="space-y-4">
            ${MockData.exams.map(exam => `
                <div class="border border-slate-200 rounded-lg p-6 hover:shadow-md transition card-hover">
                    <div class="flex items-start justify-between">
                        <div class="flex-1">
                            <div class="flex items-center gap-3 mb-2">
                                <h3 class="text-lg font-bold text-slate-800">${exam.title}</h3>
                                <span class="px-3 py-1 rounded-full text-xs font-semibold ${
                                    exam.status === 'completed' ? 'bg-green-100 text-green-700' :
                                    exam.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                                    'bg-slate-100 text-slate-700'
                                }">
                                    ${exam.status.replace('_', ' ').toUpperCase()}
                                </span>
                            </div>
                            
                            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                                <div>
                                    <p class="text-xs text-slate-500">Subject</p>
                                    <p class="text-sm font-semibold text-slate-700">${exam.subject}</p>
                                </div>
                                <div>
                                    <p class="text-xs text-slate-500">Date</p>
                                    <p class="text-sm font-semibold text-slate-700">${formatDate(exam.date)}</p>
                                </div>
                                <div>
                                    <p class="text-xs text-slate-500">Questions</p>
                                    <p class="text-sm font-semibold text-slate-700">${exam.questionsCount} Questions</p>
                                </div>
                                <div>
                                    <p class="text-xs text-slate-500">Submissions</p>
                                    <p class="text-sm font-semibold text-slate-700">${exam.submissionsCount}/${exam.submissionsCount}</p>
                                </div>
                            </div>

                            <div class="mt-4">
                                <div class="flex items-center justify-between text-xs text-slate-600 mb-2">
                                    <span>Grading Progress</span>
                                    <span>${exam.gradedCount}/${exam.submissionsCount} Graded</span>
                                </div>
                                <div class="w-full bg-slate-200 rounded-full h-2">
                                    <div class="bg-blue-600 h-2 rounded-full" style="width: ${exam.submissionsCount > 0 ? (exam.gradedCount / exam.submissionsCount * 100) : 0}%"></div>
                                </div>
                            </div>
                        </div>

                        <div class="flex flex-col gap-2 ml-6">
                            <button onclick="viewExamDetails(${exam.id})" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition text-sm font-medium">
                                <i class="fas fa-eye mr-2"></i>View Details
                            </button>
                            <button onclick="reviewGrading(${exam.id})" class="px-4 py-2 bg-green-50 hover:bg-green-100 text-green-700 rounded-lg transition text-sm font-medium">
                                <i class="fas fa-check mr-2"></i>Review
                            </button>
                        </div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

function renderStudentsTab() {
    return `
        <div class="space-y-4">
            <div class="flex justify-end mb-4">
                <button onclick="showCreateStudentModal()" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition duration-200 flex items-center gap-2">
                    <i class="fas fa-user-plus"></i>
                    Add New Student
                </button>
            </div>
            <div class="overflow-x-auto">
                <table class="w-full">
                    <thead class="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th class="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Student</th>
                            <th class="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">ID</th>
                            <th class="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Class</th>
                            <th class="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Exams Taken</th>
                            <th class="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Avg Score</th>
                            <th class="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-200">
                        ${MockData.students.map(student => `
                            <tr class="hover:bg-slate-50 transition">
                                <td class="px-4 py-4">
                                    <div class="flex items-center gap-3">
                                        <div class="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                            <span class="text-blue-600 font-semibold">${student.name.split(' ').map(n => n[0]).join('')}</span>
                                        </div>
                                        <div>
                                            <p class="font-semibold text-slate-800">${student.name}</p>
                                            <p class="text-sm text-slate-500">${student.email}</p>
                                        </div>
                                    </div>
                                </td>
                                <td class="px-4 py-4 text-slate-700">${student.studentId}</td>
                                <td class="px-4 py-4 text-slate-700">${student.class}</td>
                                <td class="px-4 py-4 text-slate-700">${student.totalExams}</td>
                                <td class="px-4 py-4">
                                    <span class="px-3 py-1 rounded-full text-sm font-semibold ${
                                        student.avgScore >= 85 ? 'bg-green-100 text-green-700' :
                                        student.avgScore >= 70 ? 'bg-blue-100 text-blue-700' :
                                        'bg-orange-100 text-orange-700'
                                    }">
                                        ${student.avgScore.toFixed(1)}%
                                    </span>
                                </td>
                                <td class="px-4 py-4">
                                    <button class="text-blue-600 hover:text-blue-800 font-medium text-sm">
                                        View Details
                                    </button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function renderAnalyticsTab() {
    return `
        <div class="space-y-6">
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div class="bg-slate-50 rounded-lg p-6">
                    <h3 class="text-lg font-bold text-slate-800 mb-4">Score Distribution</h3>
                    <div style="height: 300px;">
                        <canvas id="scoreChart"></canvas>
                    </div>
                </div>
                
                <div class="bg-slate-50 rounded-lg p-6">
                    <h3 class="text-lg font-bold text-slate-800 mb-4">Exam Performance Trends</h3>
                    <div style="height: 300px;">
                        <canvas id="trendChart"></canvas>
                    </div>
                </div>
            </div>

            <div class="bg-slate-50 rounded-lg p-6">
                <h3 class="text-lg font-bold text-slate-800 mb-4">Subject-wise Average Scores</h3>
                <div style="height: 300px;">
                    <canvas id="subjectChart"></canvas>
                </div>
            </div>
        </div>
    `;
}

function renderStudentDashboard() {
    const app = document.getElementById('app');
    const studentResults = MockData.studentResults;
    
    app.innerHTML = `
        <div class="min-h-screen bg-slate-50">
            <nav class="bg-white border-b border-slate-200 sticky top-0 z-40">
                <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div class="flex justify-between items-center h-16">
                        <div class="flex items-center gap-4">
                            <div class="flex items-center gap-3">
                                <div class="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                                    <i class="fas fa-graduation-cap text-white"></i>
                                </div>
                                <div>
                                    <h1 class="text-xl font-bold text-slate-800">AI Exam Grading</h1>
                                    <p class="text-xs text-slate-500">Student Portal</p>
                                </div>
                            </div>
                        </div>
                        
                        <div class="flex items-center gap-4">
                            <div class="flex items-center gap-3">
                                <div class="text-right">
                                    <p class="text-sm font-semibold text-slate-800">${AppState.currentUser.name}</p>
                                    <p class="text-xs text-slate-500">${AppState.currentUser.studentId}</p>
                                </div>
                                <button onclick="handleLogout()" class="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition text-sm font-medium">
                                    <i class="fas fa-sign-out-alt mr-2"></i>Logout
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>

            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div class="bg-white rounded-xl p-6 shadow-sm card-hover border border-slate-200">
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="text-slate-600 text-sm font-medium">Total Exams</p>
                                <p class="text-3xl font-bold text-slate-800 mt-2">5</p>
                            </div>
                            <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                                <i class="fas fa-file-alt text-blue-600 text-xl"></i>
                            </div>
                        </div>
                    </div>
                    
                    <div class="bg-white rounded-xl p-6 shadow-sm card-hover border border-slate-200">
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="text-slate-600 text-sm font-medium">Average Score</p>
                                <p class="text-3xl font-bold text-slate-800 mt-2">85.5%</p>
                            </div>
                            <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                                <i class="fas fa-chart-line text-green-600 text-xl"></i>
                            </div>
                        </div>
                    </div>
                    
                    <div class="bg-white rounded-xl p-6 shadow-sm card-hover border border-slate-200">
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="text-slate-600 text-sm font-medium">Class Rank</p>
                                <p class="text-3xl font-bold text-slate-800 mt-2">3<span class="text-lg">/45</span></p>
                            </div>
                            <div class="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                                <i class="fas fa-trophy text-purple-600 text-xl"></i>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="bg-white rounded-xl shadow-sm border border-slate-200 mb-8">
                    <div class="border-b border-slate-200 px-6 py-4">
                        <h2 class="text-xl font-bold text-slate-800">Recent Exam Results</h2>
                    </div>
                    <div class="p-6">
                        ${studentResults.map(result => `
                            <div class="border border-slate-200 rounded-lg p-6 mb-4 hover:shadow-md transition">
                                <div class="flex items-start justify-between mb-4">
                                    <div>
                                        <h3 class="text-lg font-bold text-slate-800">${result.examTitle}</h3>
                                        <p class="text-sm text-slate-600 mt-1">${result.subject} • ${formatDate(result.date)}</p>
                                    </div>
                                    <div class="text-right">
                                        <p class="text-3xl font-bold text-blue-600">${result.scoredMarks}/${result.totalMarks}</p>
                                        <p class="text-sm text-slate-600 mt-1">Grade: <span class="font-bold text-green-600">${result.grade}</span></p>
                                    </div>
                                </div>

                                <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                                    <p class="text-sm font-semibold text-blue-800 mb-2">
                                        <i class="fas fa-comment-alt mr-2"></i>AI-Generated Feedback
                                    </p>
                                    <p class="text-sm text-blue-700">${result.feedback}</p>
                                </div>

                                <button onclick="toggleQuestionDetails(${result.examId})" class="text-blue-600 hover:text-blue-800 font-medium text-sm flex items-center gap-2">
                                    <i class="fas fa-chevron-down"></i>
                                    View Question-wise Performance
                                </button>

                                <div id="questions-${result.examId}" class="hidden mt-4 space-y-3">
                                    ${result.questionWise.map(q => `
                                        <div class="bg-slate-50 rounded-lg p-4 border border-slate-200">
                                            <div class="flex items-start justify-between mb-2">
                                                <p class="text-sm font-semibold text-slate-800 flex-1">Q${q.id}. ${q.question}</p>
                                                <span class="px-3 py-1 rounded-full text-xs font-bold ${
                                                    q.scored === q.maxMarks ? 'bg-green-100 text-green-700' :
                                                    q.scored >= q.maxMarks * 0.7 ? 'bg-blue-100 text-blue-700' :
                                                    'bg-orange-100 text-orange-700'
                                                }">
                                                    ${q.scored}/${q.maxMarks}
                                                </span>
                                            </div>
                                            <div class="bg-white rounded p-3 mt-2">
                                                <p class="text-xs text-slate-600">
                                                    <i class="fas fa-robot text-blue-600 mr-2"></i>${q.feedback}
                                                </p>
                                            </div>
                                        </div>
                                    `).join('')}
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div class="bg-white rounded-xl shadow-sm border border-slate-200">
                    <div class="border-b border-slate-200 px-6 py-4">
                        <h2 class="text-xl font-bold text-slate-800">Performance Trend</h2>
                    </div>
                    <div class="p-6">
                        <div style="height: 300px;">
                            <canvas id="studentPerformanceChart"></canvas>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Initialize student performance chart
    setTimeout(() => initStudentChart(), 100);
}

function renderAdminDashboard() {
    const app = document.getElementById('app');
    
    // Calculate current counts dynamically
    const teacherCount = MockData.users.filter(u => u.role === 'teacher').length;
    const studentCount = MockData.users.filter(u => u.role === 'student').length;

    app.innerHTML = `
        <div class="min-h-screen bg-slate-50">
            <nav class="bg-white border-b border-slate-200 sticky top-0 z-40">
                <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div class="flex justify-between items-center h-16">
                        <div class="flex items-center gap-4">
                            <div class="flex items-center gap-3">
                                <div class="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
                                    <i class="fas fa-user-shield text-white"></i>
                                </div>
                                <div>
                                    <h1 class="text-xl font-bold text-slate-800">AI Exam Grading</h1>
                                    <p class="text-xs text-slate-500">Admin Dashboard</p>
                                </div>
                            </div>
                        </div>
                        
                        <div class="flex items-center gap-4">
                            <div class="flex items-center gap-3">
                                <div class="text-right">
                                    <p class="text-sm font-semibold text-slate-800">${AppState.currentUser.name}</p>
                                    <p class="text-xs text-slate-500">${AppState.currentUser.role}</p>
                                </div>
                                <button onclick="handleLogout()" class="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition text-sm font-medium">
                                    <i class="fas fa-sign-out-alt mr-2"></i>Logout
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>

            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <div class="bg-white rounded-xl p-6 shadow-sm card-hover border border-slate-200">
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="text-slate-600 text-sm font-medium">Total Teachers</p>
                                <p class="text-3xl font-bold text-slate-800 mt-2">${teacherCount}</p>
                            </div>
                            <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                                <i class="fas fa-chalkboard-teacher text-blue-600 text-xl"></i>
                            </div>
                        </div>
                    </div>
                    
                    <div class="bg-white rounded-xl p-6 shadow-sm card-hover border border-slate-200">
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="text-slate-600 text-sm font-medium">Total Students</p>
                                <p class="text-3xl font-bold text-slate-800 mt-2">${studentCount}</p>
                            </div>
                            <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                                <i class="fas fa-users text-green-600 text-xl"></i>
                            </div>
                        </div>
                    </div>
                    
                    <div class="bg-white rounded-xl p-6 shadow-sm card-hover border border-slate-200">
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="text-slate-600 text-sm font-medium">Total Exams</p>
                                <p class="text-3xl font-bold text-slate-800 mt-2">47</p>
                            </div>
                            <div class="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                                <i class="fas fa-file-alt text-purple-600 text-xl"></i>
                            </div>
                        </div>
                    </div>
                    
                    <div class="bg-white rounded-xl p-6 shadow-sm card-hover border border-slate-200">
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="text-slate-600 text-sm font-medium">AI Usage</p>
                                <p class="text-3xl font-bold text-slate-800 mt-2">92%</p>
                            </div>
                            <div class="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                                <i class="fas fa-robot text-orange-600 text-xl"></i>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div class="bg-white rounded-xl shadow-sm border border-slate-200">
                        <div class="border-b border-slate-200 px-6 py-4 flex items-center justify-between">
                            <h2 class="text-xl font-bold text-slate-800">User Management</h2>
                            <button onclick="showAddUserModal()" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium">
                                <i class="fas fa-plus mr-2"></i>Add User
                            </button>
                        </div>
                        <div class="p-6">
                            <div class="space-y-3">
                                <div class="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                                    <div>
                                        <p class="font-semibold text-slate-800">Teachers</p>
                                        <p class="text-sm text-slate-600">${teacherCount} active users</p>
                                    </div>
                                    <button onclick="showUserListModal('teacher')" class="text-blue-600 hover:text-blue-800">Manage</button>
                                </div>
                                <div class="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                                    <div>
                                        <p class="font-semibold text-slate-800">Students</p>
                                        <p class="text-sm text-slate-600">${studentCount} active users</p>
                                    </div>
                                    <button onclick="showUserListModal('student')" class="text-blue-600 hover:text-blue-800">Manage</button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="bg-white rounded-xl shadow-sm border border-slate-200">
                        <div class="border-b border-slate-200 px-6 py-4">
                            <h2 class="text-xl font-bold text-slate-800">System Settings</h2>
                        </div>
                        <div class="p-6">
                            <div class="space-y-4">
                                <div class="flex items-center justify-between">
                                    <div>
                                        <p class="font-semibold text-slate-800">AI Model Configuration</p>
                                        <p class="text-sm text-slate-600">Configure OCR & NLP settings</p>
                                    </div>
                                    <button onclick="showAIConfigModal()" class="text-blue-600 hover:text-blue-800">
                                        <i class="fas fa-cog"></i>
                                    </button>
                                </div>
                                <div class="flex items-center justify-between">
                                    <div>
                                        <p class="font-semibold text-slate-800">Grading Rubrics</p>
                                        <p class="text-sm text-slate-600">System-wide rubric templates</p>
                                    </div>
                                    <button onclick="showRubricsSettingsModal()" class="text-blue-600 hover:text-blue-800">
                                        <i class="fas fa-cog"></i>
                                    </button>
                                </div>
                                <div class="flex items-center justify-between">
                                    <div>
                                        <p class="font-semibold text-slate-800">Security Settings</p>
                                        <p class="text-sm text-slate-600">Access control & permissions</p>
                                    </div>
                                    <button onclick="showSecuritySettingsModal()" class="text-blue-600 hover:text-blue-800">
                                        <i class="fas fa-cog"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div id="modalsContainer"></div>
        </div>
    `;
}

// Modal Functions (Original)
function showUploadModal() {
    const modal = `
        <div id="uploadModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 fade-in">
            <div class="bg-white rounded-2xl shadow-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                <div class="border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 bg-white">
                    <h2 class="text-2xl font-bold text-slate-800">Upload Answer Sheets</h2>
                    <button onclick="closeModal('uploadModal')" class="text-slate-400 hover:text-slate-600">
                        <i class="fas fa-times text-xl"></i>
                    </button>
                </div>

                <div class="p-6">
                    <div class="mb-6">
                        <label class="block text-sm font-semibold text-slate-700 mb-2">Select Exam</label>
                        <select id="examSelect" class="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none">
                            <option value="">Choose an exam...</option>
                            ${MockData.exams.map(exam => `
                                <option value="${exam.id}">${exam.title}</option>
                            `).join('')}
                        </select>
                    </div>

                    <div class="mb-6">
                        <label class="block text-sm font-semibold text-slate-700 mb-2">Upload Files</label>
                        <div id="dropzone" class="dropzone rounded-lg p-8 text-center cursor-pointer">
                            <input type="file" id="fileInput" multiple accept=".pdf,.jpg,.jpeg,.png" class="hidden">
                            <i class="fas fa-cloud-upload-alt text-5xl text-slate-400 mb-4"></i>
                            <p class="text-slate-600 font-medium mb-2">Drag and drop files here or click to browse</p>
                            <p class="text-sm text-slate-500">Supports: PDF, JPG, PNG (Max 10MB per file)</p>
                        </div>
                        <div id="fileList" class="mt-4 space-y-2"></div>
                    </div>

                    <div class="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <label class="flex items-center gap-3 cursor-pointer">
                            <input type="checkbox" id="autoGrade" checked class="w-5 h-5 text-blue-600 rounded">
                            <div>
                                <p class="font-semibold text-blue-800">Enable AI Auto-Grading</p>
                                <p class="text-sm text-blue-600">Automatically grade answers using AI after upload</p>
                            </div>
                        </label>
                    </div>

                    <div class="flex gap-4">
                        <button onclick="startUploadAndGrading()" class="flex-1 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition">
                            <i class="fas fa-upload mr-2"></i>Upload & Start Grading
                        </button>
                        <button onclick="closeModal('uploadModal')" class="px-6 py-3 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold rounded-lg transition">
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.getElementById('modalsContainer').innerHTML += modal;

    // Setup dropzone
    const dropzone = document.getElementById('dropzone');
    const fileInput = document.getElementById('fileInput');

    dropzone.addEventListener('click', () => fileInput.click());
    dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('dragover');
    });
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
    dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('dragover');
        handleFiles(e.dataTransfer.files);
    });
    fileInput.addEventListener('change', (e) => handleFiles(e.target.files));
}

function handleFiles(files) {
    const fileList = document.getElementById('fileList');
    fileList.innerHTML = '';

    Array.from(files).forEach((file, index) => {
        const fileItem = document.createElement('div');
        fileItem.className = 'flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200';
        fileItem.innerHTML = `
            <div class="flex items-center gap-3">
                <i class="fas fa-file-alt text-blue-600"></i>
                <div>
                    <p class="text-sm font-semibold text-slate-800">${file.name}</p>
                    <p class="text-xs text-slate-500">${(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
            </div>
            <button onclick="this.parentElement.remove()" class="text-red-600 hover:text-red-800">
                <i class="fas fa-times"></i>
            </button>
        `;
        fileList.appendChild(fileItem);
    });
}

function startUploadAndGrading() {
    const examSelect = document.getElementById('examSelect');
    if (!examSelect.value) {
        showNotification('Please select an exam first', 'error');
        return;
    }

    closeModal('uploadModal');
    showGradingProgress();
}

function showGradingProgress() {
    const modal = `
        <div id="gradingModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 fade-in">
            <div class="bg-white rounded-2xl shadow-2xl max-w-2xl w-full mx-4">
                <div class="p-8 text-center">
                    <div class="inline-flex items-center justify-center w-20 h-20 bg-blue-100 rounded-full mb-6 grading-pulse">
                        <i class="fas fa-robot text-blue-600 text-3xl"></i>
                    </div>
                    
                    <h2 class="text-2xl font-bold text-slate-800 mb-2">AI Grading in Progress</h2>
                    <p class="text-slate-600 mb-8">Please wait while our AI evaluates the answer sheets...</p>

                    <div class="space-y-4 mb-8">
                        <div id="step1" class="flex items-center gap-4 p-4 bg-blue-50 rounded-lg border-2 border-blue-500">
                            <div class="spinner"></div>
                            <div class="text-left flex-1">
                                <p class="font-semibold text-slate-800">Uploading Files</p>
                                <p class="text-sm text-slate-600">Processing 3 files...</p>
                            </div>
                        </div>
                        
                        <div id="step2" class="flex items-center gap-4 p-4 bg-slate-50 rounded-lg border-2 border-slate-200">
                            <div class="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center">
                                <i class="fas fa-eye text-slate-400"></i>
                            </div>
                            <div class="text-left flex-1">
                                <p class="font-semibold text-slate-600">OCR Processing</p>
                                <p class="text-sm text-slate-500">Extracting handwritten text...</p>
                            </div>
                        </div>
                        
                        <div id="step3" class="flex items-center gap-4 p-4 bg-slate-50 rounded-lg border-2 border-slate-200">
                            <div class="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center">
                                <i class="fas fa-brain text-slate-400"></i>
                            </div>
                            <div class="text-left flex-1">
                                <p class="font-semibold text-slate-600">NLP Analysis</p>
                                <p class="text-sm text-slate-500">Evaluating answer quality...</p>
                            </div>
                        </div>
                        
                        <div id="step4" class="flex items-center gap-4 p-4 bg-slate-50 rounded-lg border-2 border-slate-200">
                            <div class="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center">
                                <i class="fas fa-check text-slate-400"></i>
                            </div>
                            <div class="text-left flex-1">
                                <p class="font-semibold text-slate-600">Generating Results</p>
                                <p class="text-sm text-slate-500">Creating feedback and scores...</p>
                            </div>
                        </div>
                    </div>

                    <div class="mb-6">
                        <div class="flex items-center justify-between text-sm text-slate-600 mb-2">
                            <span>Overall Progress</span>
                            <span id="progressPercent">0%</span>
                        </div>
                        <div class="w-full bg-slate-200 rounded-full h-3">
                            <div id="progressBar" class="bg-blue-600 h-3 rounded-full transition-all duration-500" style="width: 0%"></div>
                        </div>
                    </div>

                    <p class="text-sm text-slate-500">This may take a few minutes depending on the number of submissions...</p>
                </div>
            </div>
        </div>
    `;

    document.getElementById('modalsContainer').innerHTML += modal;

    // Simulate grading progress
    simulateGradingProgress();
}

function simulateGradingProgress() {
    let progress = 0;
    const steps = ['step1', 'step2', 'step3', 'step4'];
    let currentStep = 0;

    const interval = setInterval(() => {
        progress += 2;
        document.getElementById('progressBar').style.width = progress + '%';
        document.getElementById('progressPercent').textContent = progress + '%';

        // Update steps
        if (progress >= 25 && currentStep === 0) {
            completeStep('step1');
            activateStep('step2');
            currentStep = 1;
        } else if (progress >= 50 && currentStep === 1) {
            completeStep('step2');
            activateStep('step3');
            currentStep = 2;
        } else if (progress >= 75 && currentStep === 2) {
            completeStep('step3');
            activateStep('step4');
            currentStep = 3;
        } else if (progress >= 100) {
            completeStep('step4');
            clearInterval(interval);
            setTimeout(() => {
                closeModal('gradingModal');
                showNotification('Grading completed successfully! Results are ready for review.', 'success');
            }, 1000);
        }
    }, 100);
}

function completeStep(stepId) {
    const step = document.getElementById(stepId);
    step.className = 'flex items-center gap-4 p-4 bg-green-50 rounded-lg border-2 border-green-500';
    step.querySelector('.spinner, .w-10').outerHTML = `
        <div class="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
            <i class="fas fa-check text-white"></i>
        </div>
    `;
    step.querySelectorAll('p').forEach(p => p.classList.remove('text-slate-600', 'text-slate-500'));
    step.querySelectorAll('p').forEach(p => p.classList.add('text-green-700'));
}

function activateStep(stepId) {
    const step = document.getElementById(stepId);
    step.className = 'flex items-center gap-4 p-4 bg-blue-50 rounded-lg border-2 border-blue-500';
    step.querySelector('.w-10').outerHTML = '<div class="spinner"></div>';
    step.querySelectorAll('p')[0].classList.remove('text-slate-600');
    step.querySelectorAll('p')[0].classList.add('text-slate-800');
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.remove();
}

// --- STUDENT MANAGEMENT FUNCTIONS ---

function showCreateStudentModal() {
    const modal = `
        <div id="createStudentModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 fade-in">
            <div class="bg-white rounded-2xl shadow-2xl m-4 md:m-10 max-w-lg w-full mx-auto max-h-[90vh] overflow-y-auto">
                <div class="flex justify-between items-center p-6 border-b sticky top-0 bg-white">
                    <h3 class="text-xl font-semibold text-slate-800 flex items-center">
                        <i class="fas fa-user-plus text-blue-600 mr-3"></i>
                        Add New Student
                    </h3>
                    <button onclick="closeModal('createStudentModal')" class="text-slate-400 hover:text-slate-600">
                        <i class="fas fa-times text-2xl"></i>
                    </button>
                </div>
                
                <form id="createStudentForm" class="p-6 space-y-4">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label for="studentName" class="block text-sm font-medium text-slate-700">Full Name</label>
                            <input type="text" id="studentName" name="name" required
                                   class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border">
                        </div>
                        <div>
                            <label for="studentEmail" class="block text-sm font-medium text-slate-700">Email</label>
                            <input type="email" id="studentEmail" name="email" required
                                   class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border">
                        </div>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label for="studentId" class="block text-sm font-medium text-slate-700">Student ID</label>
                            <input type="text" id="studentId" name="studentId" required placeholder="e.g., STU005"
                                   class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border">
                        </div>
                        <div>
                            <label for="studentClass" class="block text-sm font-medium text-slate-700">Class/Grade</label>
                            <input type="text" id="studentClass" name="class" required placeholder="e.g., 10-A"
                                   class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border">
                        </div>
                    </div>
                    
                    <div>
                        <label for="studentPassword" class="block text-sm font-medium text-slate-700">Temporary Password</label>
                        <input type="password" id="studentPassword" name="password" value="student123" required
                               class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border">
                        <p class="text-xs text-slate-500 mt-1">This will allow the student to log into the Student Portal.</p>
                    </div>

                    <div class="flex justify-end pt-4 border-t">
                        <button type="button" onclick="closeModal('createStudentModal')" 
                                class="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 mr-2 transition-colors">
                            Cancel
                        </button>
                        <button type="submit" 
                                class="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors">
                            <i class="fas fa-save mr-2"></i> Create Student
                        </button>
                    </div>
                </form>
            </div>
        </div>
    `;
    document.getElementById('modalsContainer').innerHTML += modal;
    
    // Set up event listeners 
    document.getElementById('createStudentForm').onsubmit = handleCreateStudent;
}

function handleCreateStudent(event) {
    event.preventDefault();
    const form = event.target;
    const formData = new FormData(form);
    
    const newStudent = {
        id: MockData.students.length + 1,
        name: formData.get('name'),
        studentId: formData.get('studentId'),
        email: formData.get('email'),
        class: formData.get('class'),
        totalExams: 0, // New student starts with 0 exams
        avgScore: 0,
    };
    
    // Basic validation
    if (MockData.students.some(s => s.studentId === newStudent.studentId)) {
        showNotification('Error: Student ID already exists.', 'error');
        return;
    }
    
    // 1. Add to Students List
    MockData.students.push(newStudent);
    
    // 2. Add as a regular User for login (mocking)
    MockData.users.push({
        id: newStudent.id,
        email: newStudent.email,
        password: formData.get('password'),
        role: 'student',
        name: newStudent.name
    });

    closeModal('createStudentModal');
    
    // Re-render Students Tab to show new entry
    const content = document.getElementById('tabContent');
    // Only re-render if we are currently on the students tab
    if (AppState.currentView === 'teacher-dashboard' && document.querySelector('[data-tab="students"]')) {
        switchTab('students');
    }
    
    saveDataToLocalStorage(); // Save changes

    showNotification(`Student "${newStudent.name}" created successfully.`, 'success');
    
    form.reset();
}

// --- ADMIN MANAGEMENT FUNCTIONS ---

function showAddUserModal(defaultRole = '') {
    const modal = `
        <div id="addUserModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 fade-in">
            <div class="bg-white rounded-2xl shadow-2xl m-4 md:m-10 max-w-md w-full mx-auto max-h-[90vh] overflow-y-auto">
                <div class="flex justify-between items-center p-6 border-b sticky top-0 bg-white">
                    <h3 class="text-xl font-semibold text-slate-800 flex items-center">
                        <i class="fas fa-user-plus text-purple-600 mr-3"></i>
                        Add New System User
                    </h3>
                    <button onclick="closeModal('addUserModal')" class="text-slate-400 hover:text-slate-600">
                        <i class="fas fa-times text-2xl"></i>
                    </button>
                </div>
                
                <form id="addUserForm" class="p-6 space-y-4">
                    <div>
                        <label for="userName" class="block text-sm font-medium text-slate-700">Full Name</label>
                        <input type="text" id="userName" name="name" required
                               class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 p-2 border">
                    </div>
                    <div>
                        <label for="userEmail" class="block text-sm font-medium text-slate-700">Email Address</label>
                        <input type="email" id="userEmail" name="email" required
                               class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 p-2 border">
                    </div>
                    
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label for="userRole" class="block text-sm font-medium text-slate-700">User Role</label>
                            <select id="userRole" name="role" required
                                    class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 p-2 border">
                                <option value="teacher" ${defaultRole === 'teacher' ? 'selected' : ''}>Teacher</option>
                                <option value="student" ${defaultRole === 'student' ? 'selected' : ''}>Student</option>
                                <option value="admin" ${defaultRole === 'admin' ? 'selected' : ''}>Admin</option>
                            </select>
                        </div>
                        <div>
                            <label for="userPassword" class="block text-sm font-medium text-slate-700">Set Password</label>
                            <input type="text" id="userPassword" name="password" value="temp123" required
                                   class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 p-2 border">
                            <p class="text-xs text-slate-500 mt-1">Temporary password assigned.</p>
                        </div>
                    </div>
                    
                    <div id="studentIdField" class="hidden">
                        <label for="studentId" class="block text-sm font-medium text-slate-700">Student ID (Required for Student Role)</label>
                        <input type="text" id="studentId" name="studentId" placeholder="e.g., STU005"
                               class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 p-2 border">
                    </div>


                    <div class="flex justify-end pt-4 border-t">
                        <button type="button" onclick="closeModal('addUserModal')" 
                                class="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 mr-2 transition-colors">
                            Cancel
                        </button>
                        <button type="submit" 
                                class="px-4 py-2 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700 transition-colors">
                            <i class="fas fa-user-plus mr-2"></i> Create User
                        </button>
                    </div>
                </form>
            </div>
        </div>
    `;
    document.getElementById('modalsContainer').innerHTML += modal;
    
    // Set up event listeners 
    document.getElementById('addUserForm').onsubmit = handleNewUser;
    
    // Optional: Add logic to show/hide student ID field based on role selection
    const roleSelect = document.getElementById('userRole');
    const studentIdField = document.getElementById('studentIdField');
    
    const toggleStudentIdField = () => {
        if (roleSelect.value === 'student') {
            studentIdField.classList.remove('hidden');
            document.getElementById('studentId').required = true;
        } else {
            studentIdField.classList.add('hidden');
            document.getElementById('studentId').required = false;
        }
    };
    
    roleSelect.addEventListener('change', toggleStudentIdField);
    toggleStudentIdField(); // Run once on load
}

function handleNewUser(event) {
    event.preventDefault();
    const form = event.target;
    const formData = new FormData(form);
    
    const newUser = {
        name: formData.get('name'),
        email: formData.get('email'),
        role: formData.get('role'),
        password: formData.get('password'),
        studentId: formData.get('studentId') || null, // Only set if student
    };
    
    // Basic validation: Check if email already exists
    if (MockData.users.some(u => u.email === newUser.email)) {
        showNotification('Error: Email address already in use.', 'error');
        return;
    }
    
    // For student role, ensure student ID is provided
    if (newUser.role === 'student' && !newUser.studentId) {
        showNotification('Error: Student ID is required for the Student role.', 'error');
        return;
    }
    
    // 1. Add to MockData.users
    const newUserId = MockData.users.length + 1;
    MockData.users.push({
        id: newUserId,
        email: newUser.email,
        password: newUser.password,
        role: newUser.role,
        name: newUser.name,
        studentId: newUser.studentId
    });

    // 2. If student, add to MockData.students (for the teacher dashboard list)
    if (newUser.role === 'student') {
        MockData.students.push({
            id: newUserId,
            name: newUser.name,
            studentId: newUser.studentId,
            email: newUser.email,
            class: 'N/A', // Admin didn't ask for class, so N/A by default
            totalExams: 0,
            avgScore: 0
        });
    }

    closeModal('addUserModal');
    
    // Save the new data immediately
    saveDataToLocalStorage();

    // Re-render dashboard to update counts
    renderAdminDashboard();

    showNotification(`${newUser.role.charAt(0).toUpperCase() + newUser.role.slice(1)} "${newUser.name}" created successfully.`, 'success');
    
    form.reset();
}

function showUserListModal(role) {
    const users = MockData.users.filter(u => u.role === role);
    const title = role.charAt(0).toUpperCase() + role.slice(1) + 's';

    const modal = `
        <div id="userListModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 fade-in">
            <div class="bg-white rounded-2xl shadow-2xl m-4 md:m-10 max-w-4xl w-full mx-auto max-h-[90vh] overflow-y-auto">
                <div class="flex justify-between items-center p-6 border-b sticky top-0 bg-white">
                    <h3 class="text-xl font-semibold text-slate-800 flex items-center">
                        <i class="fas fa-users-cog text-blue-600 mr-3"></i>
                        Manage ${title}
                    </h3>
                    <div class="flex items-center gap-3">
                        <button onclick="closeModal('userListModal'); showAddUserModal('${role}')" 
                                class="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors flex items-center">
                            <i class="fas fa-plus mr-2"></i> Add New ${role.charAt(0).toUpperCase() + role.slice(1)}
                        </button>
                        <button onclick="closeModal('userListModal')" class="text-slate-400 hover:text-slate-600">
                            <i class="fas fa-times text-2xl"></i>
                        </button>
                    </div>
                </div>
                
                <div class="p-6">
                    <div class="overflow-x-auto">
                        <table class="min-w-full divide-y divide-slate-200">
                            <thead class="bg-slate-50">
                                <tr>
                                    <th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Name</th>
                                    <th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Email</th>
                                    ${role === 'student' ? '<th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Student ID</th>' : ''}
                                    <th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody class="bg-white divide-y divide-slate-200">
                                ${users.length > 0 ? users.map(user => `
                                    <tr>
                                        <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">${user.name}</td>
                                        <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-500">${user.email}</td>
                                        ${role === 'student' ? `<td class="px-6 py-4 whitespace-nowrap text-sm text-slate-500">${user.studentId || 'N/A'}</td>` : ''}
                                        <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                                            <button onclick="deleteUser(${user.id}, '${role}')" class="text-red-600 hover:text-red-900 font-semibold">
                                                <i class="fas fa-trash-alt mr-1"></i> Delete
                                            </button>
                                        </td>
                                    </tr>
                                `).join('') : `<tr><td colspan="4" class="px-6 py-4 text-center text-sm text-slate-500">No ${role}s found.</td></tr>`}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    `;
    document.getElementById('modalsContainer').innerHTML += modal;
}

function deleteUser(userId, role) {
    if(confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
        // Find the index of the user to delete
        const userIndex = MockData.users.findIndex(u => u.id === userId);
        
        if (userIndex > -1) {
            const user = MockData.users[userIndex];
            
            // Remove from the main users array
            MockData.users.splice(userIndex, 1);
            
            // If the user is a student, also remove them from the students array (used in teacher dashboard)
            if (role === 'student') {
                MockData.students = MockData.students.filter(s => s.email !== user.email);
            }
            
            // Persist the changes
            saveDataToLocalStorage();
            
            // Update the main admin dashboard counts
            renderAdminDashboard(); 
            
            // Refresh the user list modal to show the updated list
            closeModal('userListModal');
            showUserListModal(role);
            
            showNotification('User deleted successfully', 'success');
        }
    }
}

// --- SYSTEM SETTINGS MODALS ---

function showAIConfigModal() {
    const modal = `
        <div id="aiConfigModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 fade-in">
            <div class="bg-white rounded-2xl shadow-xl max-w-md w-full mx-4 overflow-hidden">
                <div class="flex justify-between items-center p-6 border-b bg-slate-50">
                    <h3 class="text-lg font-bold text-slate-800">AI Model Configuration</h3>
                    <button onclick="closeModal('aiConfigModal')" class="text-slate-400 hover:text-slate-600 transition">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="p-6 space-y-4">
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">OCR Engine</label>
                        <select class="w-full rounded-lg border-slate-300 border p-2 focus:ring-2 focus:ring-blue-500 outline-none">
                            <option value="google">Google Cloud Vision (Recommended)</option>
                            <option value="aws">AWS Textract</option>
                            <option value="tesseract">Tesseract (Open Source)</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">NLP Model</label>
                        <select class="w-full rounded-lg border-slate-300 border p-2 focus:ring-2 focus:ring-blue-500 outline-none">
                            <option value="gpt4">OpenAI GPT-4</option>
                            <option value="claude">Claude 3.5 Sonnet</option>
                            <option value="bert">BERT Fine-tuned</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">Confidence Threshold</label>
                        <input type="range" class="w-full" min="0" max="100" value="85">
                        <div class="flex justify-between text-xs text-slate-500">
                            <span>Liberal</span>
                            <span>Strict (85%)</span>
                        </div>
                    </div>
                    <button onclick="closeModal('aiConfigModal'); showNotification('AI Configuration saved successfully.', 'success')" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition mt-2">
                        Save Configuration
                    </button>
                </div>
            </div>
        </div>
    `;
    document.getElementById('modalsContainer').innerHTML += modal;
}

function showRubricsSettingsModal() {
    const modal = `
        <div id="rubricsSettingsModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 fade-in">
            <div class="bg-white rounded-2xl shadow-xl max-w-lg w-full mx-4 overflow-hidden">
                <div class="flex justify-between items-center p-6 border-b bg-slate-50">
                    <h3 class="text-lg font-bold text-slate-800">Manage Grading Rubrics</h3>
                    <button onclick="closeModal('rubricsSettingsModal')" class="text-slate-400 hover:text-slate-600 transition">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="p-6">
                    <div class="space-y-3 mb-6">
                        <div class="flex items-center justify-between p-3 border rounded-lg bg-slate-50">
                            <div>
                                <p class="font-medium text-slate-800">Standard Essay Rubric</p>
                                <p class="text-xs text-slate-500">English, History, Social Studies</p>
                            </div>
                            <button class="text-blue-600 hover:text-blue-800 text-sm font-medium">Edit</button>
                        </div>
                        <div class="flex items-center justify-between p-3 border rounded-lg bg-slate-50">
                            <div>
                                <p class="font-medium text-slate-800">Scientific Method Rubric</p>
                                <p class="text-xs text-slate-500">Physics, Chemistry, Biology</p>
                            </div>
                            <button class="text-blue-600 hover:text-blue-800 text-sm font-medium">Edit</button>
                        </div>
                        <div class="flex items-center justify-between p-3 border rounded-lg bg-slate-50">
                            <div>
                                <p class="font-medium text-slate-800">Math Step-by-Step</p>
                                <p class="text-xs text-slate-500">Mathematics, Calculus</p>
                            </div>
                            <button class="text-blue-600 hover:text-blue-800 text-sm font-medium">Edit</button>
                        </div>
                    </div>
                    <button onclick="closeModal('rubricsSettingsModal'); showNotification('New rubric template created.', 'success')" class="w-full border-2 border-dashed border-slate-300 text-slate-600 hover:border-blue-500 hover:text-blue-600 font-medium py-3 rounded-lg transition flex items-center justify-center gap-2">
                        <i class="fas fa-plus"></i> Create New Template
                    </button>
                </div>
            </div>
        </div>
    `;
    document.getElementById('modalsContainer').innerHTML += modal;
}

function showSecuritySettingsModal() {
    const modal = `
        <div id="securitySettingsModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 fade-in">
            <div class="bg-white rounded-2xl shadow-xl max-w-md w-full mx-4 overflow-hidden">
                <div class="flex justify-between items-center p-6 border-b bg-slate-50">
                    <h3 class="text-lg font-bold text-slate-800">Security Settings</h3>
                    <button onclick="closeModal('securitySettingsModal')" class="text-slate-400 hover:text-slate-600 transition">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="p-6 space-y-6">
                    <div class="space-y-4">
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="font-medium text-slate-800">Two-Factor Authentication</p>
                                <p class="text-xs text-slate-500">Require for all admin accounts</p>
                            </div>
                            <label class="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" checked class="sr-only peer">
                                <div class="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                            </label>
                        </div>
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="font-medium text-slate-800">Password Policy</p>
                                <p class="text-xs text-slate-500">Enforce strong passwords</p>
                            </div>
                            <label class="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" checked class="sr-only peer">
                                <div class="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                            </label>
                        </div>
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="font-medium text-slate-800">Guest Access</p>
                                <p class="text-xs text-slate-500">Allow view-only public links</p>
                            </div>
                            <label class="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" class="sr-only peer">
                                <div class="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                            </label>
                        </div>
                    </div>
                    <button onclick="closeModal('securitySettingsModal'); showNotification('Security settings updated.', 'success')" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition mt-2">
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
    `;
    document.getElementById('modalsContainer').innerHTML += modal;
}

// --- EXAM MANAGEMENT FUNCTIONS (Original) ---

let questionCount = 0; // State for question counter

function addQuestionField(initialText = '', initialMarks = '') {
    questionCount++;
    const container = document.getElementById('questionsContainer');
    if (!container) return; // Exit if container doesn't exist
    
    const qDiv = document.createElement('div');
    qDiv.className = 'flex space-x-2 items-center';
    qDiv.id = `question-field-${questionCount}`;

    qDiv.innerHTML = `
        <div class="flex-grow">
            <label for="qText-${questionCount}" class="block text-xs font-medium text-slate-600">Question ${questionCount} Text</label>
            <input type="text" id="qText-${questionCount}" name="questionText" value="${initialText}" placeholder="Explain the concept..." required
                   class="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-1.5 border text-sm">
        </div>
        <div class="w-20">
            <label for="qMarks-${questionCount}" class="block text-xs font-medium text-slate-600">Marks</label>
            <input type="number" id="qMarks-${questionCount}" name="questionMarks" value="${initialMarks}" required min="1"
                   class="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-1.5 border text-sm">
        </div>
        ${questionCount > 1 ? `<button type="button" onclick="removeQuestionField(${questionCount})" class="text-red-500 hover:text-red-700 mt-5"><i class="fas fa-trash-alt text-sm"></i></button>` : '<div class="w-6"></div>'}
    `;
    container.appendChild(qDiv);
}

function removeQuestionField(id) {
    const field = document.getElementById(`question-field-${id}`);
    if (field) {
        field.remove();
        // Reset counter on removal for simplicity in this mock-up
        if (document.getElementById('questionsContainer').children.length === 0) {
            questionCount = 0;
            addQuestionField();
        }
    }
}

function handleCreateExam(event) {
    event.preventDefault();
    const form = event.target;
    const formData = new FormData(form);
    
    // 1. Collect Questions
    const questions = [];
    const questionTexts = formData.getAll('questionText');
    const questionMarks = formData.getAll('questionMarks');
    
    for (let i = 0; i < questionTexts.length; i++) {
        // Skip empty or invalid fields
        if (questionTexts[i].trim() === '' || isNaN(parseInt(questionMarks[i]))) continue;

        questions.push({
            id: i + 1, 
            text: questionTexts[i],
            type: 'descriptive',
            marks: parseInt(questionMarks[i]),
        });
    }
    
    if (questions.length === 0) {
        showNotification('Please add at least one valid question.', 'error');
        return;
    }

    // 2. Build the Exam Payload
    const newExamPayload = {
        title: formData.get('title'),
        subject: formData.get('subject'),
        date: formData.get('date'),
        totalMarks: parseInt(formData.get('totalMarks')),
        duration: formData.get('duration'),
        questionsCount: questions.length,
        questions: questions
    };

    // 3. Simulated Frontend Success
    closeModal('createExamModal');
    
    // Add to MockData for visual update
    MockData.exams.push({
        id: MockData.exams.length + 1,
        title: newExamPayload.title,
        subject: newExamPayload.subject,
        date: newExamPayload.date,
        totalMarks: newExamPayload.totalMarks,
        duration: newExamPayload.duration,
        questionsCount: newExamPayload.questionsCount,
        submissionsCount: 0,
        gradedCount: 0,
        status: 'upcoming',
        avgScore: 0
    });
    
    // Save the new data immediately
    saveDataToLocalStorage();

    // Re-render dashboard to show new exam
    renderTeacherDashboard();

    showNotification(`Exam "${newExamPayload.title}" created successfully (Simulated).`, 'success');
    
    // Reset the form (optional, as modal is removed, but good practice)
    form.reset();
    questionCount = 0;
}

function showCreateExamModalWrapper() {
    const modal = `
        <div id="createExamModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 fade-in">
            <div class="bg-white rounded-2xl shadow-2xl m-4 md:m-10 max-w-2xl w-full mx-auto max-h-[90vh] overflow-y-auto">
                <div class="flex justify-between items-center p-6 border-b sticky top-0 bg-white">
                    <h3 class="text-xl font-semibold text-slate-800 flex items-center">
                        <i class="fas fa-file-circle-plus text-blue-600 mr-3"></i>
                        Create New Exam
                    </h3>
                    <button onclick="closeModal('createExamModal')" class="text-slate-400 hover:text-slate-600">
                        <i class="fas fa-times text-2xl"></i>
                    </button>
                </div>
                
                <form id="createExamForm" class="p-6 space-y-4">
                    <div>
                        <label for="examTitle" class="block text-sm font-medium text-slate-700">Exam Title</label>
                        <input type="text" id="examTitle" name="title" required
                               class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border">
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label for="examSubject" class="block text-sm font-medium text-slate-700">Subject</label>
                            <select id="examSubject" name="subject" required
                                    class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border">
                                <option value="">Select Subject</option>
                                <option value="Computer Science">Computer Science</option>
                                <option value="Mathematics">Mathematics</option>
                                <option value="Physics">Physics</option>
                                <option value="Chemistry">Chemistry</option>
                                <option value="English">English</option>
                            </select>
                        </div>
                        <div>
                            <label for="examDate" class="block text-sm font-medium text-slate-700">Date</label>
                            <input type="date" id="examDate" name="date" required
                                   class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border">
                        </div>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label for="totalMarks" class="block text-sm font-medium text-slate-700">Total Marks</label>
                            <input type="number" id="totalMarks" name="totalMarks" required min="1"
                                   class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border">
                        </div>
                        <div>
                            <label for="examDuration" class="block text-sm font-medium text-slate-700">Duration (e.g., 2 hours)</label>
                            <input type="text" id="examDuration" name="duration" placeholder="3 hours"
                                   class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border">
                        </div>
                    </div>

                    <div class="space-y-2">
                        <h4 class="text-base font-semibold text-slate-800">Exam Questions</h4>
                        <div id="questionsContainer" class="space-y-3 p-4 border rounded-md bg-slate-50">
                            </div>
                        <button type="button" onclick="addQuestionField()" 
                                class="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center">
                            <i class="fas fa-plus-circle mr-2"></i> Add Another Question
                        </button>
                    </div>
                    
                    <div class="flex justify-end pt-4 border-t">
                        <button type="button" onclick="closeModal('createExamModal')" 
                                class="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 mr-2 transition-colors">
                            Cancel
                        </button>
                        <button type="submit" 
                                class="px-4 py-2 text-sm font-medium text-white bg-green-500 rounded-lg hover:bg-green-600 transition-colors">
                            <i class="fas fa-save mr-2"></i> Save Exam
                        </button>
                    </div>
                </form>
            </div>
        </div>
    `;
    document.getElementById('modalsContainer').innerHTML += modal;
    
    // Set up event listeners and initial question field once the modal is in the DOM
    document.getElementById('createExamForm').onsubmit = handleCreateExam;
    
    // Clear and reset question count before showing and add the initial field
    const container = document.getElementById('questionsContainer');
    if (container) container.innerHTML = '';
    questionCount = 0;
    addQuestionField();
}

// --- EXAM DETAILS MODAL FUNCTION ---

function viewExamDetails(examId) {
    const exam = MockData.exams.find(e => e.id === examId);
    if (!exam) {
        showNotification('Exam not found.', 'error');
        return;
    }

    // Calculate overall average for comparison
    const totalAvgScore = MockData.exams.reduce((sum, e) => sum + e.avgScore, 0) / MockData.exams.length;

    const questionsList = exam.questions.map(q => `
        <div class="p-3 border-b border-slate-100 last:border-b-0">
            <div class="flex justify-between items-center text-sm font-medium text-slate-800">
                <p class="flex-1">Q${q.id}: ${q.text}</p>
                <span class="text-xs font-semibold text-slate-500 ml-4">${q.maxMarks} Marks</span>
            </div>
            <div class="flex justify-between text-xs mt-1 text-slate-600">
                <p>Average Score: <span class="font-semibold text-blue-600">${q.avgScore !== undefined ? q.avgScore.toFixed(2) : 'N/A'}</span></p>
            </div>
        </div>
    `).join('');

    const modal = `
        <div id="examDetailsModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 fade-in">
            <div class="bg-white rounded-2xl shadow-2xl m-4 md:m-10 max-w-4xl w-full mx-auto max-h-[90vh] overflow-y-auto">
                <div class="flex justify-between items-center p-6 border-b sticky top-0 bg-white">
                    <h3 class="text-xl font-semibold text-slate-800 flex items-center">
                        <i class="fas fa-chart-bar text-blue-600 mr-3"></i>
                        Exam Details & Analytics
                    </h3>
                    <button onclick="closeModal('examDetailsModal')" class="text-slate-400 hover:text-slate-600">
                        <i class="fas fa-times text-2xl"></i>
                    </button>
                </div>
                
                <div class="p-6 space-y-6">
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 border p-4 rounded-lg bg-slate-50">
                        <div><p class="text-xs text-slate-500">Exam Title</p><p class="font-bold text-slate-800">${exam.title}</p></div>
                        <div><p class="text-xs text-slate-500">Subject</p><p class="font-bold text-slate-800">${exam.subject}</p></div>
                        <div><p class="text-xs text-slate-500">Date/Duration</p><p class="font-bold text-slate-800">${formatDate(exam.date)} / ${exam.duration}</p></div>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div class="p-3 bg-blue-50 rounded-lg text-center"><p class="text-sm text-blue-700">Total Marks</p><p class="text-2xl font-bold text-blue-800">${exam.totalMarks}</p></div>
                        <div class="p-3 bg-green-50 rounded-lg text-center"><p class="text-sm text-green-700">Avg Score</p><p class="text-2xl font-bold text-green-800">${exam.avgScore.toFixed(1)}%</p></div>
                        <div class="p-3 bg-slate-50 rounded-lg text-center"><p class="text-sm text-slate-700">Submissions</p><p class="text-2xl font-bold text-slate-800">${exam.submissionsCount}</p></div>
                        <div class="p-3 bg-slate-50 rounded-lg text-center"><p class="text-sm text-slate-700">Graded</p><p class="text-2xl font-bold text-slate-800">${exam.gradedCount}</p></div>
                    </div>

                    <div class="p-4 bg-orange-50 border-l-4 border-orange-400 rounded-r-lg shadow-sm text-sm text-orange-800">
                        Overall average for all exams this semester is **${totalAvgScore.toFixed(1)}%**. This exam's average score of **${exam.avgScore.toFixed(1)}%** is ${exam.avgScore > totalAvgScore ? 'higher' : 'lower'} than the semester average.
                    </div>

                    <div class="bg-white rounded-lg border border-slate-200 shadow-sm">
                        <div class="p-4 border-b bg-slate-50">
                            <h4 class="font-semibold text-slate-800">Question-wise Performance Breakdown (${exam.questionsCount} Questions)</h4>
                        </div>
                        <div class="divide-y divide-slate-100">
                            ${questionsList.length > 0 ? questionsList : '<p class="p-4 text-slate-600">No question data available for this exam.</p>'}
                        </div>
                    </div>

                    <div class="flex justify-end pt-4">
                        <button onclick="reviewGrading(${exam.id}); closeModal('examDetailsModal');" class="px-6 py-3 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg transition duration-200">
                            <i class="fas fa-check-double mr-2"></i>Proceed to Review Submissions
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    document.getElementById('modalsContainer').innerHTML += modal;
}


// --- REVIEW GRADING MODAL FUNCTION ---

function reviewGrading(examId) {
    const exam = MockData.exams.find(e => e.id === examId);
    if (!exam) {
        showNotification('Exam not found.', 'error');
        return;
    }

    const reviewList = MockData.reviewSubmissions.map(sub => `
        <tr class="hover:bg-slate-50 transition ${sub.hasDiscrepancy ? 'bg-yellow-50/50' : ''}">
            <td class="px-4 py-3 text-sm font-semibold text-slate-800">${sub.studentName}</td>
            <td class="px-4 py-3 text-sm text-slate-600">${sub.studentId}</td>
            <td class="px-4 py-3 text-sm">
                <span class="font-bold text-lg ${sub.hasDiscrepancy ? 'text-orange-600' : 'text-green-600'}">
                    ${sub.aiScore}/${sub.totalMarks}
                </span>
            </td>
            <td class="px-4 py-3 text-sm">
                <span class="px-3 py-1 rounded-full text-xs font-semibold ${
                    sub.status === 'Reviewed' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                }">
                    ${sub.status}
                </span>
            </td>
            <td class="px-4 py-3">
                <button onclick="showReviewDetails('${sub.studentId}', ${exam.id})" class="text-blue-600 hover:text-blue-800 font-medium text-sm flex items-center">
                    ${sub.hasDiscrepancy ? '<i class="fas fa-exclamation-triangle text-orange-500 mr-1"></i>' : ''}
                    Review Details
                </button>
            </td>
        </tr>
    `).join('');
    
    const modal = `
        <div id="reviewModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 fade-in">
            <div class="bg-white rounded-2xl shadow-2xl m-4 md:m-10 max-w-5xl w-full mx-auto max-h-[90vh] overflow-y-auto">
                <div class="flex justify-between items-center p-6 border-b sticky top-0 bg-white">
                    <h3 class="text-xl font-semibold text-slate-800 flex items-center">
                        <i class="fas fa-clipboard-check text-green-600 mr-3"></i>
                        Review AI Grading: ${exam.title}
                    </h3>
                    <button onclick="closeModal('reviewModal')" class="text-slate-400 hover:text-slate-600">
                        <i class="fas fa-times text-2xl"></i>
                    </button>
                </div>
                
                <div class="p-6 space-y-6">
                    <div class="p-4 bg-blue-50 border-l-4 border-blue-400 rounded-r-lg text-sm text-blue-800">
                        <p class="font-semibold mb-1">Grading Summary:</p>
                        <p>The AI has graded ${exam.gradedCount} of ${exam.submissionsCount} submissions. Please review scores, especially submissions flagged for potential scoring discrepancies (yellow rows).</p>
                    </div>

                    <div class="bg-white rounded-lg border border-slate-200 overflow-x-auto">
                        <table class="min-w-full divide-y divide-slate-200">
                            <thead class="bg-slate-50">
                                <tr>
                                    <th class="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Student Name</th>
                                    <th class="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">ID</th>
                                    <th class="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">AI Score</th>
                                    <th class="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Status</th>
                                    <th class="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Action</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-200">
                                ${reviewList}
                            </tbody>
                        </table>
                    </div>

                    <div class="flex justify-end pt-4">
                        <button onclick="closeModal('reviewModal'); showNotification('All changes saved and grades published.', 'success');" class="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition duration-200">
                            <i class="fas fa-upload mr-2"></i>Publish Final Grades
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    document.getElementById('modalsContainer').innerHTML += modal;
}

function showReviewDetails(studentId, examId) {
    showNotification(`Opening detailed review for Student ID ${studentId} on Exam ID ${examId}`, 'info');
    // In a full implementation, this would open a side panel showing the original answer sheet and AI scores/feedback per question.
}


// Tab Switching
function switchTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('text-blue-600', 'border-b-2', 'border-blue-600');
        btn.classList.add('text-slate-600');
    });
    
    const activeBtn = document.querySelector(`[data-tab="${tabName}"]`);
    activeBtn.classList.add('text-blue-600', 'border-b-2', 'border-blue-600');
    activeBtn.classList.remove('text-slate-600');

    // Update content
    const content = document.getElementById('tabContent');
    if (tabName === 'exams') {
        content.innerHTML = renderExamsTab();
    } else if (tabName === 'students') {
        content.innerHTML = renderStudentsTab();
    } else if (tabName === 'analytics') {
        content.innerHTML = renderAnalyticsTab();
        setTimeout(() => initCharts(), 100);
    }
}

function toggleQuestionDetails(examId) {
    const element = document.getElementById(`questions-${examId}`);
    const icon = event.target.querySelector('i') || event.target.parentElement.querySelector('i');
    
    if (element.classList.contains('hidden')) {
        element.classList.remove('hidden');
        icon.classList.remove('fa-chevron-down');
        icon.classList.add('fa-chevron-up');
    } else {
        element.classList.add('hidden');
        icon.classList.remove('fa-chevron-up');
        icon.classList.add('fa-chevron-down');
    }
}

// Chart Initialization
function initCharts() {
    // Score Distribution Chart
    const scoreCtx = document.getElementById('scoreChart');
    if (scoreCtx) {
        new Chart(scoreCtx, {
            type: 'bar',
            data: {
                labels: ['0-20', '21-40', '41-60', '61-80', '81-100'],
                datasets: [{
                    label: 'Number of Students',
                    data: [2, 5, 12, 18, 8],
                    backgroundColor: 'rgba(59, 130, 246, 0.8)',
                    borderRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { beginAtZero: true }
                }
            }
        });
    }

    // Trend Chart
    const trendCtx = document.getElementById('trendChart');
    if (trendCtx) {
        new Chart(trendCtx, {
            type: 'line',
            data: {
                labels: ['Exam 1', 'Exam 2', 'Exam 3', 'Exam 4', 'Exam 5'],
                datasets: [{
                    label: 'Average Score',
                    data: [72, 75, 78, 76, 80],
                    borderColor: 'rgb(59, 130, 246)',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { beginAtZero: true, max: 100 }
                }
            }
        });
    }

    // Subject Chart
    const subjectCtx = document.getElementById('subjectChart');
    if (subjectCtx) {
        new Chart(subjectCtx, {
            type: 'bar',
            data: {
                labels: ['Computer Science', 'Mathematics', 'Physics', 'Chemistry', 'English'],
                datasets: [{
                    label: 'Average Score',
                    data: [78.5, 72.3, 75.8, 80.2, 85.6],
                    backgroundColor: [
                        'rgba(59, 130, 246, 0.8)',
                        'rgba(16, 185, 129, 0.8)',
                        'rgba(251, 146, 60, 0.8)',
                        'rgba(168, 85, 247, 0.8)',
                        'rgba(236, 72, 153, 0.8)'
                    ],
                    borderRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                indexAxis: 'y',
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    x: { beginAtZero: true, max: 100 }
                }
            }
        });
    }
}

function initStudentChart() {
    const ctx = document.getElementById('studentPerformanceChart');
    if (ctx) {
        new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Quiz 1', 'Midterm', 'Quiz 2', 'Assignment', 'Final'],
                datasets: [{
                    label: 'Your Score',
                    data: [82, 87, 85, 90, 88],
                    borderColor: 'rgb(59, 130, 246)',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    tension: 0.4,
                    fill: true
                }, {
                    label: 'Class Average',
                    data: [75, 78, 76, 80, 77],
                    borderColor: 'rgb(156, 163, 175)',
                    backgroundColor: 'rgba(156, 163, 175, 0.1)',
                    tension: 0.4,
                    fill: true,
                    borderDash: [5, 5]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: { beginAtZero: true, max: 100 }
                }
            }
        });
    }
}

// Register Routes
router.register('login', renderLogin);
router.register('teacher-dashboard', renderTeacherDashboard);
router.register('student-dashboard', renderStudentDashboard);
router.register('admin-dashboard', renderAdminDashboard);

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    // 1. Load data from local storage first
    loadDataFromLocalStorage();

    // 2. Check for existing session
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        AppState.currentUser = JSON.parse(savedUser);
        if (AppState.currentUser.role === 'teacher') {
            router.navigate('teacher-dashboard');
        } else if (AppState.currentUser.role === 'student') {
            router.navigate('student-dashboard');
        } else {
            router.navigate('admin-dashboard');
        }
    } else {
        router.navigate('login');
    }
});

// Make functions globally accessible
window.handleLogout = handleLogout;
window.showUploadModal = showUploadModal;
window.showCreateExamModalWrapper = showCreateExamModalWrapper;
window.viewExamDetails = viewExamDetails; 
window.reviewGrading = reviewGrading;
window.showReviewDetails = showReviewDetails; 
window.showUserListModal = showUserListModal; 
window.switchTab = switchTab;
window.closeModal = closeModal;
window.startUploadAndGrading = startUploadAndGrading;
window.toggleQuestionDetails = toggleQuestionDetails;
window.handleCreateExam = handleCreateExam;
window.addQuestionField = addQuestionField;
window.removeQuestionField = removeQuestionField;
window.showCreateStudentModal = showCreateStudentModal;
window.showAddUserModal = showAddUserModal;
window.handleNewUser = handleNewUser;
window.deleteUser = deleteUser;
window.showUserListModal = showUserListModal;
window.showAIConfigModal = showAIConfigModal;
window.showRubricsSettingsModal = showRubricsSettingsModal;
window.showSecuritySettingsModal = showSecuritySettingsModal;