// Fungsi untuk halaman register
document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ Register script loaded');
    
    const registerForm = document.getElementById('registerForm');
    const registerBtn = document.getElementById('registerBtn');
    
    if (!registerForm) {
        console.error('❌ Register form not found!');
        return;
    }
    
    if (!registerBtn) {
        console.error('❌ Register button not found!');
        return;
    }

    registerForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        console.log('🚀 Form submitted');
        
        const username = document.getElementById('username').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirm_password').value;
        
        console.log('📨 Form data:', { username, email, password: '***' });

        // Basic validation
        if (!username || !email || !password || !confirmPassword) {
            CareMomUtils.showAlert('Semua field harus diisi!', 'error');
            return;
        }
        
        if (username.length < 3) {
            CareMomUtils.showAlert('Username minimal 3 karakter!', 'error');
            return;
        }
        
        if (!CareMomUtils.validateEmail(email)) {
            CareMomUtils.showAlert('Format email tidak valid!', 'error');
            return;
        }
        
        if (password.length < 6) {
            CareMomUtils.showAlert('Password minimal 6 karakter!', 'error');
            return;
        }
        
        if (password !== confirmPassword) {
            CareMomUtils.showAlert('Password dan konfirmasi password tidak cocok!', 'error');
            return;
        }

        // Show loading
        CareMomUtils.setButtonLoading(registerBtn, true);

        try {
            console.log('📤 Sending registration request...');
            
            const response = await fetch('/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: username,
                    email: email,
                    password: password
                })
            });

            console.log('📥 Response status:', response.status);
            
            const data = await response.json();
            console.log('📥 Response data:', data);

            if (data.success) {
                CareMomUtils.showAlert('✅ Pendaftaran berhasil! Silakan login.', 'success');
                setTimeout(() => {
                    window.location.href = '/login';
                }, 2000);
            } else {
                CareMomUtils.showAlert('❌ Pendaftaran gagal: ' + (data.message || 'Unknown error'), 'error');
            }
        } catch (error) {
            console.error('💥 Registration error:', error);
            CareMomUtils.showAlert('🌐 Terjadi kesalahan jaringan: ' + error.message, 'error');
        } finally {
            // Reset button
            CareMomUtils.setButtonLoading(registerBtn, false);
        }
    });

    // Real-time validation
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirm_password');
    
    if (passwordInput && confirmPasswordInput) {
        const validatePasswords = () => {
            const password = passwordInput.value;
            const confirmPassword = confirmPasswordInput.value;
            
            if (password.length > 0 && password.length < 6) {
                passwordInput.style.borderColor = 'var(--danger)';
            } else if (password.length >= 6) {
                passwordInput.style.borderColor = 'var(--success)';
            } else {
                passwordInput.style.borderColor = '';
            }
            
            if (confirmPassword && password !== confirmPassword) {
                confirmPasswordInput.style.borderColor = 'var(--danger)';
            } else if (confirmPassword && password === confirmPassword) {
                confirmPasswordInput.style.borderColor = 'var(--success)';
            } else {
                confirmPasswordInput.style.borderColor = '';
            }
        };

        passwordInput.addEventListener('input', validatePasswords);
        confirmPasswordInput.addEventListener('input', validatePasswords);
    }

    console.log('✅ Register form initialized successfully');
});