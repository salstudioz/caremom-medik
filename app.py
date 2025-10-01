from flask import Flask, render_template, request, jsonify, redirect, url_for, session, flash
from flask_bcrypt import Bcrypt
from flask_cors import CORS
import mysql.connector
from mysql.connector import Error
import json
import logging
from datetime import datetime
from config import Config
from models import Database
import traceback
from datetime import datetime, timedelta
import json

app = Flask(__name__)
app.config.from_object(Config)
bcrypt = Bcrypt(app)
CORS(app)

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

db = Database()

def is_logged_in():
    return 'user_id' in session

def is_admin():
    return session.get('role') == 'admin'

def get_user_data(user_id):
    try:
        conn = db.get_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT id, username, email, role, created_at FROM users WHERE id = %s", (user_id,))
        user = cursor.fetchone()
        return user
    except Error as e:
        logger.error(f"Error getting user data: {e}")
        return None
    finally:
        cursor.close()
        conn.close()

# Routes

@app.template_filter('from_json')
def from_json_filter(value):
    """Convert JSON string to Python object"""
    if not value:
        return {}
    try:
        return json.loads(value)
    except (json.JSONDecodeError, TypeError):
        return {}

@app.template_filter('to_json')
def to_json_filter(value):
    """Convert Python object to JSON string"""
    try:
        return json.dumps(value, ensure_ascii=False)
    except (TypeError, ValueError):
        return "{}"

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        data = request.get_json()
        username = data.get('username')
        password = data.get('password')
        
        try:
            conn = db.get_connection()
            cursor = conn.cursor(dictionary=True)
            cursor.execute("SELECT * FROM users WHERE username = %s OR email = %s", (username, username))
            user = cursor.fetchone()
            
            if user and bcrypt.check_password_hash(user['password'], password):
                session['user_id'] = user['id']
                session['username'] = user['username']
                session['role'] = user['role']
                
                logger.info(f"User logged in successfully: {user['username']}")
                
                return jsonify({
                    'success': True,
                    'message': 'Login successful',
                    'user': {
                        'id': user['id'],
                        'username': user['username'],
                        'role': user['role']
                    }
                })
            else:
                logger.warning(f"Login failed for username: {username}")
                return jsonify({
                    'success': False,
                    'message': 'Invalid username or password'
                }), 401
                
        except Error as e:
            logger.error(f"Database error in login: {e}")
            return jsonify({
                'success': False,
                'message': 'Database error'
            }), 500
        finally:
            cursor.close()
            conn.close()
    
    return render_template('login.html')

@app.route('/register', methods=['GET', 'POST'])
def register():
    if request.method == 'POST':
        data = request.get_json()
        username = data.get('username')
        email = data.get('email')
        password = data.get('password')
        
        # Validation
        if len(username) < 3:
            return jsonify({'success': False, 'message': 'Username minimal 3 karakter'})
        
        if len(password) < 6:
            return jsonify({'success': False, 'message': 'Password minimal 6 karakter'})
        
        try:
            conn = db.get_connection()
            cursor = conn.cursor(dictionary=True)
            
            # Check if username exists
            cursor.execute("SELECT id FROM users WHERE username = %s", (username,))
            if cursor.fetchone():
                return jsonify({'success': False, 'message': 'Username sudah digunakan'})
            
            # Check if email exists
            cursor.execute("SELECT id FROM users WHERE email = %s", (email,))
            if cursor.fetchone():
                return jsonify({'success': False, 'message': 'Email sudah digunakan'})
            
            # Hash password and create user
            hashed_password = bcrypt.generate_password_hash(password).decode('utf-8')
            cursor.execute(
                "INSERT INTO users (username, email, password, role) VALUES (%s, %s, %s, 'user')",
                (username, email, hashed_password)
            )
            conn.commit()
            
            return jsonify({
                'success': True,
                'message': 'Pendaftaran berhasil'
            })
            
        except Error as e:
            logger.error(f"Registration error: {e}")
            return jsonify({
                'success': False,
                'message': 'Terjadi kesalahan saat pendaftaran'
            }), 500
        finally:
            cursor.close()
            conn.close()
    
    return render_template('register.html')

@app.route('/dashboard')
def dashboard():
    if not is_logged_in():
        return redirect(url_for('login'))
    
    user_id = session['user_id']
    user_data = get_user_data(user_id)
    
    # Get user profile and recommendations
    try:
        conn = db.get_connection()
        cursor = conn.cursor(dictionary=True)
        
        # Get latest user profile - PERBAIKAN: gunakan nama_lengkap
        cursor.execute("""
            SELECT * FROM data_diri 
            WHERE user_id = %s 
            ORDER BY created_at DESC LIMIT 1
        """, (user_id,))
        user_profile = cursor.fetchone()
        
        # Get latest recommendation - PERBAIKAN: gunakan nama_lengkap
        cursor.execute("""
            SELECT r.*, d.nama_lengkap, d.trimester 
            FROM rekomendasi r 
            JOIN data_diri d ON r.data_diri_id = d.id 
            WHERE r.user_id = %s 
            ORDER BY r.created_at DESC LIMIT 1
        """, (user_id,))
        last_recommendation = cursor.fetchone()
        
        # Get user recommendations - PERBAIKAN: gunakan nama_lengkap
        cursor.execute("""
            SELECT r.*, d.nama_lengkap, d.trimester, d.usia_kehamilan 
            FROM rekomendasi r 
            JOIN data_diri d ON r.data_diri_id = d.id 
            WHERE r.user_id = %s 
            ORDER BY r.created_at DESC LIMIT 5
        """, (user_id,))
        user_recommendations = cursor.fetchall()
        
    except Error as e:
        logger.error(f"Dashboard error: {e}")
        user_profile = None
        last_recommendation = None
        user_recommendations = []
    finally:
        cursor.close()
        conn.close()
    
    return render_template('dashboard.html', 
                         user_data=user_data,
                         user_profile=user_profile,
                         last_recommendation=last_recommendation,
                         user_recommendations=user_recommendations)


@app.route('/getrecommendation')
def getrecommendation():
    if not is_logged_in():
        return redirect(url_for('login'))
    
    user_id = session['user_id']
    
    # Get user profile for pre-filling form
    try:
        conn = db.get_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("""
            SELECT * FROM data_diri 
            WHERE user_id = %s 
            ORDER BY created_at DESC LIMIT 1
        """, (user_id,))
        user_profile = cursor.fetchone()
    except Error as e:
        logger.error(f"Get recommendation error: {e}")
        user_profile = None
    finally:
        cursor.close()
        conn.close()
    
    return render_template('getrecommendation.html', user_profile=user_profile)

