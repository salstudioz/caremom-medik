// Fungsi untuk halaman dashboard
document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ dashboard.js loaded');
    updateGreeting();
    loadRecentActivity();
    calculateQuickStats();
    setupRefreshButton();
});

function updateGreeting() {
    const hour = new Date().getHours();
    let greeting = 'Selamat Siang';
    
    if (hour < 12) greeting = 'Selamat Pagi';
    else if (hour < 18) greeting = 'Selamat Siang';
    else greeting = 'Selamat Malam';
    
    const greetingElement = document.getElementById('greeting');
    if (greetingElement) {
        const username = greetingElement.textContent.split(', ')[1];
        greetingElement.textContent = greeting + ', ' + username;
    }
}

function loadRecentActivity() {
    try {
        const activityList = document.getElementById('recentActivityList');
        if (activityList && activityList.children.length === 0) {
            activityList.innerHTML = `
                <div class="text-center text-muted">
                    <p>Belum ada rekomendasi terbaru</p>
                    <a href="/getrecommendation" class="btn btn-primary btn-sm">
                        Buat Rekomendasi Pertama
                    </a>
                </div>
            `;
        }
    } catch (error) {
        console.error('Error loading recent activity:', error);
    }
}

function calculateQuickStats() {
    const beratSekarangElement = document.querySelector('[data-berat-sekarang]');
    const beratSebelumElement = document.querySelector('[data-berat-sebelum]');
    
    if (beratSekarangElement && beratSebelumElement) {
        const beratSekarang = parseFloat(beratSekarangElement.textContent);
        const beratSebelum = parseFloat(beratSebelumElement.textContent);
        
        if (beratSekarang && beratSebelum) {
            const kenaikan = beratSekarang - beratSebelum;
            const kenaikanElement = document.getElementById('weightGain');
            if (kenaikanElement) {
                kenaikanElement.textContent = `${kenaikan.toFixed(1)} kg`;
                
                // Beri warna berdasarkan rekomendasi kenaikan berat badan
                const trimester = document.querySelector('[data-trimester]')?.textContent;
                if (trimester) {
                    let recommendedMin = 0, recommendedMax = 0;
                    
                    if (trimester === '1') {
                        recommendedMin = 0.5;
                        recommendedMax = 2;
                    } else if (trimester === '2') {
                        recommendedMin = 4;
                        recommendedMax = 6;
                    } else {
                        recommendedMin = 8;
                        recommendedMax = 12;
                    }
                    
                    if (kenaikan < recommendedMin) {
                        kenaikanElement.style.color = 'var(--danger)';
                    } else if (kenaikan > recommendedMax) {
                        kenaikanElement.style.color = 'var(--warning)';
                    } else {
                        kenaikanElement.style.color = 'var(--success)';
                    }
                }
            }
        }
    }
}

function setupRefreshButton() {
    const refreshBtn = document.getElementById('refreshData');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', function() {
            CareMomUtils.setButtonLoading(this, true);
            
            // Simulasi refresh data
            setTimeout(() => {
                updateGreeting();
                calculateQuickStats();
                CareMomUtils.setButtonLoading(this, false);
                CareMomUtils.showAlert('Data diperbarui', 'success', 'alertContainer');
            }, 1000);
        });
    }
}