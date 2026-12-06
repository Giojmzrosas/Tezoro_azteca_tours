-- Contenido de ejemplo inventado, revisar antes de publicar.
BEGIN;

ALTER TABLE alojamientos ADD COLUMN IF NOT EXISTS viaje_id BIGINT;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = 'alojamientos'::regclass
          AND conname = 'alojamientos_viaje_id_fkey'
    ) THEN
        ALTER TABLE alojamientos ADD CONSTRAINT alojamientos_viaje_id_fkey
            FOREIGN KEY (viaje_id) REFERENCES viajes(id);
    END IF;
END $$;

-- Create only when no matching destination and no matching type exists.
INSERT INTO viajes (
    origen, destino, tipo, fecha_salida, precio, asientos_disponibles,
    nombre, titulo, hospedaje, transporte, tiempos, fecha_regreso, imagen_url
)
SELECT
    'Ciudad de México', fuente.destino, fuente.tipo,
    CURRENT_DATE + TIME '08:00' + INTERVAL '60 days',
    fuente.precio_noche, 40, fuente.nombre,
    'Viaje a ' || fuente.destino, fuente.nombre,
    'Traslado redondo en autobús desde Ciudad de México',
    'Salida matutina y regreso al cuarto día',
    CURRENT_DATE + TIME '08:00' + INTERVAL '64 days', fuente.imagen_url
FROM (
    SELECT DISTINCT ON (LOWER(TRIM(a.destino)), a.tipo)
        a.destino, a.tipo, a.nombre, a.precio_noche, a.imagen_url
    FROM alojamientos a
    WHERE NOT EXISTS (
        SELECT 1 FROM viajes v
        WHERE LOWER(TRIM(v.destino)) = LOWER(TRIM(a.destino))
    )
      AND NOT EXISTS (SELECT 1 FROM viajes v WHERE v.tipo = a.tipo)
    ORDER BY LOWER(TRIM(a.destino)), a.tipo, a.id
) fuente
WHERE NOT EXISTS (
    SELECT 1 FROM viajes v
    WHERE LOWER(TRIM(v.destino)) = LOWER(TRIM(fuente.destino))
);

UPDATE alojamientos a
SET viaje_id = (
    SELECT v.id FROM viajes v
    ORDER BY CASE
        WHEN LOWER(TRIM(v.destino)) = LOWER(TRIM(a.destino)) THEN 0
        WHEN v.tipo = a.tipo THEN 1
        ELSE 2
    END, v.id
    LIMIT 1
)
WHERE a.viaje_id IS NULL;

UPDATE paquetes p
SET incluye = CASE LOWER(TRIM(p.destino))
    WHEN 'oaxaca' THEN
        'Hospedaje: tres noches en habitación compartida cerca del centro;'
        || 'Guía: caminata comentada por calles y plazas históricas;'
        || 'Entradas: acceso a una zona arqueológica durante la excursión;'
        || 'Comida: desayuno ligero cada mañana y una degustación regional;'
        || 'Transporte: traslado terrestre de ida y vuelta desde Ciudad de México'
    WHEN 'chiapas' THEN
        'Hospedaje: tres noches en alojamiento de montaña;'
        || 'Recorrido: paseo por calles y mercados de San Cristóbal;'
        || 'Actividades: visita en lancha al cañón, sujeta al clima;'
        || 'Guía: acompañamiento local durante la excursión natural;'
        || 'Transporte: trayectos terrestres entre las paradas del itinerario'
    WHEN 'cancún' THEN
        'Hospedaje: cinco noches en habitación cercana a la costa;'
        || 'Actividades: tiempo para nadar en playa y una salida en kayak;'
        || 'Comida: desayuno diario y dos almuerzos durante las salidas;'
        || 'Fotografías: selección digital de imágenes tomadas en la excursión;'
        || 'Transporte: traslado terrestre de llegada y regreso en el destino'
    ELSE p.incluye
END
WHERE LOWER(TRIM(p.destino)) IN ('oaxaca', 'chiapas', 'cancún');

COMMIT;