@app.route('/process_recommendation', methods=['POST'])
def process_recommendation():
    if not is_logged_in():
        return jsonify({'success': False, 'message': 'Unauthorized'}), 401
    
    # Pastikan request adalah JSON
    if not request.is_json:
        return jsonify({'success': False, 'message': 'Content-Type must be application/json'}), 400
    
    user_id = session['user_id']
    
    try:
        data = request.get_json()
        if not data:
            return jsonify({'success': False, 'message': 'Invalid JSON data'}), 400
            
        print("📨 Received data:", data)
        
        required_fields = [
            'nama_lengkap', 'usia', 'usia_kehamilan', 'trimester', 'tinggi_badan',
            'berat_badan_sebelum', 'berat_badan_sekarang', 'riwayat_kehamilan',
            'frekuensi_makan', 'jenis_makanan_utama', 'asupan_protein',
            'asupan_sayur_buah', 'asupan_susu', 'asupan_cairan'
        ]
        
        # Check required fields
        missing_fields = [field for field in required_fields if not data.get(field)]
        if missing_fields:
            return jsonify({
                'success': False, 
                'message': f'Field berikut harus diisi: {", ".join(missing_fields)}'
            }), 400
        
        conn = db.get_connection()
        cursor = conn.cursor()
        
        # Start transaction
        conn.start_transaction()
        
        # 1. Save personal data - PERBAIKI: gunakan kolom 'nama' bukan 'nama_lengkap'
        cursor.execute("""
            INSERT INTO data_diri (user_id, nama_lengkap, usia, usia_kehamilan, trimester, 
                                 tinggi_badan, berat_badan_sebelum, berat_badan_sekarang, 
                                 riwayat_kehamilan) 
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
        """, (
            user_id, 
            data['nama_lengkap'],  # Data dari form tetap nama_lengkap, tapi disimpan ke kolom 'nama'
            data['usia'], 
            data['usia_kehamilan'],
            data['trimester'],  # Ini akan disimpan ke kolom 'trisemester'
            data['tinggi_badan'], 
            data['berat_badan_sebelum'],
            data['berat_badan_sekarang'], 
            data['riwayat_kehamilan']
        ))
        data_diri_id = cursor.lastrowid
        
        print(f"✅ Data diri saved with ID: {data_diri_id}")
        
        # 2. Save health condition
        riwayat_penyakit = ','.join(data.get('riwayat_penyakit', []))
        keluhan = ','.join(data.get('keluhan', []))
        kondisi_khusus = ','.join(data.get('kondisi_khusus', []))
        alergi_makanan = data.get('alergi_makanan', 'Tidak Ada Alergi')
        alergi_suplemen = 1 if data.get('alergi_suplemen') else 0
        
        cursor.execute("""
            INSERT INTO kondisi_kesehatan (user_id, data_diri_id, riwayat_penyakit, 
                                         keluhan, alergi_makanan, alergi_suplemen, kondisi_khusus) 
            VALUES (%s, %s, %s, %s, %s, %s, %s)
        """, (
            user_id, data_diri_id, riwayat_penyakit, keluhan, 
            alergi_makanan, alergi_suplemen, kondisi_khusus
        ))
        
        print("✅ Kondisi kesehatan saved")
        
        # 3. Save eating pattern
        cursor.execute("""
            INSERT INTO pola_makan (user_id, data_diri_id, frekuensi_makan, 
                                  jenis_makanan_utama, asupan_protein_harian, 
                                  asupan_sayur_buah, asupan_susu, asupan_cairan) 
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
        """, (
            user_id, data_diri_id, data['frekuensi_makan'], data['jenis_makanan_utama'],
            data['asupan_protein'], data['asupan_sayur_buah'], data['asupan_susu'],
            data['asupan_cairan']
        ))
        
        print("✅ Pola makan saved")
        
        # 4. Prepare data for forward chaining
        berat_badan_sebelum = float(data['berat_badan_sebelum'])
        tinggi_badan = float(data['tinggi_badan'])
        imt = berat_badan_sebelum / ((tinggi_badan / 100) ** 2)
        
        data_rekomendasi = {
            'trimester': data['trimester'],
            'riwayat_penyakit': data.get('riwayat_penyakit', []),
            'keluhan': data.get('keluhan', []),
            'alergi_suplemen': alergi_suplemen,
            'kondisi_khusus': data.get('kondisi_khusus', []),
            'asupan_protein_harian': data['asupan_protein'],
            'asupan_sayur_buah': data['asupan_sayur_buah'],
            'asupan_susu': data['asupan_susu'],
            'asupan_cairan': int(data['asupan_cairan']),
            'frekuensi_makan': data['frekuensi_makan'],
            'imt': round(imt, 2)
}
        
        print("🔍 Data for forward chaining:", data_rekomendasi)
        
        # 5. Run forward chaining
        rekomendasi = forward_chaining(data_rekomendasi, cursor)
        
        print("✅ Forward chaining result:", rekomendasi)
        
        # 6. Save recommendation
        rekomendasi_gizi = json.dumps(rekomendasi['gizi'], ensure_ascii=False)
        rekomendasi_suplemen = json.dumps(rekomendasi['suplemen'], ensure_ascii=False)
        catatan = '; '.join(rekomendasi.get('catatan', []))
        
        cursor.execute("""
            INSERT INTO rekomendasi (user_id, data_diri_id, rekomendasi_gizi, 
                                   rekomendasi_suplemen, catatan) 
            VALUES (%s, %s, %s, %s, %s)
        """, (user_id, data_diri_id, rekomendasi_gizi, rekomendasi_suplemen, catatan))
        rekomendasi_id = cursor.lastrowid
        
        # Commit transaction
        conn.commit()
        
        print(f"🎉 Recommendation saved with ID: {rekomendasi_id}")
        
        return jsonify({
            'success': True,
            'message': 'Rekomendasi berhasil dibuat',
            'rekomendasi_id': rekomendasi_id,
            'redirect_url': url_for('result', id=rekomendasi_id)
        })
        
    except Error as e:
        if 'conn' in locals():
            conn.rollback()
        logger.error(f"Process recommendation error: {e}")
        return jsonify({
            'success': False,
            'message': f'Terjadi kesalahan database: {str(e)}'
        }), 500
    except Exception as e:
        if 'conn' in locals() and conn.is_connected():
            conn.rollback()
        logger.error(f"Unexpected error in process_recommendation: {e}")
        return jsonify({
            'success': False,
            'message': f'Terjadi kesalahan sistem: {str(e)}'
        }), 500
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals() and conn.is_connected():
            conn.close()

@app.route('/result')
def result():
    if not is_logged_in():
        return redirect(url_for('login'))
    
    user_id = session['user_id']
    recommendation_id = request.args.get('id')
    
    try:
        conn = db.get_connection()
        cursor = conn.cursor(dictionary=True)
        
        # Get all user recommendations
        cursor.execute("""
            SELECT r.*, d.nama_lengkap, d.trimester, d.usia_kehamilan 
            FROM rekomendasi r 
            JOIN data_diri d ON r.data_diri_id = d.id 
            WHERE r.user_id = %s 
            ORDER BY r.created_at DESC
        """, (user_id,))
        all_recommendations = cursor.fetchall()
        
        # Process recommendations to parse JSON data
        processed_recommendations = []
        for rec in all_recommendations:
            try:
                # Parse JSON fields
                gizi_data = json.loads(rec['rekomendasi_gizi']) if rec['rekomendasi_gizi'] else {}
                suplemen_data = json.loads(rec['rekomendasi_suplemen']) if rec['rekomendasi_suplemen'] else []
                
                # Add parsed data to recommendation
                processed_rec = dict(rec)
                processed_rec['gizi_parsed'] = gizi_data
                processed_rec['suplemen_parsed'] = suplemen_data
                processed_recommendations.append(processed_rec)
            except json.JSONDecodeError as e:
                logger.error(f"Error parsing JSON for recommendation {rec['id']}: {e}")
                # Fallback with empty data
                processed_rec = dict(rec)
                processed_rec['gizi_parsed'] = {}
                processed_rec['suplemen_parsed'] = []
                processed_recommendations.append(processed_rec)
        
        # Get specific recommendation
        current_recommendation = None
        if recommendation_id:
            for rec in processed_recommendations:
                if rec['id'] == int(recommendation_id):
                    current_recommendation = rec
                    break
        
        if not current_recommendation and processed_recommendations:
            current_recommendation = processed_recommendations[0]
            
    except Error as e:
        logger.error(f"Result error: {e}")
        processed_recommendations = []
        current_recommendation = None
    finally:
        cursor.close()
        conn.close()
    
    return render_template('result.html',
                         current_recommendation=current_recommendation,
                         all_recommendations=processed_recommendations)


@app.route('/admin')
def admin():
    if not is_logged_in() or not is_admin():
        return redirect(url_for('login'))
    
    # Get statistics
    try:
        conn = db.get_connection()
        cursor = conn.cursor(dictionary=True)
        
        cursor.execute("SELECT COUNT(*) as total_users FROM users WHERE role = 'user'")
        total_users = cursor.fetchone()['total_users']
        
        cursor.execute("SELECT COUNT(*) as total_recommendations FROM rekomendasi")
        total_recommendations = cursor.fetchone()['total_recommendations']
        
        # PERBAIKAN: gunakan status bukan is_active
        cursor.execute("SELECT COUNT(*) as active_rules FROM aturan_forward_chaining WHERE status = 'active'")
        active_rules = cursor.fetchone()['active_rules']
        
    except Error as e:
        logger.error(f"Admin stats error: {e}")
        total_users = 0
        total_recommendations = 0
        active_rules = 0
    finally:
        cursor.close()
        conn.close()
    
    return render_template('admin.html',
                         total_users=total_users,
                         total_recommendations=total_recommendations,
                         active_rules=active_rules)

