import mysql.connector
from mysql.connector import Error
import os
from dotenv import load_dotenv

load_dotenv()

def test_mysql_connection():
    """Test koneksi MySQL secara standalone"""
    
    config = {
        'host': os.getenv('MYSQL_HOST', 'salstudioz.top'),
        'user': os.getenv('MYSQL_USER', 'salstudi_mimin'),
        'password': os.getenv('MYSQL_PASSWORD', 'adminmedik1'),
        'database': os.getenv('MYSQL_DB', 'salstudi_caremom_db'),
        'port': int(os.getenv('MYSQL_PORT', 3306))
    }
    
    print("🔍 Testing MySQL Connection...")
    print(f"   Host: {config['host']}")
    print(f"   User: {config['user']}")
    print(f"   Database: {config['database']}")
    print(f"   Port: {config['port']}")
    print("-" * 50)
    
    try:
        # Test 1: Koneksi tanpa database
        print("1. Testing connection to MySQL server...")
        test_config = config.copy()
        test_config.pop('database')
        
        conn = mysql.connector.connect(**test_config)
        cursor = conn.cursor()
        cursor.execute("SELECT VERSION()")
        version = cursor.fetchone()[0]
        print(f"   ✅ MySQL Version: {version}")
        cursor.close()
        conn.close()
        
        # Test 2: Koneksi dengan database
        print("2. Testing connection to database...")
        conn = mysql.connector.connect(**config)
        cursor = conn.cursor()
        cursor.execute("SELECT DATABASE()")
        db_name = cursor.fetchone()[0]
        print(f"   ✅ Connected to database: {db_name}")
        
        # Test 3: Cek tabel
        print("3. Checking tables...")
        cursor.execute("SHOW TABLES")
        tables = cursor.fetchall()
        print(f"   ✅ Found {len(tables)} tables:")
        for table in tables:
            print(f"      - {table[0]}")
        
        # Test 4: Cek data users
        print("4. Checking user data...")
        cursor.execute("SELECT COUNT(*) FROM users")
        user_count = cursor.fetchone()[0]
        print(f"   ✅ User count: {user_count}")
        
        if user_count > 0:
            cursor.execute("SELECT username, role FROM users LIMIT 5")
            users = cursor.fetchall()
            print("   Sample users:")
            for user in users:
                print(f"      - {user[0]} ({user[1]})")
        
        cursor.close()
        conn.close()
        
        print("-" * 50)
        print("🎉 All database tests passed successfully!")
        return True
        
    except Error as e:
        print(f"❌ Database connection failed: {e}")
        print("\n🔧 Troubleshooting steps:")
        print("   1. Pastikan MySQL server berjalan")
        print("   2. Periksa credentials di file .env")
        print("   3. Pastikan database 'caremom_db' sudah dibuat")
        print("   4. Pastikan user memiliki akses ke database")
        return False

if __name__ == "__main__":
    test_mysql_connection()