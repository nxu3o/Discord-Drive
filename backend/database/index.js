'use strict';
const fs=require('fs');
const path=require('path');
const Database=require('better-sqlite3');
function createDatabase(root){
 const DB_PATH=path.resolve(root,process.env.DATABASE_PATH||'data/discord_drive.db');
 fs.mkdirSync(path.dirname(DB_PATH),{recursive:true});
 const db=new Database(DB_PATH);
 db.pragma('foreign_keys = ON'); db.pragma('journal_mode = WAL');
 const hasColumn=(table,col)=>db.prepare(`PRAGMA table_info(${table})`).all().some(x=>x.name===col);
 db.exec(`
 CREATE TABLE IF NOT EXISTS folders(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT NOT NULL,parent_id INTEGER REFERENCES folders(id) ON DELETE SET NULL,owner_id TEXT NOT NULL DEFAULT '',created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
 CREATE TABLE IF NOT EXISTS files(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT NOT NULL,size INTEGER NOT NULL,mime_type TEXT NOT NULL,folder_id INTEGER REFERENCES folders(id) ON DELETE SET NULL,discord_message_id TEXT NOT NULL,discord_channel_id TEXT NOT NULL,sha256 TEXT NOT NULL,owner_id TEXT NOT NULL DEFAULT '',created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,deleted_at TEXT,status TEXT NOT NULL DEFAULT 'available',integrity_checked_at TEXT);
 CREATE TABLE IF NOT EXISTS upload_sessions(id TEXT PRIMARY KEY,fingerprint TEXT NOT NULL,filename TEXT NOT NULL,total_size INTEGER NOT NULL,mime_type TEXT NOT NULL,folder_id INTEGER REFERENCES folders(id) ON DELETE SET NULL,chunk_size INTEGER NOT NULL,total_parts INTEGER NOT NULL,owner_id TEXT NOT NULL DEFAULT '',created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,completed INTEGER NOT NULL DEFAULT 0);
 CREATE TABLE IF NOT EXISTS upload_parts(upload_id TEXT NOT NULL REFERENCES upload_sessions(id) ON DELETE CASCADE,part_index INTEGER NOT NULL,chunks_json TEXT NOT NULL,size INTEGER NOT NULL,sha256 TEXT NOT NULL,PRIMARY KEY(upload_id,part_index));
 CREATE INDEX IF NOT EXISTS idx_files_folder ON files(folder_id); CREATE INDEX IF NOT EXISTS idx_files_deleted ON files(deleted_at);
 `);
 for(const t of ['folders','files','upload_sessions']) if(!hasColumn(t,'owner_id')) db.exec(`ALTER TABLE ${t} ADD COLUMN owner_id TEXT NOT NULL DEFAULT ''`);
 if(!hasColumn('folders','updated_at')) db.exec("ALTER TABLE folders ADD COLUMN updated_at TEXT NOT NULL DEFAULT ''");
 if(!hasColumn('files','status')) db.exec("ALTER TABLE files ADD COLUMN status TEXT NOT NULL DEFAULT 'available'");
 if(!hasColumn('files','integrity_checked_at')) db.exec('ALTER TABLE files ADD COLUMN integrity_checked_at TEXT');
 db.exec(`CREATE TRIGGER IF NOT EXISTS files_folder_insert AFTER INSERT ON files WHEN NEW.folder_id IS NOT NULL BEGIN UPDATE folders SET updated_at=CURRENT_TIMESTAMP WHERE id=NEW.folder_id; END;
 CREATE TRIGGER IF NOT EXISTS files_folder_update AFTER UPDATE ON files BEGIN UPDATE folders SET updated_at=CURRENT_TIMESTAMP WHERE id IN (OLD.folder_id,NEW.folder_id); END;
 CREATE TRIGGER IF NOT EXISTS files_folder_delete AFTER DELETE ON files WHEN OLD.folder_id IS NOT NULL BEGIN UPDATE folders SET updated_at=CURRENT_TIMESTAMP WHERE id=OLD.folder_id; END;`);
 return db;
}
module.exports={createDatabase};