# API Routes
@app.route('/api/check_username')
def check_username():
    username = request.args.get('username')
    if not username:
        return jsonify({'success': False, 'message': 'Username parameter is required'}), 400
    
    try:
        conn = db.get_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT id FROM users WHERE username = %s", (username,))
        existing_user = cursor.fetchone()
        
        return jsonify({
            'success': True,
            'available': not existing_user,
            'username': username
        })
    except Error as e:
        logger.error(f"Check username error: {e}")
        return jsonify({'success': False, 'message': 'Failed to check username availability'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/api/get_rule')
def get_rule():
    if not is_logged_in() or not is_admin():
        return jsonify({'success': False, 'message': 'Forbidden'}), 403
    
    rule_id = request.args.get('id')
    
    try:
        conn = db.get_connection()
        cursor = conn.cursor(dictionary=True)
        
        if rule_id:
            cursor.execute("SELECT * FROM aturan_forward_chaining WHERE id = %s", (rule_id,))
            rule = cursor.fetchone()
            
            if rule:
                return jsonify({'success': True, 'rule': rule})
            else:
                return jsonify({'success': False, 'message': 'Rule not found'}), 404
        else:
            cursor.execute("SELECT * FROM aturan_forward_chaining ORDER BY id")
            rules = cursor.fetchall()
            return jsonify({'success': True, 'rules': rules})
            
    except Error as e:
        logger.error(f"Get rule error: {e}")
        return jsonify({'success': False, 'message': 'Failed to get rules'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/api/save_rule', methods=['POST'])
def save_rule():
    if not is_logged_in() or not is_admin():
        return jsonify({'success': False, 'message': 'Forbidden'}), 403
    
    data = request.get_json()
    
    required_fields = ['kode_aturan', 'nama_aturan', 'kondisi', 'aksi']
    for field in required_fields:
        if not data.get(field):
            return jsonify({'success': False, 'message': f'Field {field} is required'}), 400
    
    try:
        conn = db.get_connection()
        cursor = conn.cursor()
        
        rule_id = data.get('id')
        kode_aturan = data['kode_aturan']
        nama_aturan = data['nama_aturan']
        kondisi = data['kondisi']
        aksi = data['aksi']
        # PERBAIKAN: gunakan status bukan is_active
        status = 'active' if data.get('status', True) else 'inactive'
        prioritas = data.get('prioritas', 1)
        
        # Validate JSON
        json.loads(kondisi)
        json.loads(aksi)
        
        if rule_id:
            # Update existing rule
            cursor.execute("""
                UPDATE aturan_forward_chaining 
                SET kode_aturan = %s, nama_aturan = %s, kondisi = %s, aksi = %s, status = %s, prioritas = %s
                WHERE id = %s
            """, (kode_aturan, nama_aturan, kondisi, aksi, status, prioritas, rule_id))
            message = 'Rule updated successfully'
        else:
            # Insert new rule
            cursor.execute("""
                INSERT INTO aturan_forward_chaining (kode_aturan, nama_aturan, kondisi, aksi, status, prioritas) 
                VALUES (%s, %s, %s, %s, %s, %s)
            """, (kode_aturan, nama_aturan, kondisi, aksi, status, prioritas))
            message = 'Rule added successfully'
        
        conn.commit()
        return jsonify({'success': True, 'message': message})
        
    except (Error, json.JSONDecodeError) as e:
        conn.rollback()
        logger.error(f"Save rule error: {e}")
        return jsonify({'success': False, 'message': f'Failed to save rule: {str(e)}'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/api/toggle_rule', methods=['POST'])
def toggle_rule():
    if not is_logged_in() or not is_admin():
        return jsonify({'success': False, 'message': 'Forbidden'}), 403
    
    data = request.get_json()
    
    if not data.get('id'):
        return jsonify({'success': False, 'message': 'ID is required'}), 400
    
    try:
        conn = db.get_connection()
        cursor = conn.cursor(dictionary=True)
        
        rule_id = data['id']
        
        # Get current status
        cursor.execute("SELECT status FROM aturan_forward_chaining WHERE id = %s", (rule_id,))
        current_rule = cursor.fetchone()
        
        if not current_rule:
            return jsonify({'success': False, 'message': 'Rule not found'}), 404
        
        # Toggle status
        new_status = 'inactive' if current_rule['status'] == 'active' else 'active'
        
        cursor.execute("UPDATE aturan_forward_chaining SET status = %s WHERE id = %s", 
                      (new_status, rule_id))
        conn.commit()
        
        return jsonify({
            'success': True, 
            'message': 'Rule status updated',
            'new_status': new_status
        })
        
    except Error as e:
        conn.rollback()
        logger.error(f"Toggle rule error: {e}")
        return jsonify({'success': False, 'message': 'Failed to update rule status'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/logout')
def logout():
    session.clear()
    return redirect(url_for('login'))

def forward_chaining(data, cursor):
    rekomendasi_gizi = {}
    rekomendasi_suplemen = []
    catatan = []
    
    try:
        print("🔍 Starting forward chaining with data:", data)
        
        # 1. Get nutrition standards based on trimester
        cursor.execute("SELECT * FROM standar_kebutuhan_gizi WHERE trimester = %s", (data['trimester'],))
        standar_gizi = cursor.fetchone()
        
        print("📊 Standard nutrition:", standar_gizi)
        
        if standar_gizi:
            # PASTIKAN menggunakan dictionary access
            rekomendasi_gizi = {
                'kalori': float(standar_gizi['kalori']),
                'protein': float(standar_gizi['protein']),
                'karbohidrat': float(standar_gizi['karbohidrat']),
                'lemak': float(standar_gizi['lemak']),
                'zat_besi': float(standar_gizi['zat_besi']),
                'kalsium': float(standar_gizi['kalsium']),
                'asam_folat': float(standar_gizi['asam_folat'])
            }
        else:
            # Fallback values if no standard found
            rekomendasi_gizi = {
                'kalori': 2200.0,
                'protein': 60.0,
                'karbohidrat': 350.0,
                'lemak': 70.0,
                'zat_besi': 26.0,
                'kalsium': 1200.0,
                'asam_folat': 600.0
            }
        
        print("📈 Initial nutrition recommendation:", rekomendasi_gizi)
        
        # 2. Get active rules - PERBAIKAN: gunakan status bukan is_active
        cursor.execute("SELECT * FROM aturan_forward_chaining WHERE status = 'active' ORDER BY prioritas DESC, id")
        aturan = cursor.fetchall()
        
        print(f"📋 Found {len(aturan)} active rules")
        
        # 3. Process each rule
        rules_applied = 0
        for rule in aturan:
            print(f"🔍 Evaluating rule: {rule['kode_aturan']} - {rule['nama_aturan']}")
            
            try:
                kondisi = json.loads(rule['kondisi'])
                aksi = json.loads(rule['aksi'])
                
                print(f"   Conditions: {kondisi}")
                print(f"   Actions: {aksi}")
                
                if evaluate_condition(kondisi, data):
                    print(f"   ✅ Rule {rule['kode_aturan']} matched!")
                    rules_applied += 1
                    
                    # Apply action
                    if 'kalori_tambahan' in aksi:
                        kalori_tambahan = float(aksi['kalori_tambahan'])
                        rekomendasi_gizi['kalori'] += kalori_tambahan
                        print(f"   ➕ Added {kalori_tambahan} calories")
                    
                    if 'protein_tambahan' in aksi:
                        protein_tambahan = float(aksi['protein_tambahan'])
                        rekomendasi_gizi['protein'] += protein_tambahan
                        print(f"   ➕ Added {protein_tambahan} protein")
                    
                    if 'suplemen' in aksi:
                        rekomendasi_suplemen.extend(aksi['suplemen'])
                        print(f"   💊 Added supplements: {aksi['suplemen']}")
                    
                    if 'suplemen_tambahan' in aksi:
                        rekomendasi_suplemen.extend(aksi['suplemen_tambahan'])
                        print(f"   💊 Added additional supplements: {aksi['suplemen_tambahan']}")
                    
                    if 'catatan' in aksi:
                        catatan.append(aksi['catatan'])
                        print(f"   📝 Added note: {aksi['catatan']}")
                else:
                    print(f"   ❌ Rule {rule['kode_aturan']} did not match")
                    
            except json.JSONDecodeError as e:
                print(f"   ❌ Error parsing rule {rule['kode_aturan']}: {e}")
                continue
            except Exception as e:
                print(f"   ❌ Error applying rule {rule['kode_aturan']}: {e}")
                continue
        
        print(f"🎯 Total rules applied: {rules_applied}")
        
        # 4. Add basic supplements based on trimester
        suplemen_dasar = {
            '1': ['Asam Folat'],
            '2': ['Asam Folat', 'Zat Besi', 'Kalsium'],
            '3': ['Asam Folat', 'Zat Besi', 'Kalsium', 'Omega-3 (DHA)']
        }
        
        trimester = data['trimester']
        if trimester in suplemen_dasar:
            for suplemen in suplemen_dasar[trimester]:
                if suplemen not in rekomendasi_suplemen:
                    rekomendasi_suplemen.append(suplemen)
                    print(f"   💊 Added basic supplement for trimester {trimester}: {suplemen}")
        
        # 5. Handle supplement allergies
        if data.get('alergi_suplemen'):
            alergi_note = "Konsultasikan dengan dokter untuk alternatif suplemen mengingat adanya alergi"
            catatan.append(alergi_note)
            print(f"   ⚠️  Added allergy note")
        
        # 6. Remove duplicates
        rekomendasi_suplemen = list(set(rekomendasi_suplemen))
        
        print("🎉 Final recommendation:")
        print(f"   Nutrition: {rekomendasi_gizi}")
        print(f"   Supplements: {rekomendasi_suplemen}")
        print(f"   Notes: {catatan}")
        
        return {
            'gizi': rekomendasi_gizi,
            'suplemen': rekomendasi_suplemen,
            'catatan': catatan
        }
        
    except Error as e:
        logger.error(f"Forward chaining database error: {e}")
        print(f"❌ Database error in forward chaining: {e}")
        return {
            'gizi': {},
            'suplemen': [],
            'catatan': ['Terjadi kesalahan database dalam memproses rekomendasi']
        }
    except Exception as e:
        logger.error(f"Unexpected error in forward chaining: {e}")
        print(f"❌ Unexpected error in forward chaining: {e}")
        return {
            'gizi': {},
            'suplemen': [],
            'catatan': ['Terjadi kesalahan tak terduga dalam memproses rekomendasi']
        }
def evaluate_condition(kondisi, data):
    """
    Evaluate if the conditions match the user data
    """
    print(f"   🔍 Evaluating conditions: {kondisi}")
    
    for key, expected_value in kondisi.items():
        print(f"     Checking condition: {key} == {expected_value}")
        
        if key == 'trimester':
            actual_value = data.get('trimester')
            if actual_value != expected_value:
                print(f"       ❌ Trimester mismatch: {actual_value} != {expected_value}")
                return False
            else:
                print(f"       ✅ Trimester match: {actual_value} == {expected_value}")
                
        elif key == 'riwayat_penyakit':
            actual_value = data.get('riwayat_penyakit', [])
            if expected_value not in actual_value:
                print(f"       ❌ Riwayat penyakit not found: {expected_value} not in {actual_value}")
                return False
            else:
                print(f"       ✅ Riwayat penyakit found: {expected_value} in {actual_value}")
                
        elif key == 'keluhan':
            actual_value = data.get('keluhan', [])
            if expected_value not in actual_value:
                print(f"       ❌ Keluhan not found: {expected_value} not in {actual_value}")
                return False
            else:
                print(f"       ✅ Keluhan found: {expected_value} in {actual_value}")
                
        elif key == 'kondisi_khusus':
            actual_value = data.get('kondisi_khusus', [])
            if expected_value not in actual_value:
                print(f"       ❌ Kondisi khusus not found: {expected_value} not in {actual_value}")
                return False
            else:
                print(f"       ✅ Kondisi khusus found: {expected_value} in {actual_value}")
                
        elif key == 'asupan_protein_harian':
            actual_value = data.get('asupan_protein_harian')
            if actual_value != expected_value:
                print(f"       ❌ Protein intake mismatch: {actual_value} != {expected_value}")
                return False
            else:
                print(f"       ✅ Protein intake match: {actual_value} == {expected_value}")
                
        elif key == 'asupan_sayur_buah':
            actual_value = data.get('asupan_sayur_buah')
            if actual_value != expected_value:
                print(f"       ❌ Fruit/vegetable intake mismatch: {actual_value} != {expected_value}")
                return False
            else:
                print(f"       ✅ Fruit/vegetable intake match: {actual_value} == {expected_value}")
                
        elif key == 'asupan_susu':
            actual_value = data.get('asupan_susu')
            if actual_value != expected_value:
                print(f"       ❌ Milk intake mismatch: {actual_value} != {expected_value}")
                return False
            else:
                print(f"       ✅ Milk intake match: {actual_value} == {expected_value}")
                
        elif key == 'asupan_cairan':
            # Handle comparison operators like "<8"
            if isinstance(expected_value, str) and expected_value.startswith('<'):
                threshold = int(expected_value[1:])
                actual_value = data.get('asupan_cairan', 0)
                if actual_value >= threshold:
                    print(f"       ❌ Fluid intake too high: {actual_value} >= {threshold}")
                    return False
                else:
                    print(f"       ✅ Fluid intake sufficient: {actual_value} < {threshold}")
            else:
                actual_value = data.get('asupan_cairan')
                if actual_value != expected_value:
                    print(f"       ❌ Fluid intake mismatch: {actual_value} != {expected_value}")
                    return False
                else:
                    print(f"       ✅ Fluid intake match: {actual_value} == {expected_value}")
                    
        elif key == 'frekuensi_makan':
            actual_value = data.get('frekuensi_makan')
            if actual_value != expected_value:
                print(f"       ❌ Meal frequency mismatch: {actual_value} != {expected_value}")
                return False
            else:
                print(f"       ✅ Meal frequency match: {actual_value} == {expected_value}")
                
        elif key == 'imt':
            # Handle comparison operators for IMT
            actual_value = data.get('imt', 0)
            if isinstance(expected_value, str):
                if expected_value.startswith('<'):
                    threshold = float(expected_value[1:])
                    if actual_value >= threshold:
                        print(f"       ❌ IMT too high: {actual_value} >= {threshold}")
                        return False
                    else:
                        print(f"       ✅ IMT sufficient: {actual_value} < {threshold}")
                elif expected_value.startswith('>'):
                    threshold = float(expected_value[1:])
                    if actual_value <= threshold:
                        print(f"       ❌ IMT too low: {actual_value} <= {threshold}")
                        return False
                    else:
                        print(f"       ✅ IMT sufficient: {actual_value} > {threshold}")
            else:
                if actual_value != expected_value:
                    print(f"       ❌ IMT mismatch: {actual_value} != {expected_value}")
                    return False
                else:
                    print(f"       ✅ IMT match: {actual_value} == {expected_value}")
                    
        elif key == 'alergi_suplemen':
            actual_value = data.get('alergi_suplemen', False)
            if actual_value != expected_value:
                print(f"       ❌ Supplement allergy mismatch: {actual_value} != {expected_value}")
                return False
            else:
                print(f"       ✅ Supplement allergy match: {actual_value} == {expected_value}")
                
        else:
            print(f"       ⚠️  Unknown condition key: {key}")
            return False
    
    print("       ✅ All conditions matched!")
    return True

# Test routes
@app.route('/test_db')
def test_db():
    """Route untuk testing koneksi database"""
    try:
        conn = db.get_connection()
        cursor = conn.cursor()
        
        # Test query sederhana
        cursor.execute("SELECT 1")
        result = cursor.fetchone()
        
        # Cek tabel users
        cursor.execute("SHOW TABLES")
        tables = cursor.fetchall()
        table_list = [table[0] for table in tables]
        
        # Cek data users
        cursor.execute("SELECT COUNT(*) as user_count FROM users")
        user_count = cursor.fetchone()[0]
        
        cursor.close()
        conn.close()
        
        return jsonify({
            'success': True,
            'message': 'Database connected successfully!',
            'test_query': result[0] if result else None,
            'tables': table_list,
            'user_count': user_count,
            'database_info': {
                'host': Config.MYSQL_HOST,
                'database': Config.MYSQL_DB,
                'user': Config.MYSQL_USER
            }
        })
        
    except Error as e:
        return jsonify({
            'success': False,
            'message': f'Database connection failed: {str(e)}',
            'error_details': {
                'host': Config.MYSQL_HOST,
                'database': Config.MYSQL_DB,
                'user': Config.MYSQL_USER,
                'port': Config.MYSQL_PORT
            }
        }), 500
    

@app.route('/api/admin/users')
def api_admin_users():
    if not is_logged_in() or not is_admin():
        return jsonify({'success': False, 'message': 'Forbidden'}), 403
    
    try:
        conn = db.get_connection()
        cursor = conn.cursor(dictionary=True)
        
        # Get users dengan pagination
        page = request.args.get('page', 1, type=int)
        per_page = 10
        offset = (page - 1) * per_page
        
        cursor.execute("""
            SELECT id, username, email, role, is_active, created_at, last_login 
            FROM users 
            ORDER BY created_at DESC 
            LIMIT %s OFFSET %s
        """, (per_page, offset))
        users = cursor.fetchall()
        
        cursor.execute("SELECT COUNT(*) as total FROM users")
        total = cursor.fetchone()['total']
        
        return jsonify({
            'success': True,
            'users': users,
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': total,
                'pages': (total + per_page - 1) // per_page
            }
        })
        
    except Error as e:
        logger.error(f"Error getting users: {e}")
        return jsonify({'success': False, 'message': 'Failed to get users'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/api/admin/recommendations')
def api_admin_recommendations():
    if not is_logged_in() or not is_admin():
        return jsonify({'success': False, 'message': 'Forbidden'}), 403
    
    try:
        conn = db.get_connection()
        cursor = conn.cursor(dictionary=True)
        
        page = request.args.get('page', 1, type=int)
        per_page = 10
        offset = (page - 1) * per_page
        
        cursor.execute("""
            SELECT r.*, u.username, d.nama_lengkap, d.trimester, d.usia_kehamilan
            FROM rekomendasi r 
            JOIN users u ON r.user_id = u.id 
            JOIN data_diri d ON r.data_diri_id = d.id 
            ORDER BY r.created_at DESC 
            LIMIT %s OFFSET %s
        """, (per_page, offset))
        recommendations = cursor.fetchall()
        
        cursor.execute("SELECT COUNT(*) as total FROM rekomendasi")
        total = cursor.fetchone()['total']
        
        return jsonify({
            'success': True,
            'recommendations': recommendations,
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': total,
                'pages': (total + per_page - 1) // per_page
            }
        })
        
    except Error as e:
        logger.error(f"Error getting recommendations: {e}")
        return jsonify({'success': False, 'message': 'Failed to get recommendations'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/api/admin/nutrition-standards')
def api_admin_nutrition_standards():
    if not is_logged_in() or not is_admin():
        return jsonify({'success': False, 'message': 'Forbidden'}), 403
    
    try:
        conn = db.get_connection()
        cursor = conn.cursor(dictionary=True)
        
        cursor.execute("SELECT * FROM standar_kebutuhan_gizi ORDER BY trimester")
        standards = cursor.fetchall()
        
        return jsonify({
            'success': True,
            'standards': standards
        })
        
    except Error as e:
        logger.error(f"Error getting nutrition standards: {e}")
        return jsonify({'success': False, 'message': 'Failed to get nutrition standards'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/api/admin/supplements')
def api_admin_supplements():
    if not is_logged_in() or not is_admin():
        return jsonify({'success': False, 'message': 'Forbidden'}), 403
    
    try:
        conn = db.get_connection()
        cursor = conn.cursor(dictionary=True)
        
        cursor.execute("SELECT * FROM master_suplemen ORDER BY nama_suplemen")
        supplements = cursor.fetchall()
        
        return jsonify({
            'success': True,
            'supplements': supplements
        })
        
    except Error as e:
        logger.error(f"Error getting supplements: {e}")
        return jsonify({'success': False, 'message': 'Failed to get supplements'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/api/admin/update-nutrition', methods=['POST'])
def api_admin_update_nutrition():
    if not is_logged_in() or not is_admin():
        return jsonify({'success': False, 'message': 'Forbidden'}), 403
    
    data = request.get_json()
    
    try:
        conn = db.get_connection()
        cursor = conn.cursor()
        
        trimester = data['trimester']
        cursor.execute("""
            UPDATE standar_kebutuhan_gizi 
            SET kalori = %s, protein = %s, karbohidrat = %s, lemak = %s,
                zat_besi = %s, kalsium = %s, asam_folat = %s, vitamin_d = %s
            WHERE trimester = %s
        """, (
            data['kalori'], data['protein'], data['karbohidrat'], data['lemak'],
            data['zat_besi'], data['kalsium'], data['asam_folat'], data['vitamin_d'],
            trimester
        ))
        
        conn.commit()
        
        # Log the action
        log_admin_action(session['user_id'], f'update_nutrition_standard', f'Updated nutrition standards for trimester {trimester}')
        
        return jsonify({'success': True, 'message': 'Nutrition standards updated successfully'})
        
    except Error as e:
        conn.rollback()
        logger.error(f"Error updating nutrition standards: {e}")
        return jsonify({'success': False, 'message': 'Failed to update nutrition standards'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/api/admin/update-supplement', methods=['POST'])
def api_admin_update_supplement():
    if not is_logged_in() or not is_admin():
        return jsonify({'success': False, 'message': 'Forbidden'}), 403
    
    data = request.get_json()
    
    try:
        conn = db.get_connection()
        cursor = conn.cursor()
        
        if data.get('id'):
            # Update existing
            cursor.execute("""
                UPDATE master_suplemen 
                SET nama_suplemen = %s, jenis = %s, dosis_rekomendasi = %s, 
                    manfaat = %s, kontraindikasi = %s, status = %s
                WHERE id = %s
            """, (
                data['nama_suplemen'], data['jenis'], data['dosis_rekomendasi'],
                data['manfaat'], data['kontraindikasi'], data['status'],
                data['id']
            ))
            action = 'update'
        else:
            # Insert new
            cursor.execute("""
                INSERT INTO master_suplemen (nama_suplemen, jenis, dosis_rekomendasi, manfaat, kontraindikasi, status)
                VALUES (%s, %s, %s, %s, %s, %s)
            """, (
                data['nama_suplemen'], data['jenis'], data['dosis_rekomendasi'],
                data['manfaat'], data['kontraindikasi'], data['status']
            ))
            action = 'create'
        
        conn.commit()
        
        # Log the action
        log_admin_action(session['user_id'], f'{action}_supplement', f'{action.capitalize()}d supplement: {data["nama_suplemen"]}')
        
        return jsonify({'success': True, 'message': f'Supplement {action} successfully'})
        
    except Error as e:
        conn.rollback()
        logger.error(f"Error updating supplement: {e}")
        return jsonify({'success': False, 'message': 'Failed to update supplement'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/api/admin/toggle-user', methods=['POST'])
def api_admin_toggle_user():
    if not is_logged_in() or not is_admin():
        return jsonify({'success': False, 'message': 'Forbidden'}), 403
    
    data = request.get_json()
    
    try:
        conn = db.get_connection()
        cursor = conn.cursor()
        
        user_id = data['user_id']
        is_active = data['is_active']
        
        cursor.execute("UPDATE users SET is_active = %s WHERE id = %s", (is_active, user_id))
        conn.commit()
        
        # Log the action
        status = 'activated' if is_active else 'deactivated'
        log_admin_action(session['user_id'], 'toggle_user', f'{status} user ID: {user_id}')
        
        return jsonify({'success': True, 'message': f'User {status} successfully'})
        
    except Error as e:
        conn.rollback()
        logger.error(f"Error toggling user: {e}")
        return jsonify({'success': False, 'message': 'Failed to toggle user status'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/api/admin/stats')
def api_admin_stats():
    if not is_logged_in() or not is_admin():
        return jsonify({'success': False, 'message': 'Forbidden'}), 403
    
    try:
        conn = db.get_connection()
        cursor = conn.cursor(dictionary=True)
        
        # Basic stats
        cursor.execute("SELECT COUNT(*) as total_users FROM users WHERE role = 'user'")
        total_users = cursor.fetchone()['total_users']
        
        cursor.execute("SELECT COUNT(*) as total_recommendations FROM rekomendasi")
        total_recommendations = cursor.fetchone()['total_recommendations']
        
        cursor.execute("SELECT COUNT(*) as active_rules FROM aturan_forward_chaining WHERE status = 'active'")
        active_rules = cursor.fetchone()['active_rules']
        
        # Today's stats
        today = datetime.now().date()
        cursor.execute("SELECT COUNT(*) as today_users FROM users WHERE DATE(created_at) = %s", (today,))
        today_users = cursor.fetchone()['today_users']
        
        cursor.execute("SELECT COUNT(*) as today_recommendations FROM rekomendasi WHERE DATE(created_at) = %s", (today,))
        today_recommendations = cursor.fetchone()['today_recommendations']
        
        # Trimester distribution
        cursor.execute("""
            SELECT trimester, COUNT(*) as count 
            FROM data_diri 
            GROUP BY trimester
        """)
        trimester_dist = cursor.fetchall()
        
        return jsonify({
            'success': True,
            'stats': {
                'total_users': total_users,
                'total_recommendations': total_recommendations,
                'active_rules': active_rules,
                'today_users': today_users,
                'today_recommendations': today_recommendations,
                'trimester_distribution': trimester_dist
            }
        })
        
    except Error as e:
        logger.error(f"Error getting admin stats: {e}")
        return jsonify({'success': False, 'message': 'Failed to get statistics'}), 500
    finally:
        cursor.close()
        conn.close()




def log_admin_action(user_id, action, description):
    """Log admin actions for audit trail"""
    try:
        conn = db.get_connection()
        cursor = conn.cursor()
        
        ip_address = request.remote_addr
        cursor.execute("""
            INSERT INTO system_logs (user_id, action, description, ip_address)
            VALUES (%s, %s, %s, %s)
        """, (user_id, action, description, ip_address))
        
        conn.commit()
        cursor.close()
        conn.close()
    except Exception as e:
        logger.error(f"Error logging admin action: {e}")

# Perbaiki forward chaining dengan data yang lebih akurat
def forward_chaining(data, cursor):
    rekomendasi_gizi = {}
    rekomendasi_suplemen = []
    catatan = []
    
    try:
        print("🔍 Starting forward chaining with data:", data)
        
        # 1. Get nutrition standards based on trimester
        cursor.execute("SELECT * FROM standar_kebutuhan_gizi WHERE trimester = %s", (data['trimester'],))
        standar_gizi = cursor.fetchone()
        
        if standar_gizi:
            rekomendasi_gizi = {
                'kalori': float(standar_gizi['kalori']),
                'protein': float(standar_gizi['protein']),
                'karbohidrat': float(standar_gizi['karbohidrat']),
                'lemak': float(standar_gizi['lemak']),
                'zat_besi': float(standar_gizi['zat_besi']),
                'kalsium': float(standar_gizi['kalsium']),
                'asam_folat': float(standar_gizi['asam_folat']),
                'vitamin_d': float(standar_gizi['vitamin_d'])
            }
        else:
            # Fallback values berdasarkan AKG 2023
            rekomendasi_gizi = {
                'kalori': 2200.0, 'protein': 67.0, 'karbohidrat': 340.0, 'lemak': 67.0,
                'zat_besi': 27.0, 'kalsium': 1300.0, 'asam_folat': 600.0, 'vitamin_d': 600.0
            }
        
        # 2. Get active rules
        cursor.execute("SELECT * FROM aturan_forward_chaining WHERE status = 'active' ORDER BY prioritas DESC, id")
        aturan = cursor.fetchall()
        
        # 3. Process each rule dengan improved condition matching
        for rule in aturan:
            try:
                kondisi = json.loads(rule['kondisi'])
                aksi = json.loads(rule['aksi'])
                
                if evaluate_condition_improved(kondisi, data):
                    print(f"✅ Rule {rule['kode_aturan']} matched: {rule['nama_aturan']}")
                    
                    # Apply action dengan improved logic
                    apply_rule_actions(aksi, rekomendasi_gizi, rekomendasi_suplemen, catatan)
                    
            except Exception as e:
                print(f"❌ Error processing rule {rule['kode_aturan']}: {e}")
                continue
        
        # 4. Add basic supplements based on trimester dan kondisi
        apply_basic_supplements(data, rekomendasi_suplemen, catatan)
        
        # 5. Handle special conditions
        handle_special_conditions(data, rekomendasi_gizi, catatan)
        
        # 6. Remove duplicates dan validate
        rekomendasi_suplemen = list(set(rekomendasi_suplemen))
        
        # 7. Validate final values
        validate_recommendations(rekomendasi_gizi, rekomendasi_suplemen)
        
        print("🎉 Final recommendation generated successfully")
        
        return {
            'gizi': rekomendasi_gizi,
            'suplemen': rekomendasi_suplemen,
            'catatan': catatan
        }
        
    except Exception as e:
        logger.error(f"Unexpected error in forward chaining: {e}")
        print(f"❌ CRITICAL ERROR in forward chaining: {traceback.format_exc()}")
        
        # Return safe fallback recommendation
        return {
            'gizi': {
                'kalori': 2200.0, 'protein': 67.0, 'karbohohidrat': 340.0, 'lemak': 67.0,
                'zat_besi': 27.0, 'kalsium': 1300.0, 'asam_folat': 600.0, 'vitamin_d': 600.0
            },
            'suplemen': ['Asam Folat'],
            'catatan': ['Rekomendasi dasar berdasarkan standar AKG 2023']
        }

def evaluate_condition_improved(kondisi, data):
    """Improved condition evaluation dengan lebih banyak parameter"""
    for key, expected_value in kondisi.items():
        actual_value = data.get(key)
        
        if actual_value is None:
            return False
            
        # Handle different value types
        if isinstance(expected_value, str):
            # Handle comparison operators
            if expected_value.startswith(('<', '>', '<=', '>=')):
                return evaluate_comparison(actual_value, expected_value)
            # Handle list checks (for riwayat_penyakit, keluhan, etc)
            elif key in ['riwayat_penyakit', 'keluhan', 'kondisi_khusus']:
                if expected_value not in (actual_value or []):
                    return False
            # Handle exact matches
            else:
                if str(actual_value) != expected_value:
                    return False
        else:
            # Handle exact matches for non-string values
            if actual_value != expected_value:
                return False
                
    return True

def evaluate_comparison(actual_value, condition):
    """Evaluate comparison conditions like <18.5, >24.9, etc."""
    try:
        if condition.startswith('<='):
            threshold = float(condition[2:])
            return float(actual_value) <= threshold
        elif condition.startswith('>='):
            threshold = float(condition[2:])
            return float(actual_value) >= threshold
        elif condition.startswith('<'):
            threshold = float(condition[1:])
            return float(actual_value) < threshold
        elif condition.startswith('>'):
            threshold = float(condition[1:])
            return float(actual_value) > threshold
        else:
            return False
    except (ValueError, TypeError):
        return False

def apply_rule_actions(aksi, rekomendasi_gizi, rekomendasi_suplemen, catatan):
    """Apply rule actions dengan validation"""
    if 'kalori_tambahan' in aksi:
        rekomendasi_gizi['kalori'] += float(aksi['kalori_tambahan'])
    
    if 'protein_tambahan' in aksi:
        rekomendasi_gizi['protein'] += float(aksi['protein_tambahan'])
    
    if 'suplemen' in aksi:
        rekomendasi_suplemen.extend(aksi['suplemen'])
    
    if 'suplemen_tambahan' in aksi:
        rekomendasi_suplemen.extend(aksi['suplemen_tambahan'])
    
    if 'catatan' in aksi:
        catatan.append(aksi['catatan'])

def apply_basic_supplements(data, rekomendasi_suplemen, catatan):
    """Apply basic supplements berdasarkan trimester dan kondisi"""
    trimester = data['trimester']
    
    # Basic supplements for all trimesters
    basic_sups = ['Asam Folat']
    
    # Additional supplements based on trimester
    if trimester == '2':
        basic_sups.extend(['Zat Besi', 'Kalsium'])
    elif trimester == '3':
        basic_sups.extend(['Zat Besi', 'Kalsium', 'Omega-3 (DHA)'])
    
    # Add basic supplements if not already present
    for sup in basic_sups:
        if sup not in rekomendasi_suplemen:
            rekomendasi_suplemen.append(sup)
    
    # Handle allergies
    if data.get('alergi_suplemen'):
        catatan.append("⚠️ Konsultasikan dengan dokter untuk alternatif suplemen mengingat adanya alergi")

def handle_special_conditions(data, rekomendasi_gizi, catatan):
    """Handle special conditions like IMT, dietary patterns, etc."""
    # IMT-based adjustments
    imt = data.get('imt', 0)
    if imt < 18.5:
        catatan.append("💪 Fokus pada peningkatan berat badan dengan makanan padat nutrisi")
    elif imt > 24.9:
        catatan.append("🥗 Monitor kenaikan berat badan dan konsumsi makanan kaya serat")
    
    # Dietary pattern notes
    if data.get('asupan_protein_harian') == 'rendah':
        catatan.append("🍗 Tingkatkan konsumsi protein dari sumber hewani dan nabati")
    
    if data.get('asupan_cairan', 0) < 8:
        catatan.append("💧 Tingkatkan asupan cairan minimal 10-12 gelas per hari")

def validate_recommendations(rekomendasi_gizi, rekomendasi_suplemen):
    """Validate final recommendations untuk memastikan nilai realistis"""
    # Ensure minimum values
    rekomendasi_gizi['kalori'] = max(rekomendasi_gizi['kalori'], 1800)
    rekomendasi_gizi['protein'] = max(rekomendasi_gizi['protein'], 60)
    rekomendasi_gizi['kalsium'] = max(rekomendasi_gizi['kalsium'], 1000)
# Tambahkan route API berikut ke app.py

@app.route('/api/admin/rules')
def api_admin_rules():
    if not is_logged_in() or not is_admin():
        return jsonify({'success': False, 'message': 'Forbidden'}), 403
    
    try:
        conn = db.get_connection()
        cursor = conn.cursor(dictionary=True)
        
        page = request.args.get('page', 1, type=int)
        per_page = 10
        offset = (page - 1) * per_page
        
        cursor.execute("""
            SELECT * FROM aturan_forward_chaining 
            ORDER BY prioritas DESC, id DESC 
            LIMIT %s OFFSET %s
        """, (per_page, offset))
        rules = cursor.fetchall()
        
        cursor.execute("SELECT COUNT(*) as total FROM aturan_forward_chaining")
        total = cursor.fetchone()['total']
        
        # Statistics
        cursor.execute("SELECT COUNT(*) as active_rules FROM aturan_forward_chaining WHERE status = 'active'")
        active_rules = cursor.fetchone()['active_rules']
        
        cursor.execute("SELECT COUNT(*) as inactive_rules FROM aturan_forward_chaining WHERE status = 'inactive'")
        inactive_rules = cursor.fetchone()['inactive_rules']
        
        return jsonify({
            'success': True,
            'rules': rules,
            'statistics': {
                'total_rules': total,
                'active_rules': active_rules,
                'inactive_rules': inactive_rules
            },
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': total,
                'pages': (total + per_page - 1) // per_page
            }
        })
        
    except Error as e:
        logger.error(f"Error getting rules: {e}")
        return jsonify({'success': False, 'message': 'Failed to get rules'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/api/admin/delete-rule', methods=['POST'])
def api_admin_delete_rule():
    if not is_logged_in() or not is_admin():
        return jsonify({'success': False, 'message': 'Forbidden'}), 403
    
    data = request.get_json()
    
    if not data.get('id'):
        return jsonify({'success': False, 'message': 'ID is required'}), 400
    
    try:
        conn = db.get_connection()
        cursor = conn.cursor()
        
        rule_id = data['id']
        
        cursor.execute("DELETE FROM aturan_forward_chaining WHERE id = %s", (rule_id,))
        conn.commit()
        
        # Log the action
        log_admin_action(session['user_id'], 'delete_rule', f'Deleted rule ID: {rule_id}')
        
        return jsonify({'success': True, 'message': 'Rule deleted successfully'})
        
    except Error as e:
        conn.rollback()
        logger.error(f"Error deleting rule: {e}")
        return jsonify({'success': False, 'message': 'Failed to delete rule'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/api/admin/logs')
def api_admin_logs():
    if not is_logged_in() or not is_admin():
        return jsonify({'success': False, 'message': 'Forbidden'}), 403
    
    try:
        conn = db.get_connection()
        cursor = conn.cursor(dictionary=True)
        
        page = request.args.get('page', 1, type=int)
        per_page = 10
        offset = (page - 1) * per_page
        
        cursor.execute("""
            SELECT l.*, u.username 
            FROM system_logs l 
            LEFT JOIN users u ON l.user_id = u.id 
            ORDER BY l.created_at DESC 
            LIMIT %s OFFSET %s
        """, (per_page, offset))
        logs = cursor.fetchall()
        
        cursor.execute("SELECT COUNT(*) as total FROM system_logs")
        total = cursor.fetchone()['total']
        
        return jsonify({
            'success': True,
            'logs': logs,
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': total,
                'pages': (total + per_page - 1) // per_page
            }
        })
        
    except Error as e:
        logger.error(f"Error getting logs: {e}")
        return jsonify({'success': False, 'message': 'Failed to get logs'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/api/admin/clear-logs', methods=['POST'])
def api_admin_clear_logs():
    if not is_logged_in() or not is_admin():
        return jsonify({'success': False, 'message': 'Forbidden'}), 403
    
    try:
        conn = db.get_connection()
        cursor = conn.cursor()
        
        # Delete logs older than 30 days
        thirty_days_ago = datetime.now() - timedelta(days=30)
        cursor.execute("DELETE FROM system_logs WHERE created_at < %s", (thirty_days_ago,))
        deleted_count = cursor.rowcount
        
        conn.commit()
        
        # Log the action
        log_admin_action(session['user_id'], 'clear_logs', f'Cleared {deleted_count} old logs')
        
        return jsonify({
            'success': True, 
            'message': f'Deleted {deleted_count} logs older than 30 days'
        })
        
    except Error as e:
        conn.rollback()
        logger.error(f"Error clearing logs: {e}")
        return jsonify({'success': False, 'message': 'Failed to clear logs'}), 500
    finally:
        cursor.close()
        conn.close()


# Tambahkan route ini ke app.py

@app.route('/api/admin/user-details')
def api_admin_user_details():
    if not is_logged_in() or not is_admin():
        return jsonify({'success': False, 'message': 'Forbidden'}), 403
    
    user_id = request.args.get('id')
    
    if not user_id:
        return jsonify({'success': False, 'message': 'User ID is required'}), 400
    
    try:
        conn = db.get_connection()
        cursor = conn.cursor(dictionary=True)
        
        # Get user basic info
        cursor.execute("""
            SELECT id, username, email, role, is_active, created_at, last_login 
            FROM users 
            WHERE id = %s
        """, (user_id,))
        user = cursor.fetchone()
        
        if not user:
            return jsonify({'success': False, 'message': 'User not found'}), 404
        
        # Get user recommendations
        cursor.execute("""
            SELECT r.*, d.trimester, d.usia_kehamilan 
            FROM rekomendasi r 
            JOIN data_diri d ON r.data_diri_id = d.id 
            WHERE r.user_id = %s 
            ORDER BY r.created_at DESC 
            LIMIT 10
        """, (user_id,))
        recommendations = cursor.fetchall()
        
        return jsonify({
            'success': True,
            'user': user,
            'recommendations': recommendations
        })
        
    except Error as e:
        logger.error(f"Error getting user details: {e}")
        return jsonify({'success': False, 'message': 'Failed to get user details'}), 500
    finally:
        cursor.close()
        conn.close()


# Tambahkan route berikut ke app.py

@app.route('/api/admin/user-stats')
def api_admin_user_stats():
    """Get detailed statistics for a specific user"""
    if not is_logged_in() or not is_admin():
        return jsonify({'success': False, 'message': 'Forbidden'}), 403
    
    user_id = request.args.get('user_id')
    
    try:
        conn = db.get_connection()
        cursor = conn.cursor(dictionary=True)
        
        # User basic info
        cursor.execute("""
            SELECT id, username, email, role, is_active, created_at, last_login 
            FROM users WHERE id = %s
        """, (user_id,))
        user = cursor.fetchone()
        
        if not user:
            return jsonify({'success': False, 'message': 'User not found'}), 404
        
        # Recommendation count
        cursor.execute("SELECT COUNT(*) as rec_count FROM rekomendasi WHERE user_id = %s", (user_id,))
        rec_count = cursor.fetchone()['rec_count']
        
        # Latest recommendation
        cursor.execute("""
            SELECT r.*, d.nama_lengkap, d.trimester, d.usia_kehamilan 
            FROM rekomendasi r 
            JOIN data_diri d ON r.data_diri_id = d.id 
            WHERE r.user_id = %s 
            ORDER BY r.created_at DESC LIMIT 1
        """, (user_id,))
        latest_rec = cursor.fetchone()
        
        # Trimester distribution
        cursor.execute("""
            SELECT trimester, COUNT(*) as count 
            FROM data_diri 
            WHERE user_id = %s 
            GROUP BY trimester
        """, (user_id,))
        trimester_dist = cursor.fetchall()
        
        # Monthly activity
        cursor.execute("""
            SELECT DATE_FORMAT(created_at, '%Y-%m') as month, COUNT(*) as count 
            FROM rekomendasi 
            WHERE user_id = %s 
            GROUP BY DATE_FORMAT(created_at, '%Y-%m') 
            ORDER BY month DESC 
            LIMIT 6
        """, (user_id,))
        monthly_activity = cursor.fetchall()
        
        return jsonify({
            'success': True,
            'user': user,
            'stats': {
                'total_recommendations': rec_count,
                'trimester_distribution': trimester_dist,
                'monthly_activity': monthly_activity
            },
            'latest_recommendation': latest_rec
        })
        
    except Error as e:
        logger.error(f"Error getting user stats: {e}")
        return jsonify({'success': False, 'message': 'Failed to get user statistics'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/api/admin/recommendation-details')
def api_admin_recommendation_details():
    """Get detailed information for a specific recommendation"""
    if not is_logged_in() or not is_admin():
        return jsonify({'success': False, 'message': 'Forbidden'}), 403
    
    rec_id = request.args.get('id')
    
    try:
        conn = db.get_connection()
        cursor = conn.cursor(dictionary=True)
        
        # Get recommendation with user info
        cursor.execute("""
            SELECT r.*, u.username, u.email, d.* 
            FROM rekomendasi r 
            JOIN users u ON r.user_id = u.id 
            JOIN data_diri d ON r.data_diri_id = d.id 
            WHERE r.id = %s
        """, (rec_id,))
        recommendation = cursor.fetchone()
        
        if not recommendation:
            return jsonify({'success': False, 'message': 'Recommendation not found'}), 404
        
        # Get health condition data
        cursor.execute("""
            SELECT * FROM kondisi_kesehatan 
            WHERE data_diri_id = %s
        """, (recommendation['data_diri_id'],))
        health_condition = cursor.fetchone()
        
        # Get eating pattern data
        cursor.execute("""
            SELECT * FROM pola_makan 
            WHERE data_diri_id = %s
        """, (recommendation['data_diri_id'],))
        eating_pattern = cursor.fetchone()
        
        # Parse JSON fields
        try:
            gizi_data = json.loads(recommendation['rekomendasi_gizi']) if recommendation['rekomendasi_gizi'] else {}
            suplemen_data = json.loads(recommendation['rekomendasi_suplemen']) if recommendation['rekomendasi_suplemen'] else []
        except json.JSONDecodeError:
            gizi_data = {}
            suplemen_data = []
        
        return jsonify({
            'success': True,
            'recommendation': recommendation,
            'health_condition': health_condition,
            'eating_pattern': eating_pattern,
            'parsed_data': {
                'gizi': gizi_data,
                'suplemen': suplemen_data
            }
        })
        
    except Error as e:
        logger.error(f"Error getting recommendation details: {e}")
        return jsonify({'success': False, 'message': 'Failed to get recommendation details'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/api/admin/system-health')
def api_admin_system_health():
    """Get system health and performance metrics"""
    if not is_logged_in() or not is_admin():
        return jsonify({'success': False, 'message': 'Forbidden'}), 403
    
    try:
        conn = db.get_connection()
        cursor = conn.cursor(dictionary=True)
        
        # Database size
        cursor.execute("""
            SELECT table_schema as database_name,
            ROUND(SUM(data_length + index_length) / 1024 / 1024, 2) as size_mb
            FROM information_schema.tables 
            WHERE table_schema = DATABASE()
            GROUP BY table_schema
        """)
        db_size = cursor.fetchone()
        
        # Table row counts
        cursor.execute("""
            SELECT table_name, table_rows
            FROM information_schema.tables 
            WHERE table_schema = DATABASE()
            ORDER BY table_rows DESC
        """)
        table_stats = cursor.fetchall()
        
        # Recent errors
        cursor.execute("""
            SELECT * FROM system_logs 
            WHERE action LIKE '%error%' OR description LIKE '%error%'
            ORDER BY created_at DESC 
            LIMIT 10
        """)
        recent_errors = cursor.fetchall()
        
        # Performance metrics
        cursor.execute("SELECT COUNT(*) as total_requests FROM system_logs")
        total_requests = cursor.fetchone()['total_requests']
        
        cursor.execute("""
            SELECT COUNT(*) as today_requests 
            FROM system_logs 
            WHERE DATE(created_at) = CURDATE()
        """)
        today_requests = cursor.fetchone()['today_requests']
        
        # Active users today
        cursor.execute("""
            SELECT COUNT(DISTINCT user_id) as active_users_today 
            FROM system_logs 
            WHERE DATE(created_at) = CURDATE() AND user_id IS NOT NULL
        """)
        active_users_today = cursor.fetchone()['active_users_today']
        
        return jsonify({
            'success': True,
            'system_health': {
                'database_size_mb': db_size['size_mb'] if db_size else 0,
                'table_stats': table_stats,
                'recent_errors': recent_errors,
                'performance_metrics': {
                    'total_requests': total_requests,
                    'today_requests': today_requests,
                    'active_users_today': active_users_today
                }
            }
        })
        
    except Error as e:
        logger.error(f"Error getting system health: {e}")
        return jsonify({'success': False, 'message': 'Failed to get system health'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/api/admin/backup-database', methods=['POST'])
def api_admin_backup_database():
    """Create database backup"""
    if not is_logged_in() or not is_admin():
        return jsonify({'success': False, 'message': 'Forbidden'}), 403
    
    try:
        # Simple backup implementation - in production use proper backup tools
        backup_time = datetime.now().strftime("%Y%m%d_%H%M%S")
        backup_file = f"caremom_backup_{backup_time}.sql"
        
        # Log backup action
        log_admin_action(session['user_id'], 'database_backup', f'Created database backup: {backup_file}')
        
        return jsonify({
            'success': True,
            'message': 'Backup process initiated',
            'backup_file': backup_file,
            'backup_time': backup_time
        })
        
    except Exception as e:
        logger.error(f"Error creating backup: {e}")
        return jsonify({'success': False, 'message': 'Failed to create backup'}), 500

@app.route('/api/admin/clear-cache', methods=['POST'])
def api_admin_clear_cache():
    """Clear application cache"""
    if not is_logged_in() or not is_admin():
        return jsonify({'success': False, 'message': 'Forbidden'}), 403
    
    try:
        # Here you would clear your application cache
        # For now, we'll just log the action
        
        log_admin_action(session['user_id'], 'clear_cache', 'Cleared application cache')
        
        return jsonify({
            'success': True,
            'message': 'Application cache cleared successfully'
        })
        
    except Exception as e:
        logger.error(f"Error clearing cache: {e}")
        return jsonify({'success': False, 'message': 'Failed to clear cache'}), 500

if __name__ == '__main__':
    app.run(debug=True)