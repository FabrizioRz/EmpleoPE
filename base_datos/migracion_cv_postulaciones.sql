-- Para bases de datos ya creadas: permite adjuntar un CV (PDF o Word) al postular.
-- La aplicación también agrega estas columnas sola la primera vez que se usa.
ALTER TABLE postulaciones
  ADD COLUMN cv_ruta VARCHAR(500) NULL,
  ADD COLUMN cv_nombre_original VARCHAR(255) NULL;
