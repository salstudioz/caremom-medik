// Fungsi untuk halaman login
document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ Login script loaded');
    
    const loginForm = document.getElementById('loginForm');
    const loginBtn = document.getElementById('loginBtn');
    
    if (!loginForm) {
        console.error('❌ Login form not found!');
        return;
    }
    
    if (!loginBtn) {
        console.error('❌ Login button not found!');
        return;
    }

    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        console.log('🚀 Login form submitted');
        
        const username = document.getElementById('loginUsername').value.trim();
        const password = document.getElementById('loginPassword').value;
        
        console.log('📨 Login data:', { username, password: '***' });

        // Basic validation
        if (!username || !password) {
            CareMomUtils.showAlert('Username dan password harus diisi!', 'error');
            return;
        }

        // Show loading
        CareMomUtils.setButtonLoading(loginBtn, true);

        try {
            console.log('📤 Sending login request...');
            
            const response = await fetch('/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: username,
                    password: password
                })
            });

            console.log('📥 Response status:', response.status);
            
            const data = await response.json();
            console.log('📥 Response data:', data);

            if (data.success) {
                CareMomUtils.showAlert('✅ Login berhasil! Mengalihkan...', 'success');
                
                // Simpan user data ke localStorage
                if (data.user) {
                    localStorage.setItem('user', JSON.stringify(data.user));
                    console.log('💾 User data saved to localStorage:', data.user);
                }
                
                // Redirect berdasarkan role
                setTimeout(() => {
                    if (data.user && data.user.role === 'admin') {
                        window.location.href = '/admin';
                    } else {
                        window.location.href = '/dashboard';
                    }
                }, 1500);
            } else {
                CareMomUtils.showAlert('❌ Login gagal: ' + (data.message || 'Username atau password salah'), 'error');
            }
        } catch (error) {
            console.error('💥 Login error:', error);
            CareMomUtils.showAlert('🌐 Terjadi kesalahan jaringan: ' + error.message, 'error');
        } finally {
            // Reset button
            CareMomUtils.setButtonLoading(loginBtn, false);
        }
    });

    // Enter key support
    const inputs = loginForm.querySelectorAll('input');
    inputs.forEach(input => {
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                loginForm.dispatchEvent(new Event('submit'));
            }
        });
    });

    console.log('✅ Login form initialized successfully');
});