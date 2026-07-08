-- ============================================
-- Schema: API REST - Sistema de Reservaciones
-- Basado en prisma/schema.prisma
-- ============================================

-- Tabla: users
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "firstname" TEXT NOT NULL,
    "lastname" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "phone" TEXT,
    "role" TEXT NOT NULL DEFAULT 'CLIENTE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- Tabla: mesas
CREATE TABLE "mesas" (
    "id" SERIAL NOT NULL,
    "numero" INTEGER NOT NULL,
    "capacidad" INTEGER NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'DISPONIBLE',

    CONSTRAINT "mesas_pkey" PRIMARY KEY ("id")
);

-- Tabla: reservaciones
CREATE TABLE "reservaciones" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "mesaId" INTEGER NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL,
    "hora" TEXT NOT NULL,
    "comensales" INTEGER NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'PENDIENTE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "reservaciones_pkey" PRIMARY KEY ("id")
);

-- Índices únicos
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");
CREATE UNIQUE INDEX "mesas_numero_key" ON "mesas"("numero");

-- Llaves foráneas
ALTER TABLE "reservaciones"
  ADD CONSTRAINT "reservaciones_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "users"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "reservaciones"
  ADD CONSTRAINT "reservaciones_mesaId_fkey"
  FOREIGN KEY ("mesaId") REFERENCES "mesas"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

-- ============================================
-- Valores válidos esperados (manejados a nivel de aplicación, no como ENUM en BD):
--   users.role        -> 'CLIENTE' | 'ADMIN'
--   mesas.estado      -> 'DISPONIBLE' | 'INACTIVA'
--   reservaciones.estado -> 'PENDIENTE' | 'CONFIRMADA' | 'CANCELADA'
-- ============================================

-- ============================================
-- SEED (datos de prueba)
-- Nota: las contraseñas deben ir encriptadas con bcrypt.
-- Para generar el seed con hashes reales, ejecutar:
--   pnpm prisma db seed
-- (ver prisma/seed.js). Ese script inserta estos mismos
-- datos usando bcrypt en tiempo de ejecución.
-- ============================================

-- Mesas de ejemplo
INSERT INTO "mesas" ("numero", "capacidad", "estado") VALUES
  (1, 2, 'DISPONIBLE'),
  (2, 4, 'DISPONIBLE'),
  (3, 4, 'DISPONIBLE'),
  (4, 6, 'DISPONIBLE'),
  (5, 8, 'DISPONIBLE');
