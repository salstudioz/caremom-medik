let currentStep = 1;
const totalSteps = 3;

document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ getrecommendation.js loaded');
    initializeFormSteps();
    setupFormValidation();
    setupAutoTrimester();
});

function initializeFormSteps() {
    // Tampilkan step pertama
    showStep(1);
    
    // Setup event listeners untuk navigasi
    document.addEventListener('click', function(e) {
        if (e.target.matches('[data-next]')) {
            const step = parseInt(e.target.getAttribute('data-next'));
            nextStep(step);
        } else if (e.target.matches('[data-prev]')) {
            const step = parseInt(e.target.getAttribute('data-prev'));
            prevStep(step);
        }
    });
}

function showStep(step) {
    // Sembunyikan semua step content
    document.querySelectorAll('.form-step').forEach(el => {
        el.classList.add('hidden');
    });
    
    // Tampilkan step yang dipilih
    const stepContent = document.getElementById(`step${step}-content`);
    if (stepContent) {
        stepContent.classList.remove('hidden');
    }
    
    // Update progress steps
    updateProgressSteps(step);
    
    currentStep = step;
}

function updateProgressSteps(activeStep) {
    // Reset semua step
    document.querySelectorAll('.progress-step').forEach((step, index) => {
        step.classList.remove('step-active', 'step-completed');
        
        if (index + 1 < activeStep) {
            step.classList.add('step-completed');
        } else if (index + 1 === activeStep) {
            step.classList.add('step-active');
        }
    });
}

function nextStep(current) {
    if (validateStep(current)) {
        if (current < totalSteps) {
            showStep(current + 1);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }
}

function prevStep(current) {
    if (current > 1) {
        showStep(current - 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

function validateStep(step) {
    const stepContent = document.getElementById(`step${step}-content`);
    const requiredFields = stepContent.querySelectorAll('[required]');
    let isValid = true;
    
    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            field.style.borderColor = 'var(--danger)';
            isValid = false;
            
            const errorMsg = field.parentElement.querySelector('.error-message') || 
                           document.createElement('div');
            errorMsg.className = 'error-message';
            errorMsg.style.color = 'var(--danger)';
            errorMsg.style.fontSize = '0.875rem';
            errorMsg.style.marginTop = '0.25rem';
            errorMsg.textContent = 'Field ini harus diisi';
            
            if (!field.parentElement.querySelector('.error-message')) {
                field.parentElement.appendChild(errorMsg);
            }
        } else {
            field.style.borderColor = '';
            const errorMsg = field.parentElement.querySelector('.error-message');
            if (errorMsg) {
                errorMsg.remove();
            }
        }
    });
    
    // Validasi khusus untuk step 1
    if (step === 1) {
        const usia = parseInt(document.getElementById('usia').value);
        const usiaKehamilan = parseInt(document.getElementById('usia_kehamilan').value);
        const tinggiBadan = parseFloat(document.getElementById('tinggi_badan').value);
        const beratSebelum = parseFloat(document.getElementById('berat_badan_sebelum').value);
        const beratSekarang = parseFloat(document.getElementById('berat_badan_sekarang').value);
        
        if (usia < 15 || usia > 50) {
            CareMomUtils.showAlert('Usia harus antara 15-50 tahun', 'error', 'alertContainer');
            isValid = false;
        }
        
        if (usiaKehamilan < 1 || usiaKehamilan > 42) {
            CareMomUtils.showAlert('Usia kehamilan harus antara 1-42 minggu', 'error', 'alertContainer');
            isValid = false;
        }
        
        if (beratSekarang < beratSebelum) {
            CareMomUtils.showAlert('Berat badan sekarang tidak boleh kurang dari berat sebelum hamil', 'warning', 'alertContainer');
        }
    }
    
    if (!isValid) {
        CareMomUtils.showAlert('Harap lengkapi semua field yang diperlukan', 'error', 'alertContainer');
    }
    
    return isValid;
}

function setupFormValidation() {
    // Real-time validation untuk number fields
    const numberFields = document.querySelectorAll('input[type="number"]');
    numberFields.forEach(field => {
        field.addEventListener('blur', function() {
            const min = parseFloat(this.getAttribute('min'));
            const max = parseFloat(this.getAttribute('max'));
            const value = parseFloat(this.value);
            
            if (value < min || value > max) {
                this.style.borderColor = 'var(--danger)';
                CareMomUtils.showAlert(`Nilai harus antara ${min} dan ${max}`, 'error', 'alertContainer');
            } else {
                this.style.borderColor = '';
            }
        });
    });
    
    // Handle form submission
     const form = document.getElementById('recommendationForm');
    const submitBtn = document.getElementById('submitBtn');
    
    if (form) {
        form.addEventListener('submit', async function(e) {
            e.preventDefault();
            console.log('🚀 Form recommendation submitted');
            
            if (!validateStep(currentStep)) {
                console.log('❌ Validation failed for step', currentStep);
                return;
            }
            
            // Kumpulkan semua data
            const formData = collectFormData();
            
            console.log('📦 Data collected:', formData);
            
            // Set loading state
            CareMomUtils.setButtonLoading(submitBtn, true);
            
            try {
                console.log('📤 Sending data to API...');
                
                const response = await fetch('/process_recommendation', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(formData)
                });

                console.log('📥 Response status:', response.status);
                
                // Cek content type untuk memastikan response adalah JSON
                const contentType = response.headers.get('content-type');
                if (!contentType || !contentType.includes('application/json')) {
                    // Jika bukan JSON, baca sebagai text untuk debug
                    const textResponse = await response.text();
                    console.error('❌ Non-JSON response:', textResponse.substring(0, 500));
                    throw new Error(`Server returned HTML instead of JSON. Status: ${response.status}`);
                }
                
                const data = await response.json();
                console.log('📥 Response data:', data);

                if (data.success) {
                    CareMomUtils.showAlert(
                        '✅ Rekomendasi berhasil dihasilkan! Mengalihkan ke hasil...', 
                        'success', 
                        'alertContainer'
                    );
                    
                    // Redirect ke result page setelah 2 detik
                    setTimeout(() => {
                        console.log('🔄 Redirecting to result page');
                        if (data.redirect_url) {
                            window.location.href = data.redirect_url;
                        } else {
                            window.location.href = '/result';
                        }
                    }, 2000);
                    
                } else {
                    console.error('❌ API Error:', data.message);
                    CareMomUtils.showAlert(
                        '❌ Gagal menghasilkan rekomendasi: ' + (data.message || 'Unknown error'), 
                        'error', 
                        'alertContainer'
                    );
                }
            } catch (error) {
                console.error('💥 Recommendation error:', error);
                
                if (error.message.includes('HTML instead of JSON')) {
                    // Server mengembalikan error page HTML
                    CareMomUtils.showAlert(
                        '🌐 Terjadi kesalahan server. Silakan refresh halaman dan coba lagi.', 
                        'error', 
                        'alertContainer'
                    );
                } else if (error.name === 'TypeError' && error.message.includes('Failed to fetch')) {
                    // Network error
                    CareMomUtils.showAlert(
                        '🌐 Gagal terhubung ke server. Periksa koneksi internet Anda.', 
                        'error', 
                        'alertContainer'
                    );
                } else {
                    // Other errors
                    CareMomUtils.showAlert(
                        '🌐 Terjadi kesalahan: ' + error.message, 
                        'error', 
                        'alertContainer'
                    );
                }
            } finally {
                CareMomUtils.setButtonLoading(submitBtn, false);
            }
        });
    } else {
        console.error('❌ Recommendation form not found!');
    }
}

