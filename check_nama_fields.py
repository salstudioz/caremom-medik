import re

def check_files():
    files_to_check = [
        'app.py',
        'templates/dashboard.html', 
        'templates/result.html',
        'templates/getrecommendation.html',
        'static/js/getrecommendation.js'
    ]
    
    for file_path in files_to_check:
        print(f"\n🔍 Checking {file_path}...")
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
                
            # Cari pattern yang bermasalah
            patterns = [
                (r'\.nama_lengkap', 'Menggunakan .nama_lengkap (harusnya .nama)'),
                (r'd\.nama_lengkap', 'Menggunakan d.nama_lengkap di JOIN query'),
                (r'user_profile\.nama_lengkap', 'Menggunakan user_profile.nama_lengkap di template'),
                (r'rec\.nama_lengkap', 'Menggunakan rec.nama_lengkap di template'),
            ]
            
            issues_found = False
            for pattern, message in patterns:
                matches = re.findall(pattern, content)
                if matches:
                    print(f"   ❌ {message}: {len(matches)} ditemukan")
                    issues_found = True
            
            if not issues_found:
                print("   ✅ Tidak ada masalah ditemukan")
                
        except FileNotFoundError:
            print(f"   ⚠️  File tidak ditemukan: {file_path}")
        except Exception as e:
            print(f"   ❌ Error membaca file: {e}")

if __name__ == "__main__":
    check_files()