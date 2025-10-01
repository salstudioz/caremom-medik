# rules_improvement.py - Aturan Forward Chaining yang Lebih Akurat

def get_improved_forward_chaining_rules():
    """Return improved forward chaining rules dengan data AKG 2023 yang akurat"""
    
    rules = [
        # Rule dasar berdasarkan trimester
        {
            'kode_aturan': 'R001',
            'nama_aturan': 'Kebutuhan Dasar Trimester 1',
            'prioritas': 3,
            'kondisi': '{"trimester": "1"}',
            'aksi': '{"kalori_tambahan": 0, "protein_tambahan": 0, "suplemen": ["Asam Folat"]}',
            'status': 'active'
        },
        {
            'kode_aturan': 'R002', 
            'nama_aturan': 'Kebutuhan Dasar Trimester 2',
            'prioritas': 3,
            'kondisi': '{"trimester": "2"}',
            'aksi': '{"kalori_tambahan": 300, "protein_tambahan": 15, "suplemen": ["Asam Folat", "Zat Besi", "Kalsium"]}',
            'status': 'active'
        },
        {
            'kode_aturan': 'R003',
            'nama_aturan': 'Kebutuhan Dasar Trimester 3',
            'prioritas': 3,
            'kondisi': '{"trimester": "3"}',
            'aksi': '{"kalori_tambahan": 450, "protein_tambahan": 25, "suplemen": ["Asam Folat", "Zat Besi", "Kalsium", "Omega-3 (DHA)"]}',
            'status': 'active'
        },
        
        # Rule untuk kondisi khusus
        {
            'kode_aturan': 'R004',
            'nama_aturan': 'Anemia - Tambah Zat Besi',
            'prioritas': 2,
            'kondisi': '{"riwayat_penyakit": ["anemia"]}',
            'aksi': '{"suplemen_tambahan": ["Zat Besi"], "catatan": "Tingkatkan asupan zat besi untuk mengatasi anemia"}',
            'status': 'active'
        },
        {
            'kode_aturan': 'R005',
            'nama_aturan': 'Hipertensi - Batasi Garam',
            'prioritas': 2,
            'kondisi': '{"riwayat_penyakit": ["hipertensi"]}',
            'aksi': '{"catatan": "Batasi konsumsi garam dan makanan tinggi natrium"}',
            'status': 'active'
        },
        {
            'kode_aturan': 'R006',
            'nama_aturan': 'Diabetes Gestasional - Kontrol Gula',
            'prioritas': 2,
            'kondisi': '{"riwayat_penyakit": ["diabetes"]}',
            'aksi': '{"catatan": "Kontrol asupan gula dan karbohidrat, konsultasi dengan ahli gizi"}',
            'status': 'active'
        },
        
        # Rule untuk IMT
        {
            'kode_aturan': 'R007',
            'nama_aturan': 'Underweight - Tambah Kalori',
            'prioritas': 2,
            'kondisi': '{"imt": "<18.5"}',
            'aksi': '{"kalori_tambahan": 200, "catatan": "Tingkatkan asupan kalori untuk mencapai kenaikan berat badan yang optimal"}',
            'status': 'active'
        },
        {
            'kode_aturan': 'R008',
            'nama_aturan': 'Overweight - Monitor Berat Badan',
            'prioritas': 2,
            'kondisi': '{"imt": ">24.9"}',
            'aksi': '{"catatan": "Monitor kenaikan berat badan, fokus pada makanan padat nutrisi"}',
            'status': 'active'
        },
        
        # Rule untuk pola makan
        {
            'kode_aturan': 'R009',
            'nama_aturan': 'Asupan Protein Rendah',
            'prioritas': 1,
            'kondisi': '{"asupan_protein_harian": "rendah"}',
            'aksi': '{"protein_tambahan": 10, "catatan": "Tingkatkan konsumsi protein dari sumber hewani dan nabati"}',
            'status': 'active'
        },
        {
            'kode_aturan': 'R010',
            'nama_aturan': 'Asupan Cairan Kurang',
            'prioritas': 1,
            'kondisi': '{"asupan_cairan": "<8"}',
            'aksi': '{"catatan": "Tingkatkan asupan cairan minimal 10-12 gelas per hari"}',
            'status': 'active'
        },
        {
            'kode_aturan': 'R011',
            'nama_aturan': 'Asupan Sayur Buah Kurang',
            'prioritas': 1,
            'kondisi': '{"asupan_sayur_buah": "kurang"}',
            'aksi': '{"catatan": "Tingkatkan konsumsi sayur dan buah minimal 5 porsi per hari"}',
            'status': 'active'
        },
        
        # Rule untuk keluhan umum
        {
            'kode_aturan': 'R012',
            'nama_aturan': 'Morning Sickness - Makan Sedikit-sedikit',
            'prioritas': 1,
            'kondisi': '{"keluhan": ["mual", "muntah"]}',
            'aksi': '{"catatan": "Makan dalam porsi kecil tapi sering, hindari makanan berlemak"}',
            'status': 'active'
        },
        {
            'kode_aturan': 'R013',
            'nama_aturan': 'Sembelit - Tingkatkan Serat',
            'prioritas': 1,
            'kondisi': '{"keluhan": ["sembelit"]}',
            'aksi': '{"catatan": "Tingkatkan asupan serat dan cairan untuk mengatasi sembelit"}',
            'status': 'active'
        },
        {
            'kode_aturan': 'R014',
            'nama_aturan': 'Heartburn - Hindari Makanan Pemicu',
            'prioritas': 1,
            'kondisi': '{"keluhan": ["heartburn", "maag"]}',
            'aksi': '{"catatan": "Hindari makanan pedas, asam, dan berlemak untuk mengurangi heartburn"}',
            'status': 'active'
        }
    ]
    
    return rules

