// Fungsi untuk halaman admin - Improved Version
let currentTab = 'dashboard';
let currentPage = {
    users: 1,
    recommendations: 1,
    rules: 1,
    logs: 1
};

document.addEventListener('DOMContentLoaded', function() {
    initializeAdminTabs();
    loadDashboardStats();
    initializeDataTables();
    setupEventListeners();
});

function initializeAdminTabs() {
    const tabLinks = document.querySelectorAll('.sidebar-menu a');
    tabLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const tabName = this.getAttribute('data-tab');
            if (tabName) {
                showTab(tabName);
            }
        });
    });
    
    const hash = window.location.hash.substring(1);
    if (hash) {
        showTab(hash);
    } else {
        showTab('dashboard');
    }
}

function showTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.add('hidden');
    });
    
    const targetTab = document.getElementById(`${tabName}-tab`);
    if (targetTab) {
        targetTab.classList.remove('hidden');
    }
    
    document.querySelectorAll('.sidebar-menu a').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-tab') === tabName) {
            link.classList.add('active');
        }
    });
    
    loadTabData(tabName);
    currentTab = tabName;
    window.location.hash = tabName;
}

function loadTabData(tabName) {
    switch (tabName) {
        case 'dashboard':
            loadDashboardStats();
            break;
        case 'users':
            loadUsersData();
            break;
        case 'rules':
            loadRulesData();
            break;
        case 'recommendations':
            loadRecommendationsData();
            break;
        case 'nutrition':
            loadNutritionData();
            break;
        case 'supplements':
            loadSupplementsData();
            break;
        case 'system':
            loadSystemLogs();
            break;
    }
}

async function loadDashboardStats() {
    try {
        const response = await fetch('/api/admin/stats');
        const data = await response.json();
        
        if (data.success) {
            displayDashboardStats(data.stats);
        }
    } catch (error) {
        console.error('Error loading dashboard stats:', error);
        CareMomUtils.showAlert('Gagal memuat statistik dashboard', 'error');
    }
}

function displayDashboardStats(stats) {
    // Update stat cards
    updateStatCard('totalUsers', stats.total_users);
    updateStatCard('totalRecommendations', stats.total_recommendations);
    updateStatCard('activeRules', stats.active_rules);
    updateStatCard('todayUsers', stats.today_users);
    updateStatCard('todayRecommendations', stats.today_recommendations);
    
    // Display trimester distribution
    displayTrimesterDistribution(stats.trimester_distribution);
}

function updateStatCard(elementId, value) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = value;
    }
}

function displayTrimesterDistribution(distribution) {
    const container = document.getElementById('trimesterDistribution');
    if (!container) return;
    
    if (distribution && distribution.length > 0) {
        const html = distribution.map(item => `
            <div class="distribution-item">
                <span class="distribution-label">Trimester ${item.trimester}</span>
                <span class="distribution-value">${item.count} ibu</span>
            </div>
        `).join('');
        container.innerHTML = html;
    } else {
        container.innerHTML = '<p class="text-muted">Belum ada data distribusi trimester</p>';
    }
}

