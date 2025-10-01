// utils.js - Utilitas lengkap untuk CAREMOM
const CareMomUtils = {
    // Alert system dengan styling yang lebih baik
    showAlert: function(message, type = 'info', duration = 5000) {
        // Hapus alert sebelumnya jika ada
        const existingAlerts = document.querySelectorAll('.custom-alert');
        existingAlerts.forEach(alert => alert.remove());

        const alertDiv = document.createElement('div');
        alertDiv.className = `custom-alert alert-${type}`;
        alertDiv.innerHTML = `
            <div class="alert-content">
                <div class="alert-icon">
                    ${this.getAlertIcon(type)}
                </div>
                <span class="alert-message">${message}</span>
                <button class="alert-close" onclick="this.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        
        // Styling untuk alert
        alertDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 10000;
            min-width: 300px;
            max-width: 500px;
            background: white;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            border-left: 4px solid ${this.getAlertColor(type)};
            animation: slideInRight 0.3s ease-out;
        `;

        const alertContent = alertDiv.querySelector('.alert-content');
        alertContent.style.cssText = `
            display: flex;
            align-items: center;
            padding: 1rem;
            gap: 0.75rem;
        `;

        const alertIcon = alertDiv.querySelector('.alert-icon');
        alertIcon.style.cssText = `
            width: 24px;
            height: 24px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            background: ${this.getAlertColor(type)};
            font-size: 0.875rem;
        `;

        const alertMessage = alertDiv.querySelector('.alert-message');
        alertMessage.style.cssText = `
            flex: 1;
            color: #2d3748;
            font-size: 0.875rem;
            line-height: 1.4;
        `;

        const alertClose = alertDiv.querySelector('.alert-close');
        alertClose.style.cssText = `
            background: none;
            border: none;
            color: #718096;
            cursor: pointer;
            padding: 0.25rem;
            border-radius: 4px;
            transition: background-color 0.2s;
        `;

        alertClose.addEventListener('mouseenter', function() {
            this.style.backgroundColor = '#f7fafc';
        });

        alertClose.addEventListener('mouseleave', function() {
            this.style.backgroundColor = 'transparent';
        });

        document.body.appendChild(alertDiv);

        // Auto remove setelah durasi
        setTimeout(() => {
            if (alertDiv.parentElement) {
                alertDiv.style.animation = 'slideOutRight 0.3s ease-in';
                setTimeout(() => alertDiv.remove(), 300);
            }
        }, duration);

        // Tambahkan CSS animations jika belum ada
        this.addAlertAnimations();
    },

    getAlertIcon: function(type) {
        const icons = {
            'success': '<i class="fas fa-check"></i>',
            'error': '<i class="fas fa-exclamation"></i>',
            'warning': '<i class="fas fa-exclamation-triangle"></i>',
            'info': '<i class="fas fa-info"></i>'
        };
        return icons[type] || icons.info;
    },

    getAlertColor: function(type) {
        const colors = {
            'success': '#48bb78',
            'error': '#f56565',
            'warning': '#ed8936',
            'info': '#4299e1'
        };
        return colors[type] || colors.info;
    },

    addAlertAnimations: function() {
        if (!document.getElementById('alert-animations')) {
            const style = document.createElement('style');
            style.id = 'alert-animations';
            style.textContent = `
                @keyframes slideInRight {
                    from {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                    to {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }
                @keyframes slideOutRight {
                    from {
                        transform: translateX(0);
                        opacity: 1;
                    }
                    to {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }
    },

    // Loading state management
    setButtonLoading: function(button, isLoading, loadingText = 'Loading...') {
        if (isLoading) {
            button.setAttribute('data-original-text', button.innerHTML);
            button.disabled = true;
            button.innerHTML = `
                <i class="fas fa-spinner fa-spin"></i>
                ${loadingText}
            `;
            button.style.opacity = '0.7';
            button.style.cursor = 'not-allowed';
        } else {
            button.disabled = false;
            button.innerHTML = button.getAttribute('data-original-text') || button.innerHTML;
            button.style.opacity = '1';
            button.style.cursor = 'pointer';
        }
    },

    setElementLoading: function(element, isLoading, loadingContent = '<div class="loading-spinner"><i class="fas fa-spinner fa-spin"></i> Loading...</div>') {
        if (isLoading) {
            element.setAttribute('data-original-content', element.innerHTML);
            element.innerHTML = loadingContent;
            element.style.opacity = '0.7';
        } else {
            element.innerHTML = element.getAttribute('data-original-content') || '';
            element.style.opacity = '1';
        }
    },

    // Date and time utilities
    formatDate: function(dateString, options = {}) {
        if (!dateString) return '-';
        
        const defaultOptions = { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric'
        };
        
        const mergedOptions = { ...defaultOptions, ...options };
        return new Date(dateString).toLocaleDateString('id-ID', mergedOptions);
    },

    formatDateTime: function(dateString) {
        if (!dateString) return '-';
        
        const options = { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        return new Date(dateString).toLocaleDateString('id-ID', options);
    },

    formatRelativeTime: function(dateString) {
        if (!dateString) return '-';
        
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Baru saja';
        if (diffMins < 60) return `${diffMins} menit lalu`;
        if (diffHours < 24) return `${diffHours} jam lalu`;
        if (diffDays < 7) return `${diffDays} hari lalu`;
        
        return this.formatDate(dateString);
    },

    // Validation utilities
    validateJSON: function(jsonString) {
        try {
            JSON.parse(jsonString);
            return true;
        } catch (e) {
            return false;
        }
    },

    validateEmail: function(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },

    validatePassword: function(password) {
        return password && password.length >= 6;
    },

    validatePhone: function(phone) {
        const phoneRegex = /^[\+]?[0-9]{10,13}$/;
        return phoneRegex.test(phone.replace(/[-\s]/g, ''));
    },

    // Form utilities
    serializeForm: function(formElement) {
        const formData = new FormData(formElement);
        const data = {};
        
        for (let [key, value] of formData.entries()) {
            if (data[key]) {
                if (!Array.isArray(data[key])) {
                    data[key] = [data[key]];
                }
                data[key].push(value);
            } else {
                data[key] = value;
            }
        }
        
        return data;
    },

    clearForm: function(formElement) {
        formElement.reset();
        // Clear any custom validation
        const inputs = formElement.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.classList.remove('is-invalid', 'is-valid');
        });
    },

    // API utilities
    apiRequest: async function(url, options = {}) {
        const defaultOptions = {
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'same-origin'
        };

        const mergedOptions = { ...defaultOptions, ...options };
        
        try {
            const response = await fetch(url, mergedOptions);
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || `HTTP error! status: ${response.status}`);
            }
            
            return data;
        } catch (error) {
            console.error('API request failed:', error);
            throw error;
        }
    },

    // Local storage utilities
    setStorage: function(key, value) {
        try {
            const serializedValue = JSON.stringify(value);
            localStorage.setItem(key, serializedValue);
            return true;
        } catch (error) {
            console.error('Error saving to localStorage:', error);
            return false;
        }
    },

    getStorage: function(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (error) {
            console.error('Error reading from localStorage:', error);
            return defaultValue;
        }
    },

    removeStorage: function(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('Error removing from localStorage:', error);
            return false;
        }
    },

    // DOM utilities
    debounce: function(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    throttle: function(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    // Number formatting
    formatNumber: function(number, decimals = 0) {
        return new Intl.NumberFormat('id-ID', {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals
        }).format(number);
    },

    formatCurrency: function(amount, currency = 'IDR') {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: currency,
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    },

    // String utilities
    capitalize: function(str) {
        return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
    },

    truncate: function(str, length = 50, suffix = '...') {
        if (str.length <= length) return str;
        return str.substring(0, length - suffix.length) + suffix;
    },

    escapeHtml: function(unsafe) {
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    },

    // Array utilities
    unique: function(array) {
        return [...new Set(array)];
    },

    groupBy: function(array, key) {
        return array.reduce((groups, item) => {
            const group = item[key];
            groups[group] = groups[group] || [];
            groups[group].push(item);
            return groups;
        }, {});
    },

    // Object utilities
    deepClone: function(obj) {
        return JSON.parse(JSON.stringify(obj));
    },

    merge: function(target, source) {
        return { ...target, ...source };
    },

    // Session and authentication utilities
    getSession: function() {
        return this.getStorage('caremom_session');
    },

    setSession: function(sessionData) {
        return this.setStorage('caremom_session', sessionData);
    },

    clearSession: function() {
        this.removeStorage('caremom_session');
        // Redirect to login if we're not already there
        if (!window.location.pathname.includes('/login')) {
            window.location.href = '/login';
        }
    },

    // Health calculation utilities
    calculateIMT: function(weight, height) {
        // weight in kg, height in cm
        const heightInMeters = height / 100;
        return weight / (heightInMeters * heightInMeters);
    },

    classifyIMT: function(imt) {
        if (imt < 18.5) return { category: 'Underweight', color: 'warning' };
        if (imt >= 18.5 && imt <= 24.9) return { category: 'Normal', color: 'success' };
        if (imt >= 25 && imt <= 29.9) return { category: 'Overweight', color: 'warning' };
        return { category: 'Obesity', color: 'danger' };
    },

    // Export utilities
    exportToCSV: function(data, filename) {
        if (!data || data.length === 0) {
            this.showAlert('Tidak ada data untuk diexport', 'warning');
            return;
        }

        try {
            const headers = Object.keys(data[0]);
            const csvContent = [
                headers.join(','),
                ...data.map(row => 
                    headers.map(header => {
                        const value = row[header] || '';
                        // Handle values that might contain commas or quotes
                        return `"${String(value).replace(/"/g, '""')}"`;
                    }).join(',')
                )
            ].join('\n');

            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            
            link.setAttribute('href', url);
            link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
            link.style.visibility = 'hidden';
            
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            this.showAlert(`Data berhasil diexport sebagai ${filename}.csv`, 'success');
        } catch (error) {
            console.error('Export error:', error);
            this.showAlert('Gagal mengexport data', 'error');
        }
    }
};

// Export functionality untuk semua tabel
function setupTableExports() {
    const exportButtons = document.querySelectorAll('[id$="Export"]');
    exportButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const tableType = this.id.replace('Export', '');
            exportTableData(tableType);
        });
    });
}

// Initialize utilities ketika DOM siap
document.addEventListener('DOMContentLoaded', function() {
    // Setup table exports
    setupTableExports();
    
    // Add global error handler
    window.addEventListener('error', function(e) {
        console.error('Global error:', e.error);
        CareMomUtils.showAlert('Terjadi kesalahan sistem', 'error');
    });
    
    // Add unhandled rejection handler
    window.addEventListener('unhandledrejection', function(e) {
        console.error('Unhandled promise rejection:', e.reason);
        CareMomUtils.showAlert('Terjadi kesalahan sistem', 'error');
    });
});

// Make it available globally
window.CareMomUtils = CareMomUtils;
window.setupTableExports = setupTableExports;