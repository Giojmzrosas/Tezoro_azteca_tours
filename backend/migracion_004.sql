BEGIN;

ALTER TABLE viajes ADD COLUMN IF NOT EXISTS tipo VARCHAR(20) DEFAULT 'ciudad';
ALTER TABLE alojamientos ADD COLUMN IF NOT EXISTS tipo VARCHAR(20) DEFAULT 'ciudad';
ALTER TABLE viajes ALTER COLUMN tipo TYPE VARCHAR(20),
    ALTER COLUMN tipo SET DEFAULT 'ciudad';
ALTER TABLE alojamientos ALTER COLUMN tipo TYPE VARCHAR(20),
    ALTER COLUMN tipo SET DEFAULT 'ciudad';

UPDATE viajes
SET tipo = CASE
    WHEN LOWER(TRIM(destino)) = 'teotihuacán' THEN 'pueblo_magico'
    WHEN LOWER(TRIM(destino)) IN (
        'cancún', 'puerto vallarta', 'caribe', 'ixtapa zihuatanejo'
    ) THEN 'playa'
    ELSE 'ciudad'
END
WHERE tipo IS DISTINCT FROM CASE
    WHEN LOWER(TRIM(destino)) = 'teotihuacán' THEN 'pueblo_magico'
    WHEN LOWER(TRIM(destino)) IN (
        'cancún', 'puerto vallarta', 'caribe', 'ixtapa zihuatanejo'
    ) THEN 'playa'
    ELSE 'ciudad'
END;

UPDATE alojamientos
SET tipo = CASE
    WHEN LOWER(TRIM(destino)) IN ('playa', 'cancún') THEN 'playa'
    WHEN LOWER(TRIM(destino)) = 'teotihuacán' THEN 'pueblo_magico'
    ELSE 'ciudad'
END
WHERE tipo IS DISTINCT FROM CASE
    WHEN LOWER(TRIM(destino)) IN ('playa', 'cancún') THEN 'playa'
    WHEN LOWER(TRIM(destino)) = 'teotihuacán' THEN 'pueblo_magico'
    ELSE 'ciudad'
END;

ALTER TABLE viajes ALTER COLUMN tipo SET NOT NULL;
ALTER TABLE alojamientos ALTER COLUMN tipo SET NOT NULL;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = 'viajes'::regclass AND conname = 'viajes_tipo_check'
    ) THEN
        ALTER TABLE viajes ADD CONSTRAINT viajes_tipo_check
            CHECK (tipo IN ('pueblo_magico', 'ciudad', 'playa'));
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = 'alojamientos'::regclass AND conname = 'alojamientos_tipo_check'
    ) THEN
        ALTER TABLE alojamientos ADD CONSTRAINT alojamientos_tipo_check
            CHECK (tipo IN ('pueblo_magico', 'ciudad', 'playa'));
    END IF;
END $$;

COMMIT;