import mysql.connector
from mysql.connector import Error
from config import Config

class Database:
    def __init__(self):
        self.config = {
            'host': Config.salstudioz.top,
            'user': Config.salstudi_mimin,
            'password': Config.adminmedik1,
            'database': Config.salstudi_db,
            'port': Config.3306
        }
        print(f"🔧 Database Configuration: {self.config['host']}:{self.config['port']} (DB: {self.config['database']})")
    
    def get_connection(self):
        try:
            connection = mysql.connector.connect(**self.config)
            print("Database connected successfully!")
            return connection
        except Error as e:
            print(f"Error connecting to MySQL: {e}")
            print(f"   Details: host={self.config['host']}, user={self.config['user']}, db={self.config['database']}")
            raise
    
    def test_connection(self):
        """Method khusus untuk testing koneksi"""
        try:
            conn = self.get_connection()
            cursor = conn.cursor()
            
            # Test basic query
            cursor.execute("SELECT VERSION()")
            version = cursor.fetchone()
            
            cursor.execute("SHOW TABLES")
            tables = cursor.fetchall()
            
            cursor.close()
            conn.close()
            
            return {
                'success': True,
                'mysql_version': version[0] if version else 'Unknown',
                'tables': [table[0] for table in tables],
                'table_count': len(tables)
            }
        except Error as e:
            return {
                'success': False,
                'error': str(e)
            }