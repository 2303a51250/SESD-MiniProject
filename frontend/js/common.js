// Global Configuration
const API_URL = 'http://localhost:5000/api';

// MOCK DATA - For Testing Without Backend
const MOCK_DATA = {
    users: [
        {
            id: '1',
            name: 'Demo User',
            email: 'user@demo.com',
            password: 'User@123',
            is_verified: true,
            profile_complete: true,
            profile: {
                age: 28,
                gender: 'male',
                phone: '9876543210',
                height: 175,
                weight: 70,
                blood_type: 'O+'
            },
            goals: {
                steps: 10000,
                calories: 400,
                distance: 5.0,
                water_intake: 8,
                sleep_hours: 8
            }
        }
    ],
    reports: [
        {
            id: 'rep1',
            user_id: '1',
            report_name: 'Blood Test Report',
            report_type: 'blood_test',
            upload_date: new Date().toISOString(),
            processing_status: 'completed',
            extracted_data: {
                parameters: [
                    { name: 'Hemoglobin', value: '14.5', unit: 'g/dL' },
                    { name: 'Glucose', value: '95', unit: 'mg/dL' },
                    { name: 'Cholesterol', value: '180', unit: 'mg/dL' }
                ]
            }
        }
    ]
};

// Theme Management
class ThemeManager {
    constructor() {
        this.theme = localStorage.getItem('theme') || 'dark';
        this.applyTheme();
    }

    applyTheme() {
        document.documentElement.setAttribute('data-theme', this.theme);
        localStorage.setItem('theme', this.theme);
    }

    toggle() {
        this.theme = this.theme === 'dark' ? 'light' : 'dark';
        this.applyTheme();
    }
}

const themeManager = new ThemeManager();

// Toast Notifications
function showToast(message, type = 'info', duration = 3000) {
    const toast = document.getElementById('toast') || createToastContainer();
    
    const toastEl = document.createElement('div');
    toastEl.className = `toast toast-${type}`;
    toastEl.innerHTML = `
        <i class="fas fa-${getIconClass(type)}"></i>
        <span>${message}</span>
    `;
    
    toast.appendChild(toastEl);
    
    setTimeout(() => {
        toastEl.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        toastEl.classList.remove('show');
        setTimeout(() => toastEl.remove(), 300);
    }, duration);
}

function createToastContainer() {
    const container = document.createElement('div');
    container.id = 'toast';
    container.className = 'toast-container';
    document.body.appendChild(container);
    return container;
}

function getIconClass(type) {
    const icons = {
        'success': 'check-circle',
        'error': 'times-circle',
        'warning': 'exclamation-circle',
        'info': 'info-circle'
    };
    return icons[type] || 'info-circle';
}

// Local Storage Manager
class StorageManager {
    static setUser(user) {
        localStorage.setItem('user', JSON.stringify(user));
    }

    static getUser() {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    }

    static setToken(token) {
        localStorage.setItem('token', token);
    }

    static getToken() {
        return localStorage.getItem('token');
    }

    static clearAuth() {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
    }

    static isAuthenticated() {
        return !!this.getToken();
    }

    // Storage for mock data
    static getAllUsers() {
        const users = localStorage.getItem('mockUsers');
        return users ? JSON.parse(users) : MOCK_DATA.users;
    }

    static saveUsers(users) {
        localStorage.setItem('mockUsers', JSON.stringify(users));
    }

    static getAllReports() {
        const reports = localStorage.getItem('mockReports');
        return reports ? JSON.parse(reports) : MOCK_DATA.reports;
    }

    static saveReports(reports) {
        localStorage.setItem('mockReports', JSON.stringify(reports));
    }
}

// API Client with Mock Fallback
class ApiClient {
    static async request(method, endpoint, data = null) {
        // MOCK - No actual API calls
        console.log(`[MOCK API] ${method} ${endpoint}`, data);

        // Authentication endpoints
        if (endpoint === '/auth/register' && method === 'POST') {
            return this.mockRegister(data);
        }
        if (endpoint === '/auth/login' && method === 'POST') {
            return this.mockLogin(data);
        }
        if (endpoint === '/auth/verify-email' && method === 'POST') {
            return this.mockVerifyEmail(data);
        }
        if (endpoint === '/auth/me' && method === 'GET') {
            return this.mockGetCurrentUser();
        }

        // User endpoints
        if (endpoint === '/user/profile' && method === 'GET') {
            return this.mockGetProfile();
        }
        if (endpoint === '/user/profile' && method === 'PUT') {
            return this.mockUpdateProfile(data);
        }
        if (endpoint === '/user/dashboard-stats' && method === 'GET') {
            return this.mockGetDashboardStats();
        }

        // Reports endpoints
        if (endpoint === '/reports' && method === 'GET') {
            return this.mockGetReports();
        }

        // Default success response
        return { message: 'Success' };
    }

    static mockRegister(data) {
        const users = StorageManager.getAllUsers();
        
        // Check if user exists
        if (users.find(u => u.email === data.email)) {
            throw new Error('Email already registered');
        }

        // Validate password
        if (!this.isStrongPassword(data.password)) {
            throw new Error('Password is not strong enough');
        }

        const newUser = {
            id: 'user_' + Date.now(),
            name: data.name,
            email: data.email,
            password: data.password, // In real app, this would be hashed
            is_verified: false,
            profile_complete: false,
            profile: {
                age: null,
                gender: null,
                phone: null,
                height: null,
                weight: null,
                blood_type: null
            },
            goals: {
                steps: 10000,
                calories: 400,
                distance: 5.0,
                water_intake: 8,
                sleep_hours: 8
            }
        };

        users.push(newUser);
        StorageManager.saveUsers(users);

        return {
            message: 'Registration successful! Check your email.',
            user_id: newUser.id,
            email: newUser.email
        };
    }

    static mockLogin(data) {
        const users = StorageManager.getAllUsers();
        const user = users.find(u => u.email === data.email);

        if (!user) {
            throw new Error('Invalid credentials');
        }

        // For mock, just compare passwords directly (normally would be hashed)
        if (user.password !== data.password) {
            throw new Error('Invalid credentials');
        }

        if (!user.is_verified) {
            throw new Error('Email not verified');
        }

        const token = 'mock_token_' + Date.now();
        const userData = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: 'user',
            profile_complete: user.profile_complete
        };

        return {
            message: 'Login successful',
            token: token,
            refresh_token: 'refresh_' + token,
            user: userData
        };
    }

    static mockVerifyEmail(data) {
        const users = StorageManager.getAllUsers();
        const user = users.find(u => u.email);

        if (!user) {
            throw new Error('Verification failed');
        }

        user.is_verified = true;
        StorageManager.saveUsers(users);

        const token = 'mock_token_' + Date.now();
        return {
            message: 'Email verified successfully!',
            token: token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: 'user'
            }
        };
    }

    static mockGetCurrentUser() {
        const user = StorageManager.getUser();
        if (!user) {
            throw new Error('User not found');
        }

        const allUsers = StorageManager.getAllUsers();
        const fullUser = allUsers.find(u => u.id === user.id);

        return {
            user: {
                ...user,
                profile_complete: fullUser?.profile_complete || false,
                missing_fields: []
            }
        };
    }

    static mockGetProfile() {
        const user = StorageManager.getUser();
        if (!user) throw new Error('User not found');

        const allUsers = StorageManager.getAllUsers();
        const fullUser = allUsers.find(u => u.id === user.id);

        return {
            profile: fullUser?.profile || {},
            goals: fullUser?.goals || {},
            profile_complete: fullUser?.profile_complete || false,
            missing_fields: []
        };
    }

    static mockUpdateProfile(data) {
        const user = StorageManager.getUser();
        const allUsers = StorageManager.getAllUsers();
        const userIndex = allUsers.findIndex(u => u.id === user.id);

        if (userIndex === -1) throw new Error('User not found');

        const profile = data.profile || {};
        allUsers[userIndex].profile = { ...allUsers[userIndex].profile, ...profile };
        
        // Check if profile is complete
        const required = ['age', 'gender', 'height', 'weight', 'blood_type'];
        allUsers[userIndex].profile_complete = required.every(f => allUsers[userIndex].profile[f]);

        StorageManager.saveUsers(allUsers);

        return {
            message: 'Profile updated',
            profile_complete: allUsers[userIndex].profile_complete
        };
    }

    static mockGetDashboardStats() {
        return {
            stats: {
                today: {
                    steps: Math.floor(Math.random() * 10000),
                    calories: Math.floor(Math.random() * 400),
                    heart_rate: 72 + Math.floor(Math.random() * 20),
                    distance: (Math.random() * 10).toFixed(2)
                },
                goals: {
                    steps: 10000,
                    calories: 400,
                    distance: 5.0,
                    water_intake: 8,
                    sleep_hours: 8
                },
                weekly_summary: {
                    total_steps: 50000,
                    avg_heart_rate: 75,
                    total_calories: 2000
                },
                recent_reports_count: 3,
                profile_complete: true
            }
        };
    }

    static mockGetReports() {
        const user = StorageManager.getUser();
        const reports = StorageManager.getAllReports();
        
        return {
            reports: reports.filter(r => r.user_id === user.id),
            total: reports.length
        };
    }

    static isStrongPassword(password) {
        if (password.length < 8) return false;
        if (!/[A-Z]/.test(password)) return false;
        if (!/[a-z]/.test(password)) return false;
        if (!/\d/.test(password)) return false;
        if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) return false;
        return true;
    }

    static get(endpoint) {
        return this.request('GET', endpoint);
    }

    static post(endpoint, data) {
        return this.request('POST', endpoint, data);
    }

    static put(endpoint, data) {
        return this.request('PUT', endpoint, data);
    }

    static delete(endpoint) {
        return this.request('DELETE', endpoint);
    }
}

// Authentication Check
function checkAuth() {
    if (!StorageManager.isAuthenticated()) {
        window.location.href = 'login.html';
    }
}

// Logout Function
function logout() {
    StorageManager.clearAuth();
    showToast('Logged out successfully', 'success');
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1500);
}

// Format Functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
}

function formatTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
}

function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// Calculate BMI
function calculateBMI(weight, height) {
    const heightInMeters = height / 100;
    return (weight / (heightInMeters * heightInMeters)).toFixed(1);
}

function getBMICategory(bmi) {
    bmi = parseFloat(bmi);
    if (bmi < 18.5) return { category: 'Underweight', color: 'info' };
    if (bmi < 25) return { category: 'Normal', color: 'success' };
    if (bmi < 30) return { category: 'Overweight', color: 'warning' };
    return { category: 'Obese', color: 'danger' };
}

// Debounce function
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Initialize demo data on first load
document.addEventListener('DOMContentLoaded', function() {
    if (!localStorage.getItem('mockUsers')) {
        StorageManager.saveUsers(MOCK_DATA.users);
    }
    if (!localStorage.getItem('mockReports')) {
        StorageManager.saveReports(MOCK_DATA.reports);
    }
});
