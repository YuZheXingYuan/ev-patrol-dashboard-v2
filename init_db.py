#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
初始化数据库表结构
"""
import sqlite3
import sys
import os

# 数据库文件路径
DB_PATH = os.path.join(os.path.dirname(__file__), 'ev_patrol.db')

def init_database():
    """创建数据库表结构"""
    print(f"数据库路径：{DB_PATH}")
    
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        # 创建主表
        print("正在创建表结构...")
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS ev_patrol_statistics (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                serial_number INTEGER,
                street_area TEXT NOT NULL,
                intersection_name TEXT NOT NULL,
                longitude REAL,
                latitude REAL,
                camera_total INTEGER DEFAULT 0,
                identified_vehicles INTEGER DEFAULT 0,
                red_light_traffic INTEGER DEFAULT 0,
                red_light_violations INTEGER DEFAULT 0,
                no_helmet_total INTEGER DEFAULT 0,
                no_helmet_person_count INTEGER DEFAULT 0,
                statistics_date TEXT NOT NULL,
                statistics_time_range TEXT,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        # 创建索引
        print("正在创建索引...")
        cursor.execute('CREATE INDEX IF NOT EXISTS idx_street_area ON ev_patrol_statistics(street_area)')
        cursor.execute('CREATE INDEX IF NOT EXISTS idx_intersection_name ON ev_patrol_statistics(intersection_name)')
        cursor.execute('CREATE INDEX IF NOT EXISTS idx_statistics_date ON ev_patrol_statistics(statistics_date)')
        cursor.execute('CREATE INDEX IF NOT EXISTS idx_date_area ON ev_patrol_statistics(statistics_date, street_area)')
        
        conn.commit()
        
        # 检查是否已有数据
        cursor.execute('SELECT COUNT(*) FROM ev_patrol_statistics')
        count = cursor.fetchone()[0]
        
        print(f"\n✅ 数据库初始化成功！")
        print(f"📊 当前数据量：{count} 条")
        
        if count == 0:
            print("\n⚠️  数据库为空，需要导入数据")
            print("请运行数据导入脚本或手动添加数据")
        else:
            print("\n✅ 数据库已有数据，可以直接使用")
        
        conn.close()
        return True
        
    except Exception as e:
        print(f"\n❌ 错误：{e}")
        return False

if __name__ == '__main__':
    success = init_database()
    sys.exit(0 if success else 1)
