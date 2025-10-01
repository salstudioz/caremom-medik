// Fungsi untuk halaman result
document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ result.js loaded');
    loadRecommendationDetails();
    setupPrintFunctionality();
    setupShareFunctionality();
    setupRecommendationHistory();
});

function loadRecommendationDetails() {
    try {
        initializeInteractiveFeatures();
    } catch (error) {
        console.error('Error loading recommendation details:', error);
        CareMomUtils.showAlert('Gagal memuat detail rekomendasi', 'error', 'alertContainer');
    }
}

function formatNutrientName(nutrient) {
    const names = {
        'kalori': 'Kalori',
        'protein': 'Protein',
        'karbohidrat': 'Karbohidrat',
        'lemak': 'Lemak',
        'kalsium': 'Kalsium',
        'zat_besi': 'Zat Besi',
        'asam_folat': 'Asam Folat',
        'vitamin_d': 'Vitamin D'
    };
    
    return names[nutrient] || nutrient.replace(/_/g, ' ').toUpperCase();
}

function setupPrintFunctionality() {
    const printBtn = document.querySelector('[onclick="window.print()"]');
    if (printBtn) {
        printBtn.addEventListener('click', function() {
            // Add print-specific styles
            const style = document.createElement('style');
            style.innerHTML = `
                @media print {
                    .no-print { display: none !important; }
                    .card { box-shadow: none !important; border: 1px solid #000 !important; }
                    .recommendation-item { break-inside: avoid; }
                    body { font-size: 12pt; }
                    header { display: none !important; }
                    .btn { display: none !important; }
                }
            `;
            document.head.appendChild(style);
            
            // Trigger print
            window.print();
            
            // Remove style after printing
            setTimeout(() => style.remove(), 1000);
        });
    }
}

function setupShareFunctionality() {
    const shareBtn = document.getElementById('shareBtn');
    if (shareBtn && navigator.share) {
        shareBtn.style.display = 'inline-block';
        
        shareBtn.addEventListener('click', async function() {
            try {
                await navigator.share({
                    title: 'Rekomendasi Gizi Kehamilan - CAREMOM',
                    text: 'Lihat rekomendasi gizi dan suplemen untuk kehamilan sehat',
                    url: window.location.href
                });
            } catch (error) {
                console.log('Sharing cancelled or failed');
            }
        });
    }
}

function setupRecommendationHistory() {
    // Add click handlers untuk riwayat rekomendasi
    const historyItems = document.querySelectorAll('.recommendation-history .recommendation-item');
    historyItems.forEach(item => {
        const link = item.querySelector('a');
        if (link) {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                const url = this.getAttribute('href');
                if (url) {
                    window.location.href = url;
                }
            });
        }
    });
}

function initializeInteractiveFeatures() {
    // Add expand/collapse functionality untuk recommendation items
    const recommendationItems = document.querySelectorAll('.recommendation-item');
    recommendationItems.forEach(item => {
        item.style.cursor = 'pointer';
        item.addEventListener('click', function() {
            const details = this.querySelector('.recommendation-details');
            if (details) {
                details.classList.toggle('hidden');
            }
        });
    });
}