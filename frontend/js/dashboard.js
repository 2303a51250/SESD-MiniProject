// Dashboard initialization
document.addEventListener('DOMContentLoaded', async function() {
    checkAuth();
    
    const user = StorageManager.getUser();
    
    // Update username
    const userNameEl = document.querySelector('[data-user-name]');
    if (userNameEl) userNameEl.textContent = user.name;
    
    // Load dashboard stats
    await loadDashboardStats();
    
    // Update health data every 30 seconds
    setInterval(updateHealthData, 30000);
});

async function loadDashboardStats() {
    try {
        const stats = await ApiClient.get('/user/dashboard-stats');
        
        // Update health cards
        updateHealthCard('heart-rate', stats.stats.today.heart_rate, 'bpm');
        updateHealthCard('steps', stats.stats.today.steps, 'steps');
        updateHealthCard('calories', stats.stats.today.calories, 'kcal');
        updateHealthCard('distance', stats.stats.today.distance, 'km');
        
        // Update progress rings
        updateProgressRings(stats.stats.goals, stats.stats.today);
        
        // Show profile incomplete warning
        if (!stats.stats.profile_complete) {
            showProfileWarning();
        }
        
    } catch (error) {
        console.error('Failed to load dashboard:', error);
        showToast('Failed to load dashboard', 'error');
    }
}

function updateHealthCard(id, value, unit) {
    const card = document.querySelector(`[data-health="${id}"]`);
    if (card) {
        card.querySelector('.value').textContent = formatNumber(value);
        card.querySelector('.unit').textContent = unit;
    }
}

function updateProgressRings(goals, today) {
    // Calculate progress percentages
    const stepsProgress = Math.min((today.steps / goals.steps) * 100, 100);
    const caloriesProgress = Math.min((today.calories / goals.calories) * 100, 100);
    
    // Update progress indicators
    updateProgressRing('steps-progress', stepsProgress);
    updateProgressRing('calories-progress', caloriesProgress);
}

function updateProgressRing(id, percentage) {
    const ring = document.querySelector(`[data-progress="${id}"]`);
    if (ring) {
        const circle = ring.querySelector('circle');
        const circumference = 2 * Math.PI * 45;
        const offset = circumference - (percentage / 100) * circumference;
        circle.style.strokeDashoffset = offset;
        
        const label = ring.querySelector('.progress-label');
        if (label) label.textContent = Math.round(percentage) + '%';
    }
}

function showProfileWarning() {
    const warning = document.createElement('div');
    warning.className = 'profile-warning';
    warning.innerHTML = `
        <i class="fas fa-info-circle"></i>
        <span>Complete your profile to get personalized recommendations</span>
        <a href="user-profile.html" class="btn-link">Complete Profile</a>
    `;
    
    const container = document.querySelector('.dashboard-container');
    if (container) container.insertBefore(warning, container.firstChild);
}

async function updateHealthData() {
    try {
        // Generate simulated health data update
        const newData = {
            heart_rate: 72 + Math.floor(Math.random() * 10),
            steps: Math.floor(Math.random() * 1000),
            calories: Math.floor(Math.random() * 50),
            distance: (Math.random() * 0.5).toFixed(2)
        };
        
        await ApiClient.post('/user/health/sync', newData);
        await loadDashboardStats();
        
    } catch (error) {
        console.error('Failed to update health data:', error);
    }
}

// Navigation
document.querySelectorAll('[data-nav]').forEach(link => {
    link.addEventListener('click', function(e) {
        const page = this.dataset.nav;
        if (page) {
            window.location.href = `${page}.html`;
        }
    });
});

// Logout
document.getElementById('logoutBtn')?.addEventListener('click', logout);
