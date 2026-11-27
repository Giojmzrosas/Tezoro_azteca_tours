ALTER TABLE viajes
    ADD COLUMN IF NOT EXISTS nombre VARCHAR(100),
    ADD COLUMN IF NOT EXISTS titulo VARCHAR(150),
    ADD COLUMN IF NOT EXISTS hospedaje VARCHAR(150),
    ADD COLUMN IF NOT EXISTS transporte VARCHAR(100),
    ADD COLUMN IF NOT EXISTS tiempos VARCHAR(100),
    ADD COLUMN IF NOT EXISTS fecha_regreso TIMESTAMP,
    ADD COLUMN IF NOT EXISTS precio_anterior NUMERIC(10, 2),
    ADD COLUMN IF NOT EXISTS imagen_url VARCHAR(255);

CREATE TABLE IF NOT EXISTS destinos (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    imagen_url VARCHAR(255),
    precio NUMERIC(10, 2),
    destacado BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS paquetes (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    destino VARCHAR(100) NOT NULL,
    fecha_inicio DATE,
    fecha_fin DATE,
    precio NUMERIC(10, 2) NOT NULL,
    imagen_url VARCHAR(255),
    incluye TEXT
);

CREATE TABLE IF NOT EXISTS ofertas (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    destino VARCHAR(100),
    precio_original NUMERIC(10, 2) NOT NULL,
    precio_oferta NUMERIC(10, 2) NOT NULL,
    imagen_url VARCHAR(255),
    vigencia_hasta DATE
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

UPDATE viajes
SET origen = 'Ciudad de México',
    destino = 'Cancún',
    fecha_salida = TIMESTAMP '2026-12-15 08:00:00',
    fecha_regreso = TIMESTAMP '2026-12-20 08:00:00',
    precio = 11150.00,
    nombre = 'Cancún, Quintana Roo',
    titulo = 'Tour Cancún Todo Incluido',
    hospedaje = 'Hotel Krystal Grand Cancún (Todo Incluido)',
    transporte = 'Autobús de Turismo Tesoro Azteca (Viaje redondo)',
    tiempos = 'Espera de abordaje: 30 min (Terminal Central) · '
        || 'Tiempo estimado de viaje: 20 hrs.',
    precio_anterior = 15929.00,
    imagen_url = 'cancun.jpg'
WHERE id = 1;

UPDATE viajes
SET origen = 'Guadalajara',
    destino = 'Puerto Vallarta',
    fecha_salida = TIMESTAMP '2026-12-15 07:30:00',
    fecha_regreso = TIMESTAMP '2026-12-18 07:30:00',
    precio = 3700.00,
    nombre = 'Puerto Vallarta, Jalisco',
    titulo = 'Viaje a Puerto Vallarta',
    hospedaje = 'Hospedaje en Puerto Vallarta',
    transporte = 'Autobús de Turismo Tesoro Azteca (Viaje redondo)',
    tiempos = 'Salida desde Guadalajara · Viaje redondo',
    precio_anterior = 4599.00,
    imagen_url = 'vallarta.jpg'
WHERE id = 2;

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
