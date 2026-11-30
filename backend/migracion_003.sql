BEGIN;

ALTER TABLE destinos
    ADD COLUMN IF NOT EXISTS viaje_id BIGINT REFERENCES viajes(id);

ALTER TABLE paquetes
    ADD COLUMN IF NOT EXISTS viaje_id BIGINT REFERENCES viajes(id);

ALTER TABLE ofertas
    ADD COLUMN IF NOT EXISTS viaje_id BIGINT REFERENCES viajes(id);

INSERT INTO viajes (
    origen,
    destino,
    fecha_salida,
    precio,
    asientos_disponibles,
    nombre,
    titulo,
    hospedaje,
    transporte,
    tiempos,
    fecha_regreso,
    precio_anterior,
    imagen_url
)
SELECT
    'Ciudad de México',
    fuente.nombre,
    CURRENT_DATE + TIME '08:00' + INTERVAL '60 days',
    COALESCE(fuente.precio, 0.00),
    40,
    fuente.nombre,
    COALESCE(NULLIF(fuente.descripcion, ''), 'Viaje a ' || fuente.nombre),
    'Hospedaje en ' || fuente.nombre,
    'Autobús de Turismo Tesoro Azteca (Viaje redondo)',
    'Salida desde Ciudad de México · Viaje redondo',
    CURRENT_DATE + TIME '08:00' + INTERVAL '64 days',
    NULL,
    fuente.imagen_url
FROM (
    SELECT DISTINCT ON (LOWER(destino.nombre))
        destino.id,
        destino.nombre,
        destino.descripcion,
        destino.precio,
        destino.imagen_url
    FROM destinos destino
    WHERE NOT EXISTS (
        SELECT 1
        FROM viajes viaje
        WHERE LOWER(viaje.destino) = LOWER(destino.nombre)
    )
    ORDER BY LOWER(destino.nombre), destino.id
) fuente
WHERE NOT EXISTS (
    SELECT 1
    FROM viajes viaje
    WHERE LOWER(viaje.destino) = LOWER(fuente.nombre)
);

UPDATE destinos destino
SET viaje_id = (
    SELECT MIN(viaje.id)
    FROM viajes viaje
    WHERE LOWER(viaje.destino) = LOWER(destino.nombre)
);

INSERT INTO viajes (
    origen,
    destino,
    fecha_salida,
    precio,
    asientos_disponibles,
    nombre,
    titulo,
    hospedaje,
    transporte,
    tiempos,
    fecha_regreso,
    precio_anterior,
    imagen_url
)
SELECT
    'Ciudad de México',
    fuente.destino,
    GREATEST(
        COALESCE(fuente.fecha_inicio, CURRENT_DATE + 30),
        CURRENT_DATE + 30
    ) + TIME '08:00',
    fuente.precio,
    40,
    fuente.nombre,
    'Paquete a ' || fuente.destino,
    'Hospedaje incluido en ' || fuente.destino,
    'Autobús de Turismo Tesoro Azteca (Viaje redondo)',
    'Salida desde Ciudad de México · Viaje redondo',
    GREATEST(
        COALESCE(fuente.fecha_fin, fuente.fecha_inicio + 3, CURRENT_DATE + 33),
        GREATEST(
            COALESCE(fuente.fecha_inicio, CURRENT_DATE + 30),
            CURRENT_DATE + 30
        ) + 1
    ) + TIME '08:00',
    NULL,
    fuente.imagen_url
FROM (
    SELECT DISTINCT ON (LOWER(paquete.destino))
        paquete.id,
        paquete.nombre,
        paquete.destino,
        paquete.fecha_inicio,
        paquete.fecha_fin,
        paquete.precio,
        paquete.imagen_url,
        paquete.incluye
    FROM paquetes paquete
    WHERE NOT EXISTS (
        SELECT 1
        FROM viajes viaje
        WHERE LOWER(viaje.destino) = LOWER(paquete.destino)
    )
    ORDER BY LOWER(paquete.destino), paquete.id
) fuente
WHERE NOT EXISTS (
    SELECT 1
    FROM viajes viaje
    WHERE LOWER(viaje.destino) = LOWER(fuente.destino)
);

UPDATE paquetes paquete
SET viaje_id = (
    SELECT MIN(viaje.id)
    FROM viajes viaje
    WHERE LOWER(viaje.destino) = LOWER(paquete.destino)
);

INSERT INTO viajes (
    origen,
    destino,
    fecha_salida,
    precio,
    asientos_disponibles,
    nombre,
    titulo,
    hospedaje,
    transporte,
    tiempos,
    fecha_regreso,
    precio_anterior,
    imagen_url
)
SELECT
    'Ciudad de México',
    fuente.destino,
    CURRENT_DATE + TIME '08:00' + INTERVAL '45 days',
    fuente.precio_oferta,
    40,
    fuente.nombre,
    'Oferta especial a ' || fuente.destino,
    'Hospedaje en ' || fuente.destino,
    'Autobús de Turismo Tesoro Azteca (Viaje redondo)',
    'Salida desde Ciudad de México · Tarifa de oferta vigente',
    CURRENT_DATE + TIME '08:00' + INTERVAL '49 days',
    fuente.precio_original,
    fuente.imagen_url
FROM (
    SELECT DISTINCT ON (
        LOWER(COALESCE(NULLIF(oferta.destino, ''), oferta.nombre))
    )
        oferta.id,
        oferta.nombre,
        COALESCE(NULLIF(oferta.destino, ''), oferta.nombre) AS destino,
        oferta.precio_original,
        oferta.precio_oferta,
        oferta.imagen_url
    FROM ofertas oferta
    WHERE NOT EXISTS (
        SELECT 1
        FROM viajes viaje
        WHERE LOWER(viaje.destino) = LOWER(
            COALESCE(NULLIF(oferta.destino, ''), oferta.nombre)
        )
    )
    ORDER BY
        LOWER(COALESCE(NULLIF(oferta.destino, ''), oferta.nombre)),
        oferta.id
) fuente
WHERE NOT EXISTS (
    SELECT 1
    FROM viajes viaje
    WHERE LOWER(viaje.destino) = LOWER(fuente.destino)
);

UPDATE ofertas oferta
SET viaje_id = (
    SELECT MIN(viaje.id)
    FROM viajes viaje
    WHERE LOWER(viaje.destino) = LOWER(
        COALESCE(NULLIF(oferta.destino, ''), oferta.nombre)
    )
);

COMMIT;
