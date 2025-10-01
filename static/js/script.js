// Fungsi umum yang digunakan di banyak halaman
class CareMomUtils {
    // Menampilkan alert
    static showAlert(message, type = 'info', containerId = 'alertContainer') {
        const container = document.getElementById(containerId);
        if (!container) {
            console.warn(`Alert container dengan ID '${containerId}' tidak ditemukan`);
            return;
        }

        const alertClass = {
            'success': 'alert-success',
            'error': 'alert-error',
            'warning': 'alert-warning',
            'info': 'alert-info'
        }[type] || 'alert-info';

        const alertDiv = document.createElement('div');
        alertDiv.className = `alert ${alertClass} fade-in`;
        alertDiv.innerHTML = `
            <div class="d-flex justify-between align-center">
                <span>${message}</span>
                <button class="btn btn-sm btn-outline" onclick="this.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        container.appendChild(alertDiv);

        // Auto remove setelah 5 detik
        setTimeout(() => {
            if (alertDiv.parentElement) {
                alertDiv.remove();
            }
        }, 5000);
    }

    // Format tanggal
    static formatDate(dateString) {
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('id-ID', {
                day: '2-digit',
                month: 'long',
                year: 'numeric'
            });
        } catch (error) {
            console.error('Error formatting date:', error);
            return dateString;
        }
    }

    // Validasi email
    static validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    // Loading state untuk button
    static setButtonLoading(button, isLoading) {
        if (!button) {
            console.warn('Button element tidak ditemukan');
            return;
        }

        if (isLoading) {
            button.disabled = true;
            if (!button.hasAttribute('data-original-text')) {
                button.setAttribute('data-original-text', button.innerHTML);
            }
            button.innerHTML = `<div class="loading"></div> Memproses...`;
        } else {
            button.disabled = false;
            const originalText = button.getAttribute('data-original-text');
            if (originalText) {
                button.innerHTML = originalText;
            }
        }
    }

    // Check if user is logged in
    static isLoggedIn() {
        return localStorage.getItem('user') !== null;
    }

    // Get user data from localStorage
    static getUserData() {
        try {
            const user = localStorage.getItem('user');
            return user ? JSON.parse(user) : null;
        } catch (error) {
            console.error('Error parsing user data:', error);
            return null;
        }
    }

    // Clear user session
    static clearUserSession() {
        localStorage.removeItem('user');
    }

    // Safe element selector
    static getElement(selector, parent = document) {
        return parent.querySelector(selector);
    }

    // Safe multiple elements selector
    static getElements(selector, parent = document) {
        return parent.querySelectorAll(selector);
    }
}

// Setup logout functionality
function setupLogout() {
    const logoutBtns = CareMomUtils.getElements('#logoutBtn');
    logoutBtns.forEach(btn => {
        btn.addEventListener('click', async (e) => {
            e.preventDefault();
            
            if (confirm('Apakah Anda yakin ingin logout?')) {
                try {
                    CareMomUtils.setButtonLoading(btn, true);
                    
                    const response = await fetch('/logout');
                    
                    if (response.ok) {
                        CareMomUtils.clearUserSession();
                        CareMomUtils.showAlert('Logout berhasil', 'success');
                        setTimeout(() => {
                            window.location.href = '/login';
                        }, 1000);
                    } else {
                        throw new Error('Logout failed');
                    }
                    
                } catch (error) {
                    console.error('Logout error:', error);
                    CareMomUtils.showAlert('Terjadi kesalahan saat logout', 'error');
                } finally {
                    CareMomUtils.setButtonLoading(btn, false);
                }
            }
        });
    });
}

// Hamburger Menu Toggle
document.addEventListener('DOMContentLoaded', function() {
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    
    if (hamburger && navLinks) {
        hamburger.addEventListener('click', function() {
            this.classList.toggle('active');
            navLinks.classList.toggle('active');
            
            // Prevent body scroll when menu is open
            document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : '';
        });
        
        // Close menu when clicking on links
        const navLinksItems = navLinks.querySelectorAll('a');
        navLinksItems.forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navLinks.classList.remove('active');
                document.body.style.overflow = '';
            });
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', function(event) {
            if (!navLinks.contains(event.target) && !hamburger.contains(event.target)) {
                hamburger.classList.remove('active');
                navLinks.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    }
    
    // Handle window resize
    window.addEventListener('resize', function() {
        if (window.innerWidth > 768) {
            const hamburger = document.querySelector('.hamburger');
            const navLinks = document.querySelector('.nav-links');
            
            if (hamburger && navLinks) {
                hamburger.classList.remove('active');
                navLinks.classList.remove('active');
                document.body.style.overflow = '';
            }
        }
    });
});

// Initialize common functionality
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 CAREMOM initialized');
    setupLogout();
    
    // Check authentication status
    const currentPath = window.location.pathname;
    const isLoggedIn = CareMomUtils.isLoggedIn();
    const userData = CareMomUtils.getUserData();
    
    // Redirect logic for auth pages
    if (isLoggedIn && (currentPath === '/login' || currentPath === '/register' || currentPath === '/')) {
        if (userData && userData.role === 'admin') {
            window.location.href = '/admin';
        } else {
            window.location.href = '/dashboard';
        }
    }
    
    // Redirect logic for protected pages
    const protectedPages = ['/dashboard', '/getrecommendation', '/result', '/admin'];
    if (!isLoggedIn && protectedPages.includes(currentPath)) {
        CareMomUtils.showAlert('Silakan login terlebih dahulu', 'warning');
        setTimeout(() => {
            window.location.href = '/login';
        }, 1000);
    }
});


// Enhanced Hamburger Menu with Smooth Animation
document.addEventListener('DOMContentLoaded', function() {
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    const body = document.body;

    if (hamburger && navLinks) {
        // Add click event for hamburger
        hamburger.addEventListener('click', function(e) {
            e.stopPropagation();
            toggleMenu();
        });

        // Function to toggle menu
        function toggleMenu() {
            const isActive = hamburger.classList.contains('active');
            
            if (!isActive) {
                // Open menu
                hamburger.classList.add('active');
                navLinks.classList.add('active');
                if (window.innerWidth <= 768) {
                    body.style.overflow = 'hidden';
                }
            } else {
                // Close menu
                closeMenu();
            }
        }

        // Function to close menu
        function closeMenu() {
            hamburger.classList.remove('active');
            navLinks.classList.remove('active');
            body.style.overflow = '';
        }

        // Close menu when clicking on links
        const navLinksItems = navLinks.querySelectorAll('a');
        navLinksItems.forEach(link => {
            link.addEventListener('click', () => {
                if (window.innerWidth <= 768) {
                    closeMenu();
                }
            });
        });

        // Close menu when clicking outside on mobile
        document.addEventListener('click', function(event) {
            if (window.innerWidth <= 768) {
                if (!navLinks.contains(event.target) && 
                    !hamburger.contains(event.target) && 
                    navLinks.classList.contains('active')) {
                    closeMenu();
                }
            }
        });

        // Close menu on escape key
        document.addEventListener('keydown', function(event) {
            if (event.key === 'Escape' && navLinks.classList.contains('active')) {
                closeMenu();
            }
        });

        // Handle window resize
        window.addEventListener('resize', function() {
            if (window.innerWidth > 768) {
                closeMenu();
            }
        });

        // Add animation class after load
        setTimeout(() => {
            hamburger.classList.add('x-animation');
        }, 100);
    }

    // Active link highlighting
    const currentLocation = window.location.href;
    const navItems = document.querySelectorAll('.nav-links a');
    
    navItems.forEach(item => {
        if (item.href === currentLocation) {
            item.classList.add('active');
        }
        
        // Add click animation
        item.addEventListener('click', function() {
            if (window.innerWidth <= 768) {
                this.style.transform = 'scale(0.95)';
                setTimeout(() => {
                    this.style.transform = '';
                }, 200);
            }
        });
    });
});