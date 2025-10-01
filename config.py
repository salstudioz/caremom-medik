import os

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'caremom-secret-key-2024'
    
    # Database configuration
    MYSQL_HOST = os.environ.get('MYSQL_HOST') or 'salstudioz.top'
    MYSQL_USER = os.environ.get('MYSQL_USER') or 'salstudi_mimin'
    MYSQL_PASSWORD = os.environ.get('MYSQL_PASSWORD') or 'adminmedik1'
    MYSQL_DB = os.environ.get('MYSQL_DB') or 'studi_caremom_db'
    MYSQL_PORT = int(os.environ.get('MYSQL_PORT') or 3306)