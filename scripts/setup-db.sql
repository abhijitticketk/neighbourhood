-- Run this in phpMyAdmin or MySQL CLI before starting the backend
CREATE DATABASE IF NOT EXISTS neighbourhood_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE neighbourhood_db;

-- Then paste the contents of docker/mysql/init.sql here,
-- OR run: SOURCE path/to/docker/mysql/init.sql
