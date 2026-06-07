-- Ejecutar este script en phpMyAdmin sobre la base de datos badinotti_epps
-- URL: http://localhost/phpmyadmin

CREATE DATABASE IF NOT EXISTS badinotti_epps;
USE badinotti_epps;

CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL
);

CREATE TABLE IF NOT EXISTS areas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS colaboradores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    area VARCHAR(100) NOT NULL,
    cargo VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS epp (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre_epp VARCHAR(150) NOT NULL,
    tipo VARCHAR(50) NOT NULL,
    stock INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS area_epp (
    area_id INT NOT NULL,
    epp_id INT NOT NULL,
    PRIMARY KEY (area_id, epp_id),
    FOREIGN KEY (area_id) REFERENCES areas(id) ON DELETE CASCADE,
    FOREIGN KEY (epp_id) REFERENCES epp(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS entregas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_colaborador INT NOT NULL,
    id_epp INT NOT NULL,
    cantidad INT NOT NULL,
    fecha DATE NOT NULL,
    FOREIGN KEY (id_colaborador) REFERENCES colaboradores(id) ON DELETE CASCADE,
    FOREIGN KEY (id_epp) REFERENCES epp(id) ON DELETE CASCADE
);

-- Usuario administrador por defecto
INSERT IGNORE INTO usuarios (username, password, role) VALUES ('admin', 'admin123', 'admin');
