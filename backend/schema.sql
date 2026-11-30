CREATE TABLE IF NOT EXISTS usuarios (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS viajes (
    id BIGSERIAL PRIMARY KEY,
    origen VARCHAR(100) NOT NULL,
    destino VARCHAR(100) NOT NULL,
    fecha_salida TIMESTAMP NOT NULL,
    precio NUMERIC(10, 2) NOT NULL,
    asientos_disponibles INT NOT NULL,
    nombre VARCHAR(100),
    titulo VARCHAR(150),
    hospedaje VARCHAR(150),
    transporte VARCHAR(100),
    tiempos VARCHAR(100),
    fecha_regreso TIMESTAMP,
    precio_anterior NUMERIC(10, 2),
    imagen_url VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS reservas (
    id BIGSERIAL PRIMARY KEY,
    usuario_id BIGINT REFERENCES usuarios(id),
    viaje_id BIGINT REFERENCES viajes(id),
    asientos INT NOT NULL,
    creada_en TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS destinos (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    imagen_url VARCHAR(255),
    precio NUMERIC(10, 2),
    destacado BOOLEAN NOT NULL DEFAULT TRUE,
    viaje_id BIGINT REFERENCES viajes(id)
);

CREATE TABLE IF NOT EXISTS paquetes (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    destino VARCHAR(100) NOT NULL,
    fecha_inicio DATE,
    fecha_fin DATE,
    precio NUMERIC(10, 2) NOT NULL,
    imagen_url VARCHAR(255),
    incluye TEXT,
    viaje_id BIGINT REFERENCES viajes(id)
);

CREATE TABLE IF NOT EXISTS ofertas (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    destino VARCHAR(100),
    precio_original NUMERIC(10, 2) NOT NULL,
    precio_oferta NUMERIC(10, 2) NOT NULL,
    imagen_url VARCHAR(255),
    vigencia_hasta DATE,
    viaje_id BIGINT REFERENCES viajes(id)
);

CREATE TABLE IF NOT EXISTS alojamientos (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    destino VARCHAR(100) NOT NULL,
    precio_noche NUMERIC(10, 2) NOT NULL,
    capacidad INT NOT NULL,
    disponible BOOLEAN NOT NULL DEFAULT TRUE,
    imagen_url VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS favoritos (
    id BIGSERIAL PRIMARY KEY,
    usuario_id BIGINT NOT NULL REFERENCES usuarios(id),
    viaje_id BIGINT NOT NULL REFERENCES viajes(id),
    UNIQUE (usuario_id, viaje_id)
);

CREATE TABLE IF NOT EXISTS carritos (
    id BIGSERIAL PRIMARY KEY,
    usuario_id BIGINT NOT NULL REFERENCES usuarios(id),
    estado VARCHAR(20) NOT NULL DEFAULT 'ABIERTO'
);

CREATE TABLE IF NOT EXISTS carrito_items (
    id BIGSERIAL PRIMARY KEY,
    carrito_id BIGINT NOT NULL REFERENCES carritos(id) ON DELETE CASCADE,
    viaje_id BIGINT NOT NULL REFERENCES viajes(id),
    adultos INT NOT NULL,
    UNIQUE (carrito_id, viaje_id)
);

CREATE TABLE IF NOT EXISTS pagos (
    id BIGSERIAL PRIMARY KEY,
    usuario_id BIGINT NOT NULL REFERENCES usuarios(id),
    carrito_id BIGINT NOT NULL REFERENCES carritos(id),
    estado VARCHAR(20) NOT NULL,
    referencia VARCHAR(40) UNIQUE NOT NULL,
    total NUMERIC(10, 2) NOT NULL,
    fecha TIMESTAMP NOT NULL DEFAULT NOW()
);

INSERT INTO viajes (
    id,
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
VALUES (
    1,
    'Ciudad de México',
    'Cancún',
    TIMESTAMP '2026-12-15 08:00:00',
    11150.00,
    40,
    'Cancún, Quintana Roo',
    'Tour Cancún Todo Incluido',
    'Hotel Krystal Grand Cancún (Todo Incluido)',
    'Autobús de Turismo Tesoro Azteca (Viaje redondo)',
    'Espera de abordaje: 30 min (Terminal Central) · '
        || 'Tiempo estimado de viaje: 20 hrs.',
    TIMESTAMP '2026-12-20 08:00:00',
    15929.00,
    'cancun.jpg'
)
ON CONFLICT (id) DO UPDATE
SET origen = EXCLUDED.origen,
    destino = EXCLUDED.destino,
    fecha_salida = EXCLUDED.fecha_salida,
    precio = EXCLUDED.precio,
    nombre = EXCLUDED.nombre,
    titulo = EXCLUDED.titulo,
    hospedaje = EXCLUDED.hospedaje,
    transporte = EXCLUDED.transporte,
    tiempos = EXCLUDED.tiempos,
    fecha_regreso = EXCLUDED.fecha_regreso,
    precio_anterior = EXCLUDED.precio_anterior,
    imagen_url = EXCLUDED.imagen_url;

INSERT INTO viajes (
    id,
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
VALUES (
    2,
    'Guadalajara',
    'Puerto Vallarta',
    TIMESTAMP '2026-12-15 07:30:00',
    3700.00,
    40,
    'Puerto Vallarta, Jalisco',
    'Viaje a Puerto Vallarta',
    'Hospedaje en Puerto Vallarta',
    'Autobús de Turismo Tesoro Azteca (Viaje redondo)',
    'Salida desde Guadalajara · Viaje redondo',
    TIMESTAMP '2026-12-18 07:30:00',
    4599.00,
    'vallarta.jpg'
)
ON CONFLICT (id) DO UPDATE
SET origen = EXCLUDED.origen,
    destino = EXCLUDED.destino,
    fecha_salida = EXCLUDED.fecha_salida,
    precio = EXCLUDED.precio,
    nombre = EXCLUDED.nombre,
    titulo = EXCLUDED.titulo,
    hospedaje = EXCLUDED.hospedaje,
    transporte = EXCLUDED.transporte,
    tiempos = EXCLUDED.tiempos,
    fecha_regreso = EXCLUDED.fecha_regreso,
    precio_anterior = EXCLUDED.precio_anterior,
    imagen_url = EXCLUDED.imagen_url;

SELECT setval(
    pg_get_serial_sequence('viajes', 'id'),
    GREATEST((SELECT MAX(id) FROM viajes), 1)
);

INSERT INTO destinos (nombre, descripcion, imagen_url, precio, destacado)
SELECT
    'Cancún',
    'Tour Cancún Todo Incluido',
    'cancun.jpg',
    2400.00,
    TRUE
WHERE NOT EXISTS (
    SELECT 1 FROM destinos WHERE nombre = 'Cancún' AND imagen_url = 'cancun.jpg'
);

INSERT INTO destinos (nombre, descripcion, imagen_url, precio, destacado)
SELECT
    'Teotihuacán',
    'Riqueza cultural y natural de México',
    'teotihuacan.jpg',
    1970.00,
    TRUE
WHERE NOT EXISTS (
    SELECT 1
    FROM destinos
    WHERE nombre = 'Teotihuacán' AND imagen_url = 'teotihuacan.jpg'
);

INSERT INTO destinos (nombre, descripcion, imagen_url, precio, destacado)
SELECT
    'Caribe',
    'Rutas turísticas en autobús cómodas, seguras y accesibles',
    'caribe.jpg',
    3700.00,
    TRUE
WHERE NOT EXISTS (
    SELECT 1 FROM destinos WHERE nombre = 'Caribe' AND imagen_url = 'caribe.jpg'
);

INSERT INTO paquetes (
    nombre,
    destino,
    fecha_inicio,
    fecha_fin,
    precio,
    imagen_url,
    incluye
)
SELECT
    'Oaxaca, México',
    'Oaxaca',
    DATE '2027-01-15',
    DATE '2027-01-18',
    3700.00,
    'oaxaca.jpg',
    'Autobús de Turismo Tesoro Azteca (Viaje redondo);Hospedaje'
WHERE NOT EXISTS (
    SELECT 1 FROM paquetes WHERE nombre = 'Oaxaca, México' AND imagen_url = 'oaxaca.jpg'
);

INSERT INTO paquetes (
    nombre,
    destino,
    fecha_inicio,
    fecha_fin,
    precio,
    imagen_url,
    incluye
)
SELECT
    'Chiapas',
    'Chiapas',
    DATE '2027-02-05',
    DATE '2027-02-08',
    1970.00,
    'chiapas.jpg',
    'Autobús de Turismo Tesoro Azteca (Viaje redondo);Hospedaje'
WHERE NOT EXISTS (
    SELECT 1 FROM paquetes WHERE nombre = 'Chiapas' AND imagen_url = 'chiapas.jpg'
);

INSERT INTO paquetes (
    nombre,
    destino,
    fecha_inicio,
    fecha_fin,
    precio,
    imagen_url,
    incluye
)
SELECT
    'Cancún',
    'Cancún',
    DATE '2027-03-15',
    DATE '2027-03-20',
    2400.00,
    'package-cancun.jpg',
    'Hotel Krystal Grand Cancún (Todo Incluido);'
        || 'Autobús de Turismo Tesoro Azteca (Viaje redondo)'
WHERE NOT EXISTS (
    SELECT 1
    FROM paquetes
    WHERE nombre = 'Cancún' AND imagen_url = 'package-cancun.jpg'
);

INSERT INTO ofertas (
    nombre,
    destino,
    precio_original,
    precio_oferta,
    imagen_url,
    vigencia_hasta
)
SELECT
    'Puerto Vallarta',
    'Puerto Vallarta',
    4599.00,
    3700.00,
    'vallarta.jpg',
    DATE '2027-12-31'
WHERE NOT EXISTS (
    SELECT 1
    FROM ofertas
    WHERE nombre = 'Puerto Vallarta' AND imagen_url = 'vallarta.jpg'
);

INSERT INTO ofertas (
    nombre,
    destino,
    precio_original,
    precio_oferta,
    imagen_url,
    vigencia_hasta
)
SELECT
    'Ixtapa Zihuatanejo',
    'Ixtapa Zihuatanejo',
    2499.00,
    1970.00,
    'ixtapa.jpg',
    DATE '2027-12-31'
WHERE NOT EXISTS (
    SELECT 1
    FROM ofertas
    WHERE nombre = 'Ixtapa Zihuatanejo' AND imagen_url = 'ixtapa.jpg'
);

INSERT INTO ofertas (
    nombre,
    destino,
    precio_original,
    precio_oferta,
    imagen_url,
    vigencia_hasta
)
SELECT
    'Cancún',
    'Cancún',
    3199.00,
    2400.00,
    'sayulita.jpg',
    DATE '2027-12-31'
WHERE NOT EXISTS (
    SELECT 1 FROM ofertas WHERE nombre = 'Cancún' AND imagen_url = 'sayulita.jpg'
);

INSERT INTO alojamientos (
    nombre,
    destino,
    precio_noche,
    capacidad,
    disponible,
    imagen_url
)
SELECT
    'Hotel Playa',
    'Playa',
    1800.00,
    4,
    TRUE,
    'hotel.jpg'
WHERE NOT EXISTS (
    SELECT 1 FROM alojamientos WHERE nombre = 'Hotel Playa' AND destino = 'Playa'
);

INSERT INTO alojamientos (
    nombre,
    destino,
    precio_noche,
    capacidad,
    disponible,
    imagen_url
)
SELECT
    'Hotel Krystal Grand Cancún',
    'Cancún',
    2500.00,
    4,
    TRUE,
    'cancun.jpg'
WHERE NOT EXISTS (
    SELECT 1
    FROM alojamientos
    WHERE nombre = 'Hotel Krystal Grand Cancún' AND destino = 'Cancún'
);

INSERT INTO alojamientos (
    nombre,
    destino,
    precio_noche,
    capacidad,
    disponible,
    imagen_url
)
SELECT
    'Hospedaje Oaxaca',
    'Oaxaca',
    1400.00,
    3,
    TRUE,
    'oaxaca.jpg'
WHERE NOT EXISTS (
    SELECT 1
    FROM alojamientos
    WHERE nombre = 'Hospedaje Oaxaca' AND destino = 'Oaxaca'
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