function collectFormData() {
    // Collect checkbox values
    const riwayatPenyakit = Array.from(document.querySelectorAll('input[name="riwayat_penyakit[]"]:checked'))
        .map(cb => cb.value);
    
    const keluhan = Array.from(document.querySelectorAll('input[name="keluhan[]"]:checked'))
        .map(cb => cb.value);
    
    const alergiMakanan = document.querySelector('input[name="alergi_makanan"]:checked')?.value || 'tidak_ada';
    
    const kondisiKhusus = Array.from(document.querySelectorAll('input[name="kondisi_khusus[]"]:checked'))
        .map(cb => cb.value);
    
    // Remove "tidak_ada" if other options are selected
    if (kondisiKhusus.length > 1 && kondisiKhusus.includes('tidak_ada')) {
        kondisiKhusus.splice(kondisiKhusus.indexOf('tidak_ada'), 1);
    }
    
    return {
        nama_lengkap: document.getElementById('nama_lengkap').value,
        usia: parseInt(document.getElementById('usia').value),
        usia_kehamilan: parseInt(document.getElementById('usia_kehamilan').value),
        trimester: document.getElementById('trimester').value,
        tinggi_badan: parseFloat(document.getElementById('tinggi_badan').value),
        berat_badan_sebelum: parseFloat(document.getElementById('berat_badan_sebelum').value),
        berat_badan_sekarang: parseFloat(document.getElementById('berat_badan_sekarang').value),
        riwayat_kehamilan: document.getElementById('riwayat_kehamilan').value,
        riwayat_penyakit: riwayatPenyakit,
        keluhan: keluhan,
        alergi_makanan: alergiMakanan,
        alergi_suplemen: document.getElementById('alergi_suplemen').checked ? 1 : 0,
        kondisi_khusus: kondisiKhusus,
        frekuensi_makan: document.getElementById('frekuensi_makan').value,
        jenis_makanan_utama: document.getElementById('jenis_makanan_utama').value,
        asupan_protein: document.getElementById('asupan_protein').value,
        asupan_sayur_buah: document.getElementById('asupan_sayur_buah').value,
        asupan_susu: document.getElementById('asupan_susu').value,
        asupan_cairan: parseInt(document.getElementById('asupan_cairan').value)
    };
}

function setupAutoTrimester() {
    const usiaKehamilanInput = document.getElementById('usia_kehamilan');
    const trimesterSelect = document.getElementById('trimester');
    
    if (usiaKehamilanInput && trimesterSelect) {
        usiaKehamilanInput.addEventListener('change', function() {
            const usia = parseInt(this.value);
            let trimester = '';
            
            if (usia >= 1 && usia <= 12) trimester = '1';
            else if (usia >= 13 && usia <= 28) trimester = '2';
            else if (usia >= 29 && usia <= 42) trimester = '3';
            
            if (trimester && (!trimesterSelect.value || confirm('Ubah trimester berdasarkan usia kehamilan?'))) {
                trimesterSelect.value = trimester;
            }
        });
    }
}

// Global functions untuk button onclick
window.nextStep = nextStep;
window.prevStep = prevStep;