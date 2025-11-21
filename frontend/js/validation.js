// Form Validation Rules
class FormValidator {
    static rules = {
        name: (value) => {
            if (!value || value.length < 2) return 'Name must be at least 2 characters';
            if (!/^[a-zA-Z\s]+$/.test(value)) return 'Name can only contain letters and spaces';
            return null;
        },
        
        email: (value) => {
            const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!value || !pattern.test(value)) return 'Please enter a valid email';
            return null;
        },
        
        password: (value) => {
            if (!value || value.length < 8) return 'Password must be at least 8 characters';
            if (!/[A-Z]/.test(value)) return 'Password must contain an uppercase letter';
            if (!/[a-z]/.test(value)) return 'Password must contain a lowercase letter';
            if (!/\d/.test(value)) return 'Password must contain a number';
            if (!/[!@#$%^&*(),.?":{}|<>]/.test(value)) return 'Password must contain a special character';
            return null;
        },
        
        phone: (value) => {
            if (!value) return 'Phone number is required';
            if (!/^\d{10}$/.test(value.replace(/\D/g, ''))) return 'Phone number must be 10 digits';
            return null;
        },
        
        age: (value) => {
            const age = parseInt(value);
            if (isNaN(age) || age < 1 || age > 150) return 'Age must be between 1 and 150';
            return null;
        },
        
        height: (value) => {
            const height = parseFloat(value);
            if (isNaN(height) || height < 50 || height > 300) return 'Height must be between 50 and 300 cm';
            return null;
        },
        
        weight: (value) => {
            const weight = parseFloat(value);
            if (isNaN(weight) || weight < 20 || weight > 500) return 'Weight must be between 20 and 500 kg';
            return null;
        }
    };

    static validate(fieldName, value) {
        if (this.rules[fieldName]) {
            return this.rules[fieldName](value);
        }
        return null;
    }

    static validateForm(formId) {
        const form = document.getElementById(formId);
        if (!form) return false;

        const inputs = form.querySelectorAll('[data-validate]');
        let isValid = true;

        inputs.forEach(input => {
            const error = this.validate(input.name, input.value);
            const errorEl = input.parentElement.querySelector('.error-message');

            if (error) {
                isValid = false;
                if (errorEl) errorEl.textContent = error;
                input.classList.add('error');
            } else {
                if (errorEl) errorEl.textContent = '';
                input.classList.remove('error');
            }
        });

        return isValid;
    }
}

// Real-time validation on input
document.addEventListener('DOMContentLoaded', function() {
    document.addEventListener('blur', function(e) {
        if (e.target.hasAttribute('data-validate')) {
            const error = FormValidator.validate(e.target.name, e.target.value);
            const errorEl = e.target.parentElement.querySelector('.error-message');

            if (error) {
                if (errorEl) errorEl.textContent = error;
                e.target.classList.add('error');
            } else {
                if (errorEl) errorEl.textContent = '';
                e.target.classList.remove('error');
            }
        }
    }, true);
});

// Password strength indicator
function updatePasswordStrength(inputId) {
    const input = document.getElementById(inputId);
    if (!input) return;

    const password = input.value;
    let strength = 0;
    const requirements = {
        length: /^.{8,}$/.test(password),
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /\d/.test(password),
        special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    };

    Object.values(requirements).forEach(req => {
        if (req) strength++;
    });

    const strengthBar = input.parentElement.querySelector('.strength-bar');
    if (strengthBar) {
        const percentage = (strength / 5) * 100;
        strengthBar.style.width = percentage + '%';
        
        if (strength <= 2) strengthBar.style.background = '#ef4444';
        else if (strength <= 3) strengthBar.style.background = '#f59e0b';
        else if (strength <= 4) strengthBar.style.background = '#10b981';
        else strengthBar.style.background = '#059669';
    }

    // Update requirement indicators
    Object.entries(requirements).forEach(([key, met]) => {
        const reqEl = document.getElementById(`req-${key}`);
        if (reqEl) {
            if (met) {
                reqEl.classList.add('met');
                reqEl.querySelector('i').className = 'fas fa-check';
            } else {
                reqEl.classList.remove('met');
                reqEl.querySelector('i').className = 'fas fa-times';
            }
        }
    });
}

// Toggle password visibility
function togglePasswordVisibility(buttonId, inputId) {
    const button = document.getElementById(buttonId);
    const input = document.getElementById(inputId);
    
    if (button && input) {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const icon = button.querySelector('i');
            
            if (input.type === 'password') {
                input.type = 'text';
                icon.classList.replace('fa-eye', 'fa-eye-slash');
            } else {
                input.type = 'password';
                icon.classList.replace('fa-eye-slash', 'fa-eye');
            }
        });
    }
}
