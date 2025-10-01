import mysql.connector
from mysql.connector import Error
import os
from dotenv import load_dotenv

load_dotenv()

def check_database_structure():
    """Check current database structure"""
    
    config = {
        'host': os.getenv('MYSQL_HOST', 'salstudioz.top'),
        'user': os.getenv('MYSQL_USER', 'salstudi_mimin'),
        'password': os.getenv('MYSQL_PASSWORD', 'adminmedik1'),
        'database': os.getenv('MYSQL_DB', 'salstudi_caremom_db'),
        'port': int(os.getenv('MYSQL_PORT', 3306))
    }
    
    print("🔍 Checking database structure...")
    
    try:
        conn = mysql.connector.connect(**config)
        cursor = conn.cursor()
        
        # Check data_diri table
        print("\n📊 Table: data_diri")
        cursor.execute("DESCRIBE data_diri")
        columns = cursor.fetchall()
        for col in columns:
            print(f"   {col[0]:25} {col[1]:20} {col[2]}")

        # Check kondisi_kesehatan table
        print("\n📊 Table: kondisi_kesehatan")
        cursor.execute("DESCRIBE kondisi_kesehatan")
        columns = cursor.fetchall()
        for col in columns:
            print(f"   {col[0]:25} {col[1]:20} {col[2]}")

        # Check pola_makan table
        print("\n📊 Table: pola_makan")
        cursor.execute("DESCRIBE pola_makan")
        columns = cursor.fetchall()
        for col in columns:
            print(f"   {col[0]:25} {col[1]:20} {col[2]}")

        # Check rekomendasi table
        print("\n📊 Table: rekomendasi")
        cursor.execute("DESCRIBE rekomendasi")
        columns = cursor.fetchall()
        for col in columns:
            print(f"   {col[0]:25} {col[1]:20} {col[2]}")
        
        print("\n✅ Database structure check completed!")
        
    except Error as e:
        print(f"❌ Error: {e}")
    finally:
        cursor.close()
        conn.close()

if __name__ == "__main__":
    check_database_structure()