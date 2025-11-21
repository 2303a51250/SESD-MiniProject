// Profile management
document.addEventListener('DOMContentLoaded', async function() {
    checkAuth();
    await loadUserProfile();
    setupProfileNavigation();
    setupFormHandlers();
});

async function loadUserProfile() {
    try {
        const response = await ApiClient.get('/user/profile');
        const user = StorageManager.getUser();
        
        // Update header
        document.getElementById('profileName').querySelector('h2').textContent = user.name;
        document.getElementById('profileEmail').textContent = user.email;
        
        // Populate forms
        populatePersonalForm(response.profile);
        populateHealthForm(response.profile);
        populateGoalsForm(response.goals);
        
    } catch (error) {
        console.error('Failed to load profile:', error);
        showToast('Failed to load profile', 'error');
    }
}

function populatePersonalForm(profile) {
    document.getElementById('age').value = profile.age || '';
    document.getElementById('gender').value = profile.gender || '';
    document.getElementById('phone').value = profile.phone || '';
    document.getElementById('address').value = profile.address || '';
}

function populateHealthForm(profile) {
    document.getElementById('height').value = profile.height || '';
    document.getElementById('weight').value = profile.weight || '';
    document.getElementById('bloodType').value = profile.blood_type || '';
    document.getElementById('activityLevel').value = profile.activity_level || 'moderate';
    document.getElementById('conditions').value = (profile.medical_conditions || []).join(', ');
    document.getElementById('allergies').value = (profile.allergies || []).join(', ');
}

function populateGoalsForm(goals) {
    document.getElementById('stepsGoal').value = goals.steps || 10000;
    document.getElementById('caloriesGoal').value = goals.calories || 400;
    document.getElementById('distanceGoal').value = goals.distance || 5;
    document.getElementById('waterGoal').value = goals.water_intake || 8;
}

function setupProfileNavigation() {
    document.querySelectorAll('.profile-nav .nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const section = this.dataset.section;
            
            // Hide all sections
            document.querySelectorAll('.profile-section').forEach(s => {
                s.classList.remove('active');
            });
            
            // Show selected section
            document.getElementById(section).classList.add('active');
            
            // Update active nav link
            document.querySelectorAll('.profile-nav .nav-link').forEach(l => {
                l.classList.remove('active');
            });
            this.classList.add('active');
        });
    });
}

function setupFormHandlers() {
    // Personal Form
    document.getElementById('personalForm')?.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        if (!FormValidator.validateForm('personalForm')) {
            showToast('Please fill in all required fields correctly', 'error');
            return;
        }
        
        const profileData = {
            age: parseInt(document.getElementById('age').value),
            gender: document.getElementById('gender').value,
            phone: document.getElementById('phone').value,
            address: document.getElementById('address').value
        };
        
        await updateProfile(profileData);
    });
    
    // Health Form
    document.getElementById('healthForm')?.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        if (!FormValidator.validateForm('healthForm')) {
            showToast('Please fill in all required fields correctly', 'error');
            return;
        }
        
        const profileData = {
            height: parseFloat(document.getElementById('height').value),
            weight: parseFloat(document.getElementById('weight').value),
            blood_type: document.getElementById('bloodType').value,
            activity_level: document.getElementById('activityLevel').value,
            medical_conditions: document.getElementById('conditions').value.split(',').map(c => c.trim()),
            allergies: document.getElementById('allergies').value.split(',').map(a => a.trim())
        };
        
        await updateProfile(profileData);
    });
    
    // Goals Form
    document.getElementById('goalsForm')?.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const goalsData = {
            steps: parseInt(document.getElementById('stepsGoal').value),
            calories: parseInt(document.getElementById('caloriesGoal').value),
            distance: parseFloat(document.getElementById('distanceGoal').value),
            water_intake: parseInt(document.getElementById('waterGoal').value)
        };
        
        try {
            await ApiClient.put('/user/goals', { goals: goalsData });
            showToast('Goals updated successfully!', 'success');
        } catch (error) {
            showToast('Failed to update goals', 'error');
        }
    });
    
    // Emergency Form
    document.getElementById('emergencyForm')?.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const emergencyData = {
            emergency_contact: {
                name: document.getElementById('emergencyName').value,
                phone: document.getElementById('emergencyPhone').value,
                relationship: document.getElementById('relationship').value
            }
        };
        
        try {
            await ApiClient.put('/user/profile', { profile: emergencyData });
            showToast('Emergency contact saved!', 'success');
        } catch (error) {
            showToast('Failed to save emergency contact', 'error');
        }
    });
}

async function updateProfile(profileData) {
    try {
        await ApiClient.put('/user/profile', { profile: profileData });
        showToast('Profile updated successfully!', 'success');
    } catch (error) {
        showToast('Failed to update profile', 'error');
    }
}

// Real-time validation
document.addEventListener('input', function(e) {
    if (e.target.name === 'height') {
        const height = parseFloat(e.target.value);
        const weight = parseFloat(document.getElementById('weight').value);
        
        if (height && weight) {
            const bmi = calculateBMI(weight, height);
            const category = getBMICategory(bmi);
            
            const bmiDisplay = document.querySelector('[data-bmi]');
            if (bmiDisplay) {
                bmiDisplay.textContent = `BMI: ${bmi} (${category.category})`;
            }
        }
    }
});