def get_akg_2023_standards():
    """Return standar AKG 2023 untuk ibu hamil"""
    
    standards = {
        '1': {  # Trimester 1
            'kalori': 2200,
            'protein': 67,
            'karbohidrat': 340,
            'lemak': 67,
            'zat_besi': 27,
            'kalsium': 1300,
            'asam_folat': 600,
            'vitamin_d': 600
        },
        '2': {  # Trimester 2
            'kalori': 2500,
            'protein': 82,
            'karbohidrat': 380,
            'lemak': 72,
            'zat_besi': 27,
            'kalsium': 1300,
            'asam_folat': 600,
            'vitamin_d': 600
        },
        '3': {  # Trimester 3
            'kalori': 2650,
            'protein': 92,
            'karbohidrat': 410,
            'lemak': 77,
            'zat_besi': 27,
            'kalsium': 1300,
            'asam_folat': 600,
            'vitamin_d': 600
        }
    }
    
    return standards

def get_basic_supplements():
    """Return data master suplemen dasar"""
    
    supplements = [
        {
            'nama_suplemen': 'Asam Folat',
            'jenis': 'vitamin',
            'dosis_rekomendasi': '400-600 mcg/hari',
            'manfaat': 'Mencegah neural tube defects pada janin',
            'kontraindikasi': 'Dosis tinggi dapat menyembunyikan defisiensi B12',
            'status': 'active'
        },
        {
            'nama_suplemen': 'Zat Besi',
            'jenis': 'mineral', 
            'dosis_rekomendasi': '27-30 mg/hari',
            'manfaat': 'Mencegah anemia, mendukung pertumbuhan janin',
            'kontraindikasi': 'Dapat menyebabkan konstipasi, konsumsi dengan vitamin C',
            'status': 'active'
        },
        {
            'nama_suplemen': 'Kalsium',
            'jenis': 'mineral',
            'dosis_rekomendasi': '1000-1300 mg/hari',
            'manfaat': 'Pembentukan tulang dan gigi janin',
            'kontraindikasi': 'Dosis tinggi dapat mengganggu penyerapan zat besi',
            'status': 'active'
        },
        {
            'nama_suplemen': 'Omega-3 (DHA)',
            'jenis': 'asam_lemak',
            'dosis_rekomendasi': '200-300 mg/hari',
            'manfaat': 'Perkembangan otak dan mata janin',
            'kontraindikasi': 'Kualitas harus terjamin, hindari merkuri',
            'status': 'active'
        },
        {
            'nama_suplemen': 'Vitamin D',
            'jenis': 'vitamin',
            'dosis_rekomendasi': '600 IU/hari',
            'manfaat': 'Penyerapan kalsium, kesehatan tulang',
            'kontraindikasi': 'Dosis tinggi dapat menyebabkan toksisitas',
            'status': 'active'
        }
    ]
    
    return supplements  