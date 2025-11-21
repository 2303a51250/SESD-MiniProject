// Login Handler
if (document.getElementById('loginForm')) {
    document.getElementById('loginForm').addEventListener('submit', async function(e) {
        e.preventDefault();

        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const rememberMe = document.getElementById('rememberMe')?.checked;

        const loginBtn = document.getElementById('loginBtn');
        loginBtn.disabled = true;
        loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging in...';

        try {
            const response = await ApiClient.post('/auth/login', { email, password });

            StorageManager.setToken(response.token);
            StorageManager.setUser(response.user);

            if (rememberMe) {
                localStorage.setItem('rememberEmail', email);
            }

            showToast('Login successful! Redirecting...', 'success');

            setTimeout(() => {
                if (response.user.role === 'user') {
                    window.location.href = 'user-dashboard.html';
                } else if (response.user.role === 'doctor') {
                    window.location.href = 'doctor-dashboard.html';
                } else {
                    window.location.href = 'admin-dashboard.html';
                }
            }, 1500);
        } catch (error) {
            showToast(error.message || 'Login failed', 'error');
            loginBtn.disabled = false;
            loginBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Login';
        }
    });

    // Fill in remembered email
    const rememberedEmail = localStorage.getItem('rememberEmail');
    if (rememberedEmail) {
        document.getElementById('email').value = rememberedEmail;
    }
}

// Registration Handler
if (document.getElementById('registerForm')) {
    // Password visibility toggle
    document.querySelectorAll('.toggle-password').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.dataset.target;
            const input = document.getElementById(targetId);
            const icon = this.querySelector('i');

            if (input.type === 'password') {
                input.type = 'text';
                icon.classList.replace('fa-eye', 'fa-eye-slash');
            } else {
                input.type = 'password';
                icon.classList.replace('fa-eye-slash', 'fa-eye');
            }
        });
    });

    // Password strength on input
    document.getElementById('password')?.addEventListener('input', function() {
        updatePasswordStrength('password');
    });

    // Registration form submission
    document.getElementById('registerForm').addEventListener('submit', async function(e) {
        e.preventDefault();

        if (!FormValidator.validateForm('registerForm')) {
            showToast('Please fill in all required fields correctly', 'error');
            return;
        }

        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        if (password !== confirmPassword) {
            showToast('Passwords do not match', 'error');
            return;
        }

        const registerBtn = document.getElementById('registerBtn');
        registerBtn.disabled = true;
        registerBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating Account...';

        try {
            const response = await ApiClient.post('/auth/register', {
                name,
                email,
                password,
                confirm_password: confirmPassword
            });

            showToast('Account created! Check your email to verify.', 'success');

            setTimeout(() => {
                window.location.href = `verify-email.html?email=${encodeURIComponent(email)}`;
            }, 2000);
        } catch (error) {
            showToast(error.message || 'Registration failed', 'error');
            registerBtn.disabled = false;
            registerBtn.innerHTML = '<i class="fas fa-user-plus"></i> Create Account';
        }
    });
}

// Email Verification Handler
if (document.getElementById('verifyForm')) {
    document.getElementById('verifyForm').addEventListener('submit', async function(e) {
        e.preventDefault();

        const token = document.getElementById('verificationCode').value.trim();

        if (!token) {
            showToast('Please enter verification code', 'error');
            return;
        }

        const verifyBtn = document.getElementById('verifyBtn');
        verifyBtn.disabled = true;
        verifyBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Verifying...';

        try {
            const response = await ApiClient.post('/auth/verify-email', { token });

            StorageManager.setToken(response.token);
            StorageManager.setUser(response.user);

            showToast('Email verified! Redirecting...', 'success');

            setTimeout(() => {
                window.location.href = 'user-dashboard.html';
            }, 1500);
        } catch (error) {
            showToast(error.message || 'Verification failed', 'error');
            verifyBtn.disabled = false;
            verifyBtn.innerHTML = '<i class="fas fa-check"></i> Verify';
        }
    });
}
