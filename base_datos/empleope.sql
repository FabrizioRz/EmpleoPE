CREATE DATABASE IF NOT EXISTS `empleope`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `empleope`;

CREATE TABLE usuarios (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  correo VARCHAR(191) NOT NULL,
  clave_hash VARCHAR(255) NOT NULL,
  tipo ENUM('postulante','empresa') NOT NULL,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_usuarios_correo (correo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE postulantes (
  usuario_id BIGINT UNSIGNED NOT NULL,
  nombres VARCHAR(120) NOT NULL,
  apellidos VARCHAR(120) NOT NULL,
  telefono VARCHAR(9) NULL,
  ciudad VARCHAR(100) NULL,
  fecha_nacimiento DATE NULL,
  titular VARCHAR(180) NULL,
  presentacion TEXT NULL,
  foto_ruta VARCHAR(500) NULL,
  cv_ruta VARCHAR(500) NULL,
  cv_nombre_original VARCHAR(255) NULL,
  cv_subido_en DATETIME NULL,
  PRIMARY KEY (usuario_id),
  CONSTRAINT fk_postulantes_usuario FOREIGN KEY (usuario_id)
    REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE experiencias (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  postulante_id BIGINT UNSIGNED NOT NULL,
  puesto VARCHAR(180) NOT NULL,
  empresa VARCHAR(180) NOT NULL,
  fecha_inicio DATE NOT NULL,
  fecha_fin DATE NULL,
  descripcion TEXT NULL,
  PRIMARY KEY (id),
  KEY idx_experiencias_postulante (postulante_id),
  CONSTRAINT fk_experiencias_postulante FOREIGN KEY (postulante_id)
    REFERENCES postulantes(usuario_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE formaciones (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  postulante_id BIGINT UNSIGNED NOT NULL,
  institucion VARCHAR(180) NOT NULL,
  titulo VARCHAR(180) NOT NULL,
  nivel VARCHAR(100) NOT NULL,
  fecha_inicio DATE NOT NULL,
  fecha_fin DATE NULL,
  PRIMARY KEY (id),
  KEY idx_formaciones_postulante (postulante_id),
  CONSTRAINT fk_formaciones_postulante FOREIGN KEY (postulante_id)
    REFERENCES postulantes(usuario_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE habilidades (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  postulante_id BIGINT UNSIGNED NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  PRIMARY KEY (id),
  KEY idx_habilidades_postulante (postulante_id),
  UNIQUE KEY uq_habilidades_postulante_nombre (postulante_id, nombre),
  CONSTRAINT fk_habilidades_postulante FOREIGN KEY (postulante_id)
    REFERENCES postulantes(usuario_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE empresas (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  usuario_id BIGINT UNSIGNED NOT NULL,
  razon_social VARCHAR(180) NOT NULL,
  nombre_comercial VARCHAR(180) NOT NULL,
  ruc CHAR(11) NOT NULL,
  sector VARCHAR(100) NOT NULL,
  ciudad VARCHAR(100) NOT NULL,
  correo_contacto VARCHAR(191) NOT NULL,
  telefono VARCHAR(20) NULL,
  sitio_web VARCHAR(255) NULL,
  descripcion TEXT NULL,
  logo_ruta VARCHAR(500) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_empresas_usuario (usuario_id),
  UNIQUE KEY uq_empresas_ruc (ruc),
  CONSTRAINT fk_empresas_usuario FOREIGN KEY (usuario_id)
    REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE empleos (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  empresa_id BIGINT UNSIGNED NOT NULL,
  titulo VARCHAR(180) NOT NULL,
  area VARCHAR(100) NOT NULL,
  ciudad VARCHAR(100) NOT NULL,
  modalidad VARCHAR(50) NOT NULL,
  contrato VARCHAR(50) NOT NULL,
  sueldo DECIMAL(10,2) NULL,
  descripcion TEXT NOT NULL,
  requisitos TEXT NULL,
  estado ENUM('publicado','pausado') NOT NULL DEFAULT 'publicado',
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_empleos_estado_ciudad_fecha (estado, ciudad, creado_en),
  KEY idx_empleos_empresa (empresa_id),
  CONSTRAINT fk_empleos_empresa FOREIGN KEY (empresa_id)
    REFERENCES empresas(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE postulaciones (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  empleo_id BIGINT UNSIGNED NOT NULL,
  postulante_id BIGINT UNSIGNED NOT NULL,
  mensaje VARCHAR(500) NULL,
  estado ENUM('recibida','revision','entrevista','seleccionado','rechazado') NOT NULL DEFAULT 'recibida',
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_postulaciones_empleo_postulante (empleo_id, postulante_id),
  KEY idx_postulaciones_empleo (empleo_id),
  KEY idx_postulaciones_postulante (postulante_id),
  CONSTRAINT fk_postulaciones_empleo FOREIGN KEY (empleo_id)
    REFERENCES empleos(id) ON DELETE CASCADE,
  CONSTRAINT fk_postulaciones_postulante FOREIGN KEY (postulante_id)
    REFERENCES postulantes(usuario_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE guardados (
  postulante_id BIGINT UNSIGNED NOT NULL,
  empleo_id BIGINT UNSIGNED NOT NULL,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (postulante_id, empleo_id),
  KEY idx_guardados_empleo (empleo_id),
  CONSTRAINT fk_guardados_postulante FOREIGN KEY (postulante_id)
    REFERENCES postulantes(usuario_id) ON DELETE CASCADE,
  CONSTRAINT fk_guardados_empleo FOREIGN KEY (empleo_id)
    REFERENCES empleos(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO usuarios (id, correo, clave_hash, tipo) VALUES
  (1, 'rosa.quispe@correo.demo', '$2b$10$7kI87R1VfRKXfNk7V6h2meuv3dcF7yzU4.zCCD8.SkSXzEK0pfCna', 'postulante'),
  (2, 'luis.vargas@correo.demo', '$2b$10$7kI87R1VfRKXfNk7V6h2meuv3dcF7yzU4.zCCD8.SkSXzEK0pfCna', 'postulante'),
  (3, 'maria.torres@correo.demo', '$2b$10$7kI87R1VfRKXfNk7V6h2meuv3dcF7yzU4.zCCD8.SkSXzEK0pfCna', 'postulante'),
  (4, 'rrhh@limpiezanorte.demo', '$2b$10$7kI87R1VfRKXfNk7V6h2meuv3dcF7yzU4.zCCD8.SkSXzEK0pfCna', 'empresa'),
  (5, 'personal@andinaretail.demo', '$2b$10$7kI87R1VfRKXfNk7V6h2meuv3dcF7yzU4.zCCD8.SkSXzEK0pfCna', 'empresa'),
  (6, 'talento@tecnosur.demo', '$2b$10$7kI87R1VfRKXfNk7V6h2meuv3dcF7yzU4.zCCD8.SkSXzEK0pfCna', 'empresa'),
  (7, 'rrhh@valleverde.demo', '$2b$10$7kI87R1VfRKXfNk7V6h2meuv3dcF7yzU4.zCCD8.SkSXzEK0pfCna', 'empresa'),
  (8, 'rrhh@sangabriel.demo', '$2b$10$7kI87R1VfRKXfNk7V6h2meuv3dcF7yzU4.zCCD8.SkSXzEK0pfCna', 'empresa');

INSERT INTO postulantes
  (usuario_id, nombres, apellidos, telefono, ciudad, titular, presentacion)
VALUES
  (1, 'Rosa', 'Quispe', '987654321', 'Trujillo', 'Auxiliar de limpieza', 'Tengo dos años de experiencia en limpieza de oficinas y disponibilidad inmediata.'),
  (2, 'Luis', 'Vargas', '912345678', 'Trujillo', 'Supervisor de operaciones', 'He supervisado cuadrillas de hasta ocho personas.'),
  (3, 'María', 'Torres', '955123456', 'Trujillo', 'Operaria de limpieza', 'Experiencia en desinfección y uso de maquinaria.');

INSERT INTO experiencias
  (postulante_id, puesto, empresa, fecha_inicio, fecha_fin, descripcion)
VALUES
  (1, 'Auxiliar de limpieza', 'Servicios Norte', '2024-01-01', NULL, 'Limpieza de oficinas y áreas comunes.');

INSERT INTO formaciones
  (postulante_id, institucion, titulo, nivel, fecha_inicio, fecha_fin)
VALUES
  (1, 'Instituto Técnico Trujillo', 'Administración básica', 'Técnico', '2022-03-01', '2023-12-01');

INSERT INTO habilidades (postulante_id, nombre) VALUES
  (1, 'Limpieza'),
  (1, 'Puntualidad'),
  (1, 'Trabajo en equipo'),
  (2, 'Liderazgo'),
  (2, 'Control de calidad'),
  (2, 'Reportes'),
  (3, 'Desinfección'),
  (3, 'Uso de maquinaria');  

INSERT INTO empresas
  (id, usuario_id, razon_social, nombre_comercial, ruc, sector, ciudad, correo_contacto)
VALUES
  (1, 4, 'Limpiezagit add . Integral del Norte S.A.C.', 'Limpieza Integral del Norte', '20612345678', 'Servicios de limpieza', 'Trujillo', 'rrhh@limpiezanorte.demo'),
  (2, 5, 'Comercial Andina Retail S.A.C.', 'Andina Retail', '20501234567', 'Comercio y retail', 'Lima', 'personal@andinaretail.demo'),
  (3, 6, 'TecnoSur Soluciones E.I.R.L.', 'TecnoSur', '20498765432', 'Tecnología', 'Arequipa', 'talento@tecnosur.demo'),
  (4, 7, 'Agroexport Valle Verde S.A.', 'Valle Verde Agro', '20555111222', 'Agroindustria', 'Ica', 'rrhh@valleverde.demo'),
  (5, 8, 'Centro Médico San Gabriel S.A.C.', 'Centro Médico San Gabriel', '20444333221', 'Salud', 'Chiclayo', 'rrhh@sangabriel.demo');

INSERT INTO empleos
  (id, empresa_id, titulo, area, ciudad, modalidad, contrato, sueldo, descripcion, requisitos, estado, creado_en)
VALUES
  (1, 1, 'Operario(a) de limpieza', 'Operaciones', 'Trujillo', 'Presencial', 'Tiempo completo', 1250.00, 'Limpieza y desinfección de oficinas, áreas comunes y servicios higiénicos. Se brinda capacitación, uniforme y materiales de trabajo.', 'Responsabilidad, puntualidad y disponibilidad para turnos rotativos.', 'publicado', NOW() - INTERVAL 1 DAY),
  (2, 1, 'Supervisor(a) de servicios de limpieza', 'Operaciones', 'Trujillo', 'Presencial', 'Tiempo completo', 1900.00, 'Coordinar al equipo, distribuir tareas, verificar la calidad del servicio y elaborar reportes de incidencias.', 'Experiencia supervisando personal y capacidad de organización.', 'publicado', NOW() - INTERVAL 3 DAY),
  (3, 1, 'Auxiliar de limpieza para oficinas', 'Operaciones', 'Trujillo', 'Presencial', 'Medio tiempo', 750.00, 'Mantener limpias las oficinas, salas de reuniones y áreas compartidas. Jornada de medio tiempo.', 'Se valora experiencia previa, aunque no es indispensable.', 'publicado', NOW() - INTERVAL 6 DAY),
  (4, 2, 'Asesor(a) de ventas de tienda', 'Ventas', 'Lima', 'Presencial', 'Tiempo completo', 1500.00, 'Atender a los clientes en tienda, recomendar productos, cumplir metas de venta y mantener ordenado el piso de ventas.', 'Secundaria completa. Experiencia en ventas o atención al cliente.', 'publicado', NOW()),
  (5, 2, 'Cajero(a)', 'Atención al cliente', 'Lima', 'Presencial', 'Medio tiempo', 1100.00, 'Realizar cobros, emitir comprobantes y cuadrar la caja al cierre del turno.', 'Manejo básico de computadora. Honestidad y trato amable.', 'publicado', NOW() - INTERVAL 2 DAY),
  (6, 3, 'Desarrollador(a) web junior', 'Tecnología', 'Arequipa', 'Híbrido', 'Tiempo completo', 2800.00, 'Participar en el desarrollo de sitios y sistemas web para clientes. Trabajarás con HTML, CSS y JavaScript junto a un equipo senior.', 'Conocimientos de JavaScript, HTML y CSS. Se valora Node.js y Git. Portafolio o proyectos propios.', 'publicado', NOW() - INTERVAL 1 DAY),
  (7, 3, 'Soporte técnico de TI', 'Tecnología', 'Arequipa', 'Presencial', 'Tiempo completo', 1800.00, 'Brindar soporte a usuarios, instalar sistemas operativos, mantener equipos y atender incidencias de red.', 'Estudios técnicos o universitarios en sistemas. Conocimientos de Windows y redes.', 'publicado', NOW() - INTERVAL 5 DAY),
  (8, 3, 'Practicante de análisis de datos', 'Tecnología', 'Lima', 'Remoto', 'Prácticas', 1200.00, 'Apoyar en la limpieza de datos, la elaboración de reportes y tableros para el área comercial.', 'Estudiante de Ingeniería o afines. Excel intermedio. Se valora conocer SQL.', 'publicado', NOW() - INTERVAL 4 DAY),
  (9, 4, 'Operario(a) de packing', 'Operaciones', 'Ica', 'Presencial', 'Temporal', 1300.00, 'Selección, empaque y etiquetado de fruta de exportación durante la campaña. Turnos rotativos.', 'Disponibilidad inmediata. Buen estado de salud. No se requiere experiencia.', 'publicado', NOW() - INTERVAL 2 DAY),
  (10, 4, 'Técnico(a) de campo', 'Operaciones', 'Ica', 'Presencial', 'Tiempo completo', 1700.00, 'Supervisar el riego y el estado de los cultivos, registrar datos de campo y coordinar con el jefe de fundo.', 'Estudios técnicos en agronomía o afines. Licencia de conducir es un plus.', 'publicado', NOW() - INTERVAL 8 DAY),
  (11, 5, 'Enfermero(a) asistencial', 'Salud', 'Chiclayo', 'Presencial', 'Tiempo completo', 2400.00, 'Brindar atención de enfermería en consulta externa y tópico, siguiendo los protocolos del centro médico.', 'Título y colegiatura vigente. Experiencia mínima de 1 año.', 'publicado', NOW() - INTERVAL 3 DAY),
  (12, 5, 'Recepcionista', 'Atención al cliente', 'Chiclayo', 'Presencial', 'Tiempo completo', 1300.00, 'Recibir a los pacientes, programar citas, atender llamadas y orientar sobre los servicios del centro médico.', 'Buena comunicación y manejo de Office. Experiencia previa en atención al público.', 'publicado', NOW() - INTERVAL 7 DAY);

INSERT INTO postulaciones
  (id, empleo_id, postulante_id, mensaje, estado, creado_en)
VALUES
  (1, 1, 1, 'Tengo dos años de experiencia en limpieza de oficinas y disponibilidad inmediata.', 'revision', NOW() - INTERVAL 1 DAY),
  (2, 2, 2, 'He supervisado cuadrillas de hasta ocho personas.', 'entrevista', NOW() - INTERVAL 2 DAY),
  (3, 1, 3, '', 'recibida', NOW());