async function loadUsersData(page = 1) {
    try {
        showLoading('usersTableBody');
        
        const response = await fetch(`/api/admin/users?page=${page}`);
        const data = await response.json();
        
        if (data.success) {
            displayUsersTable(data.users);
            setupPagination('usersPagination', data.pagination, loadUsersData);
            currentPage.users = page;
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        console.error('Error loading users data:', error);
        document.getElementById('usersTableBody').innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-muted">
                    Gagal memuat data pengguna
                </td>
            </tr>
        `;
    }
}

function displayUsersTable(users) {
    const tbody = document.getElementById('usersTableBody');
    if (!tbody) return;
    
    if (users.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-muted">
                    Belum ada pengguna terdaftar
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = users.map(user => `
        <tr>
            <td>${user.id}</td>
            <td>
                <div class="user-info">
                    <strong>${escapeHtml(user.username)}</strong>
                    <small class="text-muted">${escapeHtml(user.email)}</small>
                </div>
            </td>
            <td>
                <span class="badge ${user.role === 'admin' ? 'badge-primary' : 'badge-secondary'}">
                    ${user.role}
                </span>
            </td>
            <td>${new Date(user.created_at).toLocaleDateString('id-ID')}</td>
            <td>
                ${user.last_login ? new Date(user.last_login).toLocaleDateString('id-ID') : 'Belum login'}
            </td>
            <td class="table-actions">
                <button class="btn btn-sm btn-info" onclick="viewUserDetails(${user.id})" title="Lihat Detail">
                    <i class="fas fa-eye"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

async function loadRecommendationsData(page = 1) {
    try {
        showLoading('recommendationsTableBody');
        
        const response = await fetch(`/api/admin/recommendations?page=${page}`);
        const data = await response.json();
        
        if (data.success) {
            displayRecommendationsTable(data.recommendations);
            setupPagination('recommendationsPagination', data.pagination, loadRecommendationsData);
            currentPage.recommendations = page;
        }
    } catch (error) {
        console.error('Error loading recommendations data:', error);
        document.getElementById('recommendationsTableBody').innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-muted">
                    Gagal memuat data rekomendasi
                </td>
            </tr>
        `;
    }
}

function displayRecommendationsTable(recommendations) {
    const tbody = document.getElementById('recommendationsTableBody');
    if (!tbody) return;
    
    if (recommendations.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-muted">
                    Belum ada rekomendasi dibuat
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = recommendations.map(rec => `
        <tr>
            <td>${rec.id}</td>
            <td>
                <div>
                    <strong>${escapeHtml(rec.nama_lengkap)}</strong>
                    <div class="text-sm text-muted">${escapeHtml(rec.username)}</div>
                </div>
            </td>
            <td>
                <span class="badge badge-info">Trimester ${rec.trimester}</span>
                <div class="text-sm">${rec.usia_kehamilan} minggu</div>
            </td>
            <td>${new Date(rec.created_at).toLocaleDateString('id-ID')}</td>
            <td>
                <div class="recommendation-preview">
                    ${rec.rekomendasi_suplemen ? JSON.parse(rec.rekomendasi_suplemen).slice(0, 2).join(', ') : 'Tidak ada suplemen'}
                    ${rec.rekomendasi_suplemen && JSON.parse(rec.rekomendasi_suplemen).length > 2 ? '...' : ''}
                </div>
            </td>
            <td class="table-actions">
                <button class="btn btn-sm btn-info" onclick="viewRecommendationDetails(${rec.id})" title="Lihat Detail">
                    <i class="fas fa-eye"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

async function loadNutritionData() {
    try {
        const response = await fetch('/api/admin/nutrition-standards');
        const data = await response.json();
        
        if (data.success) {
            displayNutritionStandards(data.standards);
        }
    } catch (error) {
        console.error('Error loading nutrition data:', error);
        CareMomUtils.showAlert('Gagal memuat data standar gizi', 'error');
    }
}

function displayNutritionStandards(standards) {
    const container = document.getElementById('nutritionStandardsContainer');
    if (!container) return;
    
    container.innerHTML = standards.map(standard => `
        <div class="nutrition-standard-card">
            <div class="standard-header">
                <h4>Trimester ${standard.trimester}</h4>
            </div>
            <div class="nutrition-grid-small">
                <div class="nutrition-item">
                    <div class="nutrition-value">${standard.kalori}</div>
                    <div class="nutrition-label">Kalori (kkal)</div>
                </div>
                <div class="nutrition-item">
                    <div class="nutrition-value">${standard.protein}</div>
                    <div class="nutrition-label">Protein (g)</div>
                </div>
                <div class="nutrition-item">
                    <div class="nutrition-value">${standard.karbohidrat}</div>
                    <div class="nutrition-label">Karbohidrat (g)</div>
                </div>
                <div class="nutrition-item">
                    <div class="nutrition-value">${standard.lemak}</div>
                    <div class="nutrition-label">Lemak (g)</div>
                </div>
                <div class="nutrition-item">
                    <div class="nutrition-value">${standard.zat_besi}</div>
                    <div class="nutrition-label">Zat Besi (mg)</div>
                </div>
                <div class="nutrition-item">
                    <div class="nutrition-value">${standard.kalsium}</div>
                    <div class="nutrition-label">Kalsium (mg)</div>
                </div>
                <div class="nutrition-item">
                    <div class="nutrition-value">${standard.asam_folat}</div>
                    <div class="nutrition-label">Asam Folat (mcg)</div>
                </div>
                <div class="nutrition-item">
                    <div class="nutrition-value">${standard.vitamin_d}</div>
                    <div class="nutrition-label">Vitamin D (IU)</div>
                </div>
            </div>
        </div>
    `).join('');
}

async function loadSupplementsData() {
    try {
        const response = await fetch('/api/admin/supplements');
        const data = await response.json();
        
        if (data.success) {
            displaySupplementsTable(data.supplements);
        }
    } catch (error) {
        console.error('Error loading supplements data:', error);
        CareMomUtils.showAlert('Gagal memuat data suplemen', 'error');
    }
}

function displaySupplementsTable(supplements) {
    const tbody = document.getElementById('supplementsTableBody');
    if (!tbody) return;
    
    if (supplements.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-muted">
                    Belum ada data suplemen
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = supplements.map(sup => `
        <tr>
            <td>${sup.id}</td>
            <td><strong>${escapeHtml(sup.nama_suplemen)}</strong></td>
            <td>
                <span class="badge ${getSupplementTypeBadge(sup.jenis)}">
                    ${sup.jenis}
                </span>
            </td>
            <td>${escapeHtml(sup.dosis_rekomendasi)}</td>
            <td class="truncate-text">${escapeHtml(sup.manfaat)}</td>
            <td>
                <span class="badge ${sup.status === 'active' ? 'badge-success' : 'badge-secondary'}">
                    ${sup.status === 'active' ? 'Aktif' : 'Nonaktif'}
                </span>
            </td>
        </tr>
    `).join('');
}

async function loadRulesData(page = 1) {
    try {
        showLoading('rulesTableBody');
        
        const response = await fetch(`/api/admin/rules?page=${page}`);
        const data = await response.json();
        
        if (data.success) {
            displayRulesTable(data.rules);
            displayRulesStatistics(data.statistics);
            setupPagination('rulesPagination', data.pagination, loadRulesData);
            currentPage.rules = page;
        }
    } catch (error) {
        console.error('Error loading rules data:', error);
        document.getElementById('rulesTableBody').innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-muted">
                    Gagal memuat data rules
                </td>
            </tr>
        `;
    }
}

function displayRulesTable(rules) {
    const tbody = document.getElementById('rulesTableBody');
    if (!tbody) return;
    
    if (rules.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-muted">
                    Belum ada rules yang dibuat
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = rules.map(rule => `
        <tr>
            <td>
                <strong>${escapeHtml(rule.kode_aturan)}</strong>
            </td>
            <td>
                <div class="rule-info">
                    <strong>${escapeHtml(rule.nama_aturan)}</strong>
                    <div class="text-sm text-muted truncate-text">
                        ${escapeHtml(rule.kondisi.length > 50 ? rule.kondisi.substring(0, 50) + '...' : rule.kondisi)}
                    </div>
                </div>
            </td>
            <td>
                <span class="badge ${getPriorityBadge(rule.prioritas)}">
                    ${getPriorityText(rule.prioritas)}
                </span>
            </td>
            <td>
                <span class="badge ${rule.status === 'active' ? 'badge-success' : 'badge-secondary'}">
                    ${rule.status === 'active' ? 'Aktif' : 'Nonaktif'}
                </span>
            </td>
            <td>${new Date(rule.created_at).toLocaleDateString('id-ID')}</td>
            <td class="table-actions">
                <button class="btn btn-sm ${rule.status === 'active' ? 'btn-warning' : 'btn-success'}" 
                        onclick="toggleRule(${rule.id}, '${rule.status}')"
                        title="${rule.status === 'active' ? 'Nonaktifkan' : 'Aktifkan'}">
                    <i class="fas ${rule.status === 'active' ? 'fa-pause' : 'fa-play'}"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteRule(${rule.id})" title="Hapus">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function displayRulesStatistics(stats) {
    if (!stats) return;
    
    updateStatCard('totalRules', stats.total_rules || 0);
    updateStatCard('activeRulesCount', stats.active_rules || 0);
    updateStatCard('inactiveRulesCount', stats.inactive_rules || 0);
}

async function loadSystemLogs(page = 1) {
    try {
        showLoading('logsTableBody');
        
        const response = await fetch(`/api/admin/logs?page=${page}`);
        const data = await response.json();
        
        if (data.success) {
            displayLogsTable(data.logs);
            setupPagination('logsPagination', data.pagination, loadSystemLogs);
        }
    } catch (error) {
        console.error('Error loading system logs:', error);
        document.getElementById('logsTableBody').innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-muted">
                    Gagal memuat system logs
                </td>
            </tr>
        `;
    }
}

function displayLogsTable(logs) {
    const tbody = document.getElementById('logsTableBody');
    if (!tbody) return;
    
    if (logs.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-muted">
                    Belum ada system logs
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = logs.map(log => `
        <tr>
            <td>${log.id}</td>
            <td>
                <div class="text-sm">
                    ${new Date(log.created_at).toLocaleDateString('id-ID')}
                    <br>
                    <small class="text-muted">${new Date(log.created_at).toLocaleTimeString('id-ID')}</small>
                </div>
            </td>
            <td>
                ${log.username ? escapeHtml(log.username) : 'System'}
                ${log.user_id ? `<br><small class="text-muted">ID: ${log.user_id}</small>` : ''}
            </td>
            <td>
                <span class="badge ${getLogActionBadge(log.action)}">
                    ${escapeHtml(log.action)}
                </span>
            </td>
            <td class="truncate-text">${escapeHtml(log.description)}</td>
            <td>${log.ip_address || 'N/A'}</td>
        </tr>
    `).join('');
}

// Utility functions
function getPriorityBadge(priority) {
    const badges = {
        1: 'badge-secondary',
        2: 'badge-info', 
        3: 'badge-warning'
    };
    return badges[priority] || 'badge-secondary';
}

function getPriorityText(priority) {
    const texts = {
        1: 'Rendah',
        2: 'Sedang',
        3: 'Tinggi'
    };
    return texts[priority] || 'Unknown';
}

function getLogActionBadge(action) {
    const badges = {
        'login': 'badge-success',
        'create': 'badge-primary',
        'update': 'badge-warning',
        'delete': 'badge-danger',
        'forward_chaining_start': 'badge-info',
        'forward_chaining_complete': 'badge-success',
        'forward_chaining_error': 'badge-danger'
    };
    return badges[action] || 'badge-secondary';
}

function getSupplementTypeBadge(type) {
    const badges = {
        'vitamin': 'badge-info',
        'mineral': 'badge-warning',
        'herbal': 'badge-success'
    };
    return badges[type] || 'badge-secondary';
}

// Rule management functions
async function toggleRule(ruleId, currentStatus) {
    try {
        const response = await fetch('/api/admin/toggle-rule', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                id: ruleId,
                status: currentStatus
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            CareMomUtils.showAlert(data.message, 'success');
            loadRulesData(currentPage.rules);
        } else {
            CareMomUtils.showAlert(data.message, 'error');
        }
    } catch (error) {
        console.error('Error toggling rule:', error);
        CareMomUtils.showAlert('Terjadi kesalahan saat mengubah status rule', 'error');
    }
}

async function deleteRule(ruleId) {
    if (confirm('Apakah Anda yakin ingin menghapus rule ini? Tindakan ini tidak dapat dibatalkan.')) {
        try {
            const response = await fetch('/api/admin/delete-rule', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    id: ruleId
                })
            });
            
            const data = await response.json();
            
            if (data.success) {
                CareMomUtils.showAlert(data.message, 'success');
                loadRulesData(currentPage.rules);
            } else {
                CareMomUtils.showAlert(data.message, 'error');
            }
        } catch (error) {
            console.error('Error deleting rule:', error);
            CareMomUtils.showAlert('Terjadi kesalahan saat menghapus rule', 'error');
        }
    }
}

async function clearOldLogs() {
    if (confirm('Apakah Anda yakin ingin menghapus logs yang lebih dari 30 hari?')) {
        try {
            const response = await fetch('/api/admin/clear-logs', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            
            const data = await response.json();
            
            if (data.success) {
                CareMomUtils.showAlert(data.message, 'success');
                loadSystemLogs(1);
            } else {
                CareMomUtils.showAlert(data.message, 'error');
            }
        } catch (error) {
            console.error('Error clearing logs:', error);
            CareMomUtils.showAlert('Terjadi kesalahan saat menghapus logs', 'error');
        }
    }
}

function viewUserDetails(userId) {
    CareMomUtils.showAlert(`Fitur detail pengguna untuk ID ${userId} akan segera tersedia`, 'info');
}

function viewRecommendationDetails(recommendationId) {
    window.open(`/result?id=${recommendationId}`, '_blank');
}

// Utility Functions
function showLoading(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.innerHTML = `
            <tr>
                <td colspan="10" class="text-center">
                    <div class="loading-spinner">
                        <i class="fas fa-spinner fa-spin"></i>
                        <span>Memuat data...</span>
                    </div>
                </td>
            </tr>
        `;
    }
}

function setupPagination(containerId, pagination, loadFunction) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    const { page, per_page, total, pages } = pagination;
    
    if (pages <= 1) {
        container.innerHTML = '';
        return;
    }
    
    let html = `
        <div class="pagination">
            <button class="btn btn-sm ${page === 1 ? 'btn-outline disabled' : 'btn-outline'}" 
                    ${page === 1 ? 'disabled' : ''} 
                    onclick="loadFunction(${page - 1})">
                <i class="fas fa-chevron-left"></i>
            </button>
    `;
    
    for (let i = 1; i <= pages; i++) {
        if (i === page) {
            html += `<button class="btn btn-sm btn-primary" disabled>${i}</button>`;
        } else if (i === 1 || i === pages || (i >= page - 1 && i <= page + 1)) {
            html += `<button class="btn btn-sm btn-outline" onclick="loadFunction(${i})">${i}</button>`;
        } else if (i === page - 2 || i === page + 2) {
            html += `<span class="pagination-ellipsis">...</span>`;
        }
    }
    
    html += `
            <button class="btn btn-sm ${page === pages ? 'btn-outline disabled' : 'btn-outline'}" 
                    ${page === pages ? 'disabled' : ''} 
                    onclick="loadFunction(${page + 1})">
                <i class="fas fa-chevron-right"></i>
            </button>
        </div>
        <div class="pagination-info">
            Menampilkan ${((page - 1) * per_page) + 1}-${Math.min(page * per_page, total)} dari ${total}
        </div>
    `;
    
    container.innerHTML = html;
}

function escapeHtml(unsafe) {
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function setupEventListeners() {
    // Refresh buttons
    const refreshButtons = {
        'users': document.getElementById('refreshUsers'),
        'rules': document.getElementById('refreshRules'),
        'recommendations': document.getElementById('refreshRecommendations'),
        'nutrition': document.getElementById('refreshNutrition'),
        'supplements': document.getElementById('refreshSupplements'),
        'logs': document.getElementById('refreshLogs'),
        'stats': document.getElementById('refreshStats')
    };
    
    Object.entries(refreshButtons).forEach(([type, button]) => {
        if (button) {
            button.addEventListener('click', function() {
                CareMomUtils.setButtonLoading(this, true);
                setTimeout(() => {
                    loadTabData(type);
                    CareMomUtils.setButtonLoading(this, false);
                    CareMomUtils.showAlert(`Data ${type} diperbarui`, 'success');
                }, 1000);
            });
        }
    });
}

function initializeDataTables() {
    console.log('Admin data tables initialized');
}

function hideConfirmModal() {
    document.getElementById('confirmModal').style.display = 'none';
}

// Tambahkan fungsi-fungsi ini ke admin.js

// Filter functions
function filterUsers() {
    const roleFilter = document.getElementById('userRoleFilter').value;
    const statusFilter = document.getElementById('userStatusFilter').value;
    const searchFilter = document.getElementById('userSearch').value.toLowerCase();
    
    // Implementasi filtering akan ditambahkan
    loadUsersData(1);
}

function filterRecommendations() {
    const trimesterFilter = document.getElementById('recommendationTrimesterFilter').value;
    const dateFilter = document.getElementById('recommendationDateFilter').value;
    const searchFilter = document.getElementById('recommendationSearch').value.toLowerCase();
    
    loadRecommendationsData(1);
}

function filterRules() {
    const statusFilter = document.getElementById('ruleStatusFilter').value;
    const priorityFilter = document.getElementById('rulePriorityFilter').value;
    const searchFilter = document.getElementById('ruleSearch').value.toLowerCase();
    
    loadRulesData(1);
}

function filterSupplements() {
    const typeFilter = document.getElementById('supplementTypeFilter').value;
    const statusFilter = document.getElementById('supplementStatusFilter').value;
    const searchFilter = document.getElementById('supplementSearch').value.toLowerCase();
    
    // Implementasi filtering akan ditambahkan
}

function filterLogs() {
    const actionFilter = document.getElementById('logActionFilter').value;
    const dateFilter = document.getElementById('logDateFilter').value;
    const userFilter = document.getElementById('logUserFilter').value.toLowerCase();
    
    loadSystemLogs(1);
}

// Export functions
async function exportUsersData() {
    try {
        const response = await fetch('/api/admin/users?export=true');
        const data = await response.json();
        
        if (data.success) {
            // Create CSV content
            let csvContent = "ID,Username,Email,Role,Status,Tanggal Daftar,Login Terakhir\n";
            data.users.forEach(user => {
                csvContent += `"${user.id}","${user.username}","${user.email}","${user.role}","${user.is_active ? 'Aktif' : 'Nonaktif'}","${new Date(user.created_at).toLocaleDateString('id-ID')}","${user.last_login ? new Date(user.last_login).toLocaleDateString('id-ID') : 'Belum login'}"\n`;
            });
            
            // Download file
            downloadCSV(csvContent, 'users_data.csv');
            CareMomUtils.showAlert('Data users berhasil diexport', 'success');
        }
    } catch (error) {
        console.error('Error exporting users data:', error);
        CareMomUtils.showAlert('Gagal mengexport data users', 'error');
    }
}

async function exportRecommendationsData() {
    try {
        const response = await fetch('/api/admin/recommendations?export=true');
        const data = await response.json();
        
        if (data.success) {
            let csvContent = "ID,User,Trimester,Usia Kehamilan,Tanggal,Suplemen,Catatan\n";
            data.recommendations.forEach(rec => {
                const suplemen = JSON.parse(rec.rekomendasi_suplemen || '[]').join('; ');
                csvContent += `"${rec.id}","${rec.username}","${rec.trimester}","${rec.usia_kehamilan}","${new Date(rec.created_at).toLocaleDateString('id-ID')}","${suplemen}","${rec.catatan || ''}"\n`;
            });
            
            downloadCSV(csvContent, 'recommendations_data.csv');
            CareMomUtils.showAlert('Data rekomendasi berhasil diexport', 'success');
        }
    } catch (error) {
        console.error('Error exporting recommendations data:', error);
        CareMomUtils.showAlert('Gagal mengexport data rekomendasi', 'error');
    }
}

async function exportNutritionData() {
    try {
        const response = await fetch('/api/admin/nutrition-standards');
        const data = await response.json();
        
        if (data.success) {
            let csvContent = "Trimester,Kalori (kkal),Protein (g),Karbohidrat (g),Lemak (g),Zat Besi (mg),Kalsium (mg),Asam Folat (mcg),Vitamin D (IU)\n";
            data.standards.forEach(std => {
                csvContent += `"${std.trimester}","${std.kalori}","${std.protein}","${std.karbohidrat}","${std.lemak}","${std.zat_besi}","${std.kalsium}","${std.asam_folat}","${std.vitamin_d}"\n`;
            });
            
            downloadCSV(csvContent, 'nutrition_standards.csv');
            CareMomUtils.showAlert('Data standar gizi berhasil diexport', 'success');
        }
    } catch (error) {
        console.error('Error exporting nutrition data:', error);
        CareMomUtils.showAlert('Gagal mengexport data standar gizi', 'error');
    }
}

async function exportSupplementsData() {
    try {
        const response = await fetch('/api/admin/supplements');
        const data = await response.json();
        
        if (data.success) {
            let csvContent = "ID,Nama Suplemen,Jenis,Dosis Rekomendasi,Manfaat,Kontraindikasi,Status\n";
            data.supplements.forEach(sup => {
                csvContent += `"${sup.id}","${sup.nama_suplemen}","${sup.jenis}","${sup.dosis_rekomendasi}","${sup.manfaat}","${sup.kontraindikasi || ''}","${sup.status}"\n`;
            });
            
            downloadCSV(csvContent, 'supplements_data.csv');
            CareMomUtils.showAlert('Data suplemen berhasil diexport', 'success');
        }
    } catch (error) {
        console.error('Error exporting supplements data:', error);
        CareMomUtils.showAlert('Gagal mengexport data suplemen', 'error');
    }
}

async function exportRulesData() {
    try {
        const response = await fetch('/api/admin/rules?export=true');
        const data = await response.json();
        
        if (data.success) {
            let csvContent = "Kode Aturan,Nama Aturan,Prioritas,Status,Kondisi,Aksi,Tanggal Dibuat\n";
            data.rules.forEach(rule => {
                csvContent += `"${rule.kode_aturan}","${rule.nama_aturan}","${getPriorityText(rule.prioritas)}","${rule.status}","${rule.kondisi}","${rule.aksi}","${new Date(rule.created_at).toLocaleDateString('id-ID')}"\n`;
            });
            
            downloadCSV(csvContent, 'rules_data.csv');
            CareMomUtils.showAlert('Data rules berhasil diexport', 'success');
        }
    } catch (error) {
        console.error('Error exporting rules data:', error);
        CareMomUtils.showAlert('Gagal mengexport data rules', 'error');
    }
}

function exportSystemData() {
    // Export semua data sistem
    Promise.all([
        exportUsersData(),
        exportRecommendationsData(),
        exportNutritionData(),
        exportSupplementsData(),
        exportRulesData()
    ]).then(() => {
        CareMomUtils.showAlert('Semua data sistem berhasil diexport', 'success');
    }).catch(error => {
        console.error('Error exporting system data:', error);
        CareMomUtils.showAlert('Gagal mengexport data sistem', 'error');
    });
}

function downloadCSV(content, filename) {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Modal management
function showRuleModal(ruleId = null) {
    const modal = document.getElementById('ruleModal');
    const title = document.getElementById('ruleModalTitle');
    const form = document.getElementById('ruleForm');
    
    if (ruleId) {
        title.textContent = 'Edit Rule';
        loadRuleData(ruleId);
    } else {
        title.textContent = 'Tambah Rule Baru';
        form.reset();
        document.getElementById('ruleId').value = '';
    }
    
    modal.style.display = 'block';
}

function showSupplementModal(supplementId = null) {
    const modal = document.getElementById('supplementModal');
    const title = document.getElementById('supplementModalTitle');
    const form = document.getElementById('supplementForm');
    
    if (supplementId) {
        title.textContent = 'Edit Suplemen';
        loadSupplementData(supplementId);
    } else {
        title.textContent = 'Tambah Suplemen Baru';
        form.reset();
        document.getElementById('supplementId').value = '';
    }
    
    modal.style.display = 'block';
}

function showNutritionModal(trimester) {
    const modal = document.getElementById('nutritionModal');
    document.getElementById('nutritionTrimester').value = trimester;
    loadNutritionDataForEdit(trimester);
    modal.style.display = 'block';
}

// Close modal handlers
document.addEventListener('DOMContentLoaded', function() {
    // Close modal when clicking X or outside
    document.querySelectorAll('.modal-close').forEach(button => {
        button.addEventListener('click', function() {
            this.closest('.modal').style.display = 'none';
        });
    });
    
    // Close modal when clicking outside
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                this.style.display = 'none';
            }
        });
    });
    
    // Add rule button
    const addRuleBtn = document.getElementById('addRuleBtn');
    if (addRuleBtn) {
        addRuleBtn.addEventListener('click', function() {
            showRuleModal();
        });
    }
    
    // Add supplement button
    const addSupplementBtn = document.getElementById('addSupplementBtn');
    if (addSupplementBtn) {
        addSupplementBtn.addEventListener('click', function() {
            showSupplementModal();
        });
    }
    
    // Form submissions
    const ruleForm = document.getElementById('ruleForm');
    if (ruleForm) {
        ruleForm.addEventListener('submit', function(e) {
            e.preventDefault();
            saveRule();
        });
    }
    
    const supplementForm = document.getElementById('supplementForm');
    if (supplementForm) {
        supplementForm.addEventListener('submit', function(e) {
            e.preventDefault();
            saveSupplement();
        });
    }
    
    const nutritionForm = document.getElementById('nutritionForm');
    if (nutritionForm) {
        nutritionForm.addEventListener('submit', function(e) {
            e.preventDefault();
            saveNutritionStandard();
        });
    }
});

// Load data for editing
async function loadRuleData(ruleId) {
    try {
        const response = await fetch(`/api/get_rule?id=${ruleId}`);
        const data = await response.json();
        
        if (data.success && data.rule) {
            const rule = data.rule;
            document.getElementById('ruleId').value = rule.id;
            document.getElementById('kode_aturan').value = rule.kode_aturan;
            document.getElementById('nama_aturan').value = rule.nama_aturan;
            document.getElementById('prioritas').value = rule.prioritas;
            document.getElementById('kondisi').value = rule.kondisi;
            document.getElementById('aksi').value = rule.aksi;
            document.getElementById('status').value = rule.status;
        }
    } catch (error) {
        console.error('Error loading rule data:', error);
        CareMomUtils.showAlert('Gagal memuat data rule', 'error');
    }
}

async function loadSupplementData(supplementId) {
    try {
        // Implementasi loading supplement data
        CareMomUtils.showAlert('Fitur edit suplemen akan segera tersedia', 'info');
    } catch (error) {
        console.error('Error loading supplement data:', error);
        CareMomUtils.showAlert('Gagal memuat data suplemen', 'error');
    }
}

async function loadNutritionDataForEdit(trimester) {
    try {
        const response = await fetch('/api/admin/nutrition-standards');
        const data = await response.json();
        
        if (data.success) {
            const standard = data.standards.find(s => s.trimester == trimester);
            if (standard) {
                document.getElementById('edit_kalori').value = standard.kalori;
                document.getElementById('edit_protein').value = standard.protein;
                document.getElementById('edit_karbohidrat').value = standard.karbohidrat;
                document.getElementById('edit_lemak').value = standard.lemak;
                document.getElementById('edit_zat_besi').value = standard.zat_besi;
                document.getElementById('edit_kalsium').value = standard.kalsium;
                document.getElementById('edit_asam_folat').value = standard.asam_folat;
                document.getElementById('edit_vitamin_d').value = standard.vitamin_d;
            }
        }
    } catch (error) {
        console.error('Error loading nutrition data for edit:', error);
        CareMomUtils.showAlert('Gagal memuat data standar gizi', 'error');
    }
}

// Save functions
async function saveRule() {
    try {
        const formData = {
            kode_aturan: document.getElementById('kode_aturan').value,
            nama_aturan: document.getElementById('nama_aturan').value,
            prioritas: document.getElementById('prioritas').value,
            kondisi: document.getElementById('kondisi').value,
            aksi: document.getElementById('aksi').value,
            status: document.getElementById('status').value
        };
        
        const ruleId = document.getElementById('ruleId').value;
        if (ruleId) {
            formData.id = ruleId;
        }
        
        const response = await fetch('/api/save_rule', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            CareMomUtils.showAlert(data.message, 'success');
            document.getElementById('ruleModal').style.display = 'none';
            loadRulesData(currentPage.rules);
        } else {
            CareMomUtils.showAlert(data.message, 'error');
        }
    } catch (error) {
        console.error('Error saving rule:', error);
        CareMomUtils.showAlert('Terjadi kesalahan saat menyimpan rule', 'error');
    }
}

async function saveSupplement() {
    try {
        // Implementasi save supplement
        CareMomUtils.showAlert('Fitur simpan suplemen akan segera tersedia', 'info');
    } catch (error) {
        console.error('Error saving supplement:', error);
        CareMomUtils.showAlert('Terjadi kesalahan saat menyimpan suplemen', 'error');
    }
}

async function saveNutritionStandard() {
    try {
        const formData = {
            trimester: document.getElementById('nutritionTrimester').value,
            kalori: document.getElementById('edit_kalori').value,
            protein: document.getElementById('edit_protein').value,
            karbohidrat: document.getElementById('edit_karbohidrat').value,
            lemak: document.getElementById('edit_lemak').value,
            zat_besi: document.getElementById('edit_zat_besi').value,
            kalsium: document.getElementById('edit_kalsium').value,
            asam_folat: document.getElementById('edit_asam_folat').value,
            vitamin_d: document.getElementById('edit_vitamin_d').value
        };
        
        const response = await fetch('/api/admin/update-nutrition', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            CareMomUtils.showAlert(data.message, 'success');
            document.getElementById('nutritionModal').style.display = 'none';
            loadNutritionData();
        } else {
            CareMomUtils.showAlert(data.message, 'error');
        }
    } catch (error) {
        console.error('Error saving nutrition standard:', error);
        CareMomUtils.showAlert('Terjadi kesalahan saat menyimpan standar gizi', 'error');
    }
}

// Perbaiki fungsi showTab untuk menambahkan tab baru
function showTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.add('hidden');
    });
    
    const targetTab = document.getElementById(`${tabName}-tab`);
    if (targetTab) {
        targetTab.classList.remove('hidden');
    }
    
    document.querySelectorAll('.sidebar-menu a').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-tab') === tabName) {
            link.classList.add('active');
        }
    });
    
    loadTabData(tabName);
    currentTab = tabName;
    window.location.hash = tabName;
}

// Tambahkan tab baru ke sidebar menu (di admin.html)
// <li><a href="#" data-tab="system-health"><i class="fas fa-heartbeat"></i> System Health</a></li>

// Fungsi untuk System Health
async function loadSystemHealth() {
    try {
        const response = await fetch('/api/admin/system-health');
        const data = await response.json();
        
        if (data.success) {
            displaySystemHealth(data.system_health);
        }
    } catch (error) {
        console.error('Error loading system health:', error);
        CareMomUtils.showAlert('Gagal memuat data system health', 'error');
    }
}

function displaySystemHealth(healthData) {
    // Update metrics
    document.getElementById('dbSize').textContent = `${healthData.database_size_mb} MB`;
    document.getElementById('totalRequests').textContent = healthData.performance_metrics.total_requests.toLocaleString();
    document.getElementById('todayRequests').textContent = `${healthData.performance_metrics.today_requests} today`;
    document.getElementById('activeUsersToday').textContent = healthData.performance_metrics.active_users_today;
    document.getElementById('errorCount').textContent = healthData.recent_errors.length;
    
    // Display table stats
    displayTableStats(healthData.table_stats);
    
    // Display recent errors
    displayRecentErrors(healthData.recent_errors);
}

function displayTableStats(tableStats) {
    const tbody = document.getElementById('tableStatsBody');
    if (!tbody) return;
    
    tbody.innerHTML = tableStats.map(table => `
        <tr>
            <td>
                <strong>${escapeHtml(table.table_name)}</strong>
            </td>
            <td>
                <span class="badge badge-info">${table.table_rows?.toLocaleString() || '0'}</span>
            </td>
            <td>
                <span class="badge badge-success">Healthy</span>
            </td>
        </tr>
    `).join('');
}

function displayRecentErrors(errors) {
    const container = document.getElementById('recentErrorsList');
    if (!container) return;
    
    if (errors.length === 0) {
        container.innerHTML = '<div class="text-center text-success"><i class="fas fa-check-circle"></i> No recent errors</div>';
        return;
    }
    
    container.innerHTML = errors.map(error => `
        <div class="error-item">
            <div class="error-header">
                <strong>${escapeHtml(error.action)}</strong>
                <small>${new Date(error.created_at).toLocaleDateString('id-ID')}</small>
            </div>
            <div class="error-description">
                ${escapeHtml(error.description)}
            </div>
            <div class="error-meta">
                <small>User: ${error.username || 'System'} | IP: ${error.ip_address || 'N/A'}</small>
            </div>
        </div>
    `).join('');
}

// Fungsi untuk Backup Database
async function createBackup() {
    try {
        const response = await fetch('/api/admin/backup-database', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        const data = await response.json();
        
        if (data.success) {
            CareMomUtils.showAlert(`Backup created successfully: ${data.backup_file}`, 'success');
        } else {
            CareMomUtils.showAlert(data.message, 'error');
        }
    } catch (error) {
        console.error('Error creating backup:', error);
        CareMomUtils.showAlert('Terjadi kesalahan saat membuat backup', 'error');
    }
}

// Fungsi untuk Clear Cache
async function clearCache() {
    try {
        const response = await fetch('/api/admin/clear-cache', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        const data = await response.json();
        
        if (data.success) {
            CareMomUtils.showAlert(data.message, 'success');
        } else {
            CareMomUtils.showAlert(data.message, 'error');
        }
    } catch (error) {
        console.error('Error clearing cache:', error);
        CareMomUtils.showAlert('Terjadi kesalahan saat membersihkan cache', 'error');
    }
}

// Perbaiki fungsi viewUserDetails
async function viewUserDetails(userId) {
    try {
        const response = await fetch(`/api/admin/user-stats?user_id=${userId}`);
        const data = await response.json();
        
        if (data.success) {
            showUserDetailModal(data);
        } else {
            CareMomUtils.showAlert('Gagal memuat detail user', 'error');
        }
    } catch (error) {
        console.error('Error loading user details:', error);
        CareMomUtils.showAlert('Terjadi kesalahan saat memuat detail user', 'error');
    }
}

function showUserDetailModal(data) {
    const { user, stats, latest_recommendation } = data;
    
    const modalContent = `
        <div class="user-detail-container">
            <!-- User Info Section -->
            <div class="detail-section">
                <h4><i class="fas fa-user"></i> Informasi Akun</h4>
                <div class="detail-grid">
                    <div class="detail-item">
                        <label>Username:</label>
                        <span>${escapeHtml(user.username)}</span>
                    </div>
                    <div class="detail-item">
                        <label>Email:</label>
                        <span>${escapeHtml(user.email)}</span>
                    </div>
                    <div class="detail-item">
                        <label>Role:</label>
                        <span class="badge ${user.role === 'admin' ? 'badge-primary' : 'badge-secondary'}">
                            ${user.role}
                        </span>
                    </div>
                    <div class="detail-item">
                        <label>Status:</label>
                        <span class="badge ${user.is_active ? 'badge-success' : 'badge-secondary'}">
                            ${user.is_active ? 'Aktif' : 'Nonaktif'}
                        </span>
                    </div>
                    <div class="detail-item">
                        <label>Tanggal Daftar:</label>
                        <span>${new Date(user.created_at).toLocaleDateString('id-ID')}</span>
                    </div>
                    <div class="detail-item">
                        <label>Login Terakhir:</label>
                        <span>${user.last_login ? new Date(user.last_login).toLocaleDateString('id-ID') : 'Belum login'}</span>
                    </div>
                </div>
            </div>
            
            <!-- Statistics Section -->
            <div class="detail-section">
                <h4><i class="fas fa-chart-bar"></i> Statistik Pengguna</h4>
                <div class="stats-grid-small">
                    <div class="stat-card-small">
                        <div class="stat-number">${stats.total_recommendations}</div>
                        <div class="stat-label">Total Rekomendasi</div>
                    </div>
                    ${stats.trimester_distribution.map(item => `
                        <div class="stat-card-small">
                            <div class="stat-number">${item.count}</div>
                            <div class="stat-label">Trimester ${item.trimester}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <!-- Latest Recommendation -->
            ${latest_recommendation ? `
            <div class="detail-section">
                <h4><i class="fas fa-clock"></i> Rekomendasi Terbaru</h4>
                <div class="recommendation-preview-card">
                    <div class="rec-header">
                        <strong>${escapeHtml(latest_recommendation.nama_lengkap)}</strong>
                        <span class="badge badge-info">Trimester ${latest_recommendation.trimester}</span>
                    </div>
                    <div class="rec-details">
                        <div><strong>Usia Kehamilan:</strong> ${latest_recommendation.usia_kehamilan} minggu</div>
                        <div><strong>Tanggal:</strong> ${new Date(latest_recommendation.created_at).toLocaleDateString('id-ID')}</div>
                        <div class="mt-2">
                            <button class="btn btn-sm btn-outline" onclick="viewRecommendationDetails(${latest_recommendation.id})">
                                <i class="fas fa-eye"></i> Lihat Detail
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            ` : ''}
            
            <!-- Action Buttons -->
            <div class="detail-section">
                <h4><i class="fas fa-cogs"></i> Aksi</h4>
                <div class="action-buttons">
                    <button class="btn ${user.is_active ? 'btn-warning' : 'btn-success'}" 
                            onclick="toggleUserStatus(${user.id}, ${user.is_active})">
                        <i class="fas ${user.is_active ? 'fa-pause' : 'fa-play'}"></i>
                        ${user.is_active ? 'Nonaktifkan User' : 'Aktifkan User'}
                    </button>
                    ${user.role !== 'admin' ? `
                    <button class="btn btn-danger" onclick="deleteUser(${user.id})">
                        <i class="fas fa-trash"></i> Hapus User
                    </button>
                    ` : ''}
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('userDetailTitle').textContent = `Detail Pengguna: ${user.username}`;
    document.getElementById('userDetailContent').innerHTML = modalContent;
    document.getElementById('userDetailModal').style.display = 'block';
}

// Fungsi untuk melihat detail rekomendasi
async function viewRecommendationDetails(recId) {
    try {
        const response = await fetch(`/api/admin/recommendation-details?id=${recId}`);
        const data = await response.json();
        
        if (data.success) {
            showRecommendationDetailModal(data);
        } else {
            CareMomUtils.showAlert('Gagal memuat detail rekomendasi', 'error');
        }
    } catch (error) {
        console.error('Error loading recommendation details:', error);
        CareMomUtils.showAlert('Terjadi kesalahan saat memuat detail rekomendasi', 'error');
    }
}

function showRecommendationDetailModal(data) {
    const { recommendation, health_condition, eating_pattern, parsed_data } = data;
    
    const modalContent = `
        <div class="recommendation-detail-container">
            <!-- User and Basic Info -->
            <div class="detail-section">
                <h4><i class="fas fa-info-circle"></i> Informasi Dasar</h4>
                <div class="detail-grid">
                    <div class="detail-item">
                        <label>User:</label>
                        <span>${escapeHtml(recommendation.username)} (${escapeHtml(recommendation.email)})</span>
                    </div>
                    <div class="detail-item">
                        <label>Nama Lengkap:</label>
                        <span>${escapeHtml(recommendation.nama_lengkap)}</span>
                    </div>
                    <div class="detail-item">
                        <label>Trimester:</label>
                        <span class="badge badge-info">${recommendation.trimester}</span>
                    </div>
                    <div class="detail-item">
                        <label>Usia Kehamilan:</label>
                        <span>${recommendation.usia_kehamilan} minggu</span>
                    </div>
                    <div class="detail-item">
                        <label>Tanggal Dibuat:</label>
                        <span>${new Date(recommendation.created_at).toLocaleDateString('id-ID')}</span>
                    </div>
                </div>
            </div>
            
            <!-- Nutrition Recommendation -->
            <div class="detail-section">
                <h4><i class="fas fa-utensils"></i> Rekomendasi Gizi</h4>
                ${parsed_data.gizi && Object.keys(parsed_data.gizi).length > 0 ? `
                <div class="nutrition-recommendation-grid">
                    ${Object.entries(parsed_data.gizi).map(([key, value]) => `
                        <div class="nutrition-item">
                            <div class="nutrition-label">${formatNutritionLabel(key)}</div>
                            <div class="nutrition-value">${value} ${getNutritionUnit(key)}</div>
                        </div>
                    `).join('')}
                </div>
                ` : '<p class="text-muted">Tidak ada data rekomendasi gizi</p>'}
            </div>
            
            <!-- Supplement Recommendation -->
            <div class="detail-section">
                <h4><i class="fas fa-pills"></i> Rekomendasi Suplemen</h4>
                ${parsed_data.suplemen && parsed_data.suplemen.length > 0 ? `
                <div class="supplements-list">
                    ${parsed_data.suplemen.map(sup => `
                        <span class="badge badge-primary">${escapeHtml(sup)}</span>
                    `).join('')}
                </div>
                ` : '<p class="text-muted">Tidak ada rekomendasi suplemen</p>'}
            </div>
            
            <!-- Health Condition -->
            ${health_condition ? `
            <div class="detail-section">
                <h4><i class="fas fa-heartbeat"></i> Kondisi Kesehatan</h4>
                <div class="health-condition-grid">
                    ${health_condition.riwayat_penyakit ? `<div><strong>Riwayat Penyakit:</strong> ${escapeHtml(health_condition.riwayat_penyakit)}</div>` : ''}
                    ${health_condition.keluhan ? `<div><strong>Keluhan:</strong> ${escapeHtml(health_condition.keluhan)}</div>` : ''}
                    ${health_condition.alergi_makanan ? `<div><strong>Alergi Makanan:</strong> ${escapeHtml(health_condition.alergi_makanan)}</div>` : ''}
                    ${health_condition.kondisi_khusus ? `<div><strong>Kondisi Khusus:</strong> ${escapeHtml(health_condition.kondisi_khusus)}</div>` : ''}
                </div>
            </div>
            ` : ''}
            
            <!-- Notes -->
            ${recommendation.catatan ? `
            <div class="detail-section">
                <h4><i class="fas fa-sticky-note"></i> Catatan</h4>
                <div class="notes-content">
                    ${escapeHtml(recommendation.catatan)}
                </div>
            </div>
            ` : ''}
        </div>
    `;
    
    document.getElementById('recommendationDetailTitle').textContent = `Detail Rekomendasi #${recommendation.id}`;
    document.getElementById('recommendationDetailContent').innerHTML = modalContent;
    document.getElementById('recommendationDetailModal').style.display = 'block';
}

// Utility functions untuk format data
function formatNutritionLabel(key) {
    const labels = {
        'kalori': 'Kalori',
        'protein': 'Protein',
        'karbohidrat': 'Karbohidrat',
        'lemak': 'Lemak',
        'zat_besi': 'Zat Besi',
        'kalsium': 'Kalsium',
        'asam_folat': 'Asam Folat',
        'vitamin_d': 'Vitamin D'
    };
    return labels[key] || key;
}

function getNutritionUnit(key) {
    const units = {
        'kalori': 'kkal',
        'protein': 'g',
        'karbohidrat': 'g',
        'lemak': 'g',
        'zat_besi': 'mg',
        'kalsium': 'mg',
        'asam_folat': 'mcg',
        'vitamin_d': 'IU'
    };
    return units[key] || '';
}

// Perbaiki fungsi untuk edit nutrition standard
function editNutritionStandard(trimester) {
    document.getElementById('editTrimester').value = trimester;
    document.getElementById('editTrimesterDisplay').textContent = trimester;
    
    // Load current values
    const standardCard = document.querySelector(`[data-trimester="${trimester}"]`);
    if (standardCard) {
        document.getElementById('editKalori').value = standardCard.querySelector('[data-field="kalori"]').textContent;
        document.getElementById('editProtein').value = standardCard.querySelector('[data-field="protein"]').textContent;
        document.getElementById('editKarbohidrat').value = standardCard.querySelector('[data-field="karbohidrat"]').textContent;
        document.getElementById('editLemak').value = standardCard.querySelector('[data-field="lemak"]').textContent;
        document.getElementById('editZatBesi').value = standardCard.querySelector('[data-field="zat_besi"]').textContent;
        document.getElementById('editKalsium').value = standardCard.querySelector('[data-field="kalsium"]').textContent;
        document.getElementById('editAsamFolat').value = standardCard.querySelector('[data-field="asam_folat"]').textContent;
        document.getElementById('editVitaminD').value = standardCard.querySelector('[data-field="vitamin_d"]').textContent;
    }
    
    document.getElementById('editNutritionModal').style.display = 'block';
}

// Event listeners untuk modal baru
document.addEventListener('DOMContentLoaded', function() {
    // Edit Nutrition Form
    const editNutritionForm = document.getElementById('editNutritionForm');
    if (editNutritionForm) {
        editNutritionForm.addEventListener('submit', function(e) {
            e.preventDefault();
            saveNutritionStandard();
        });
    }
    
    // Refresh System Health button
    const refreshSystemHealth = document.getElementById('refreshSystemHealth');
    if (refreshSystemHealth) {
        refreshSystemHealth.addEventListener('click', function() {
            loadSystemHealth();
        });
    }
    
    // Close modals when clicking X
    document.querySelectorAll('.modal-close').forEach(button => {
        button.addEventListener('click', function() {
            this.closest('.modal').style.display = 'none';
        });
    });
    
    // Close modals when clicking outside
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                this.style.display = 'none';
            }
        });
    });
});