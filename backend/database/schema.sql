-- Personnel Skills and Project Matching System - MySQL Database Schema

-- Create database (run this first)
CREATE DATABASE IF NOT EXISTS personnel_skills_db;
USE personnel_skills_db;

-- Skills table
CREATE TABLE IF NOT EXISTS skills (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    category ENUM('Programming Language', 'Framework', 'Tool', 'Soft Skill', 'Database', 'Cloud Platform') NOT NULL,
    description TEXT,
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_category (category),
    INDEX idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Personnel table
CREATE TABLE IF NOT EXISTS personnel (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    role VARCHAR(255) NOT NULL,
    experienceLevel ENUM('Junior', 'Mid-Level', 'Senior') NOT NULL,
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_experience (experienceLevel)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Personnel Skills (Many-to-Many relationship)
CREATE TABLE IF NOT EXISTS personnel_skills (
    id INT AUTO_INCREMENT PRIMARY KEY,
    personnelId INT NOT NULL,
    skillId INT NOT NULL,
    proficiencyLevel ENUM('Beginner', 'Intermediate', 'Advanced', 'Expert') NOT NULL,
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (personnelId) REFERENCES personnel(id) ON DELETE CASCADE,
    FOREIGN KEY (skillId) REFERENCES skills(id) ON DELETE CASCADE,
    UNIQUE KEY unique_personnel_skill (personnelId, skillId),
    INDEX idx_personnel (personnelId),
    INDEX idx_skill (skillId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Projects table
CREATE TABLE IF NOT EXISTS projects (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    startDate DATE NOT NULL,
    endDate DATE NOT NULL,
    status ENUM('Planning', 'Active', 'Completed') NOT NULL DEFAULT 'Planning',
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_status (status),
    INDEX idx_dates (startDate, endDate),
    CHECK (endDate >= startDate)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Project Required Skills (Many-to-Many relationship)
CREATE TABLE IF NOT EXISTS project_required_skills (
    id INT AUTO_INCREMENT PRIMARY KEY,
    projectId INT NOT NULL,
    skillId INT NOT NULL,
    minProficiencyLevel ENUM('Beginner', 'Intermediate', 'Advanced', 'Expert') NOT NULL,
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (projectId) REFERENCES projects(id) ON DELETE CASCADE,
    FOREIGN KEY (skillId) REFERENCES skills(id) ON DELETE CASCADE,
    UNIQUE KEY unique_project_skill (projectId, skillId),
    INDEX idx_project (projectId),
    INDEX idx_skill (skillId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Personnel Project Allocations table
CREATE TABLE IF NOT EXISTS personnel_project_allocations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    personnelId INT NOT NULL,
    projectId INT NOT NULL,
    allocationStartDate DATE NOT NULL,
    allocationEndDate DATE NOT NULL,
    allocationPercentage INT NOT NULL CHECK (allocationPercentage >= 0 AND allocationPercentage <= 100),
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (personnelId) REFERENCES personnel(id) ON DELETE CASCADE,
    FOREIGN KEY (projectId) REFERENCES projects(id) ON DELETE CASCADE,
    INDEX idx_personnel (personnelId),
    INDEX idx_project (projectId),
    INDEX idx_dates (allocationStartDate, allocationEndDate),
    CHECK (allocationEndDate >= allocationStartDate)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

