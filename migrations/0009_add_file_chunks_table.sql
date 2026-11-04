-- 支持大文件分片存储表 (突破 D1 单行/单字段 2MB 限制，支持 10MB+ 文件可靠持久化)
CREATE TABLE IF NOT EXISTS file_chunks (
  file_key TEXT NOT NULL,
  chunk_index INTEGER NOT NULL,
  chunk_data BLOB NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (file_key, chunk_index)
);

CREATE INDEX IF NOT EXISTS idx_file_chunks_key ON file_chunks(file_key);
