import {Router} from 'express'
import prisma from "../lib/prisma.js"
import {z} from 'zod'
import bcrypt from 'bcryptjs'
import {authMiddleware} from '../middleware/auth.middleware.js'
import {roleMiddleware} from '../middleware/role.middleware.js'

const restaurantRouter = Router()


// VALIDACIONES CON ZOD

const mesaSchema = z.object({
  numero: z.number().int().positive("El número de mesa debe ser un entero positivo"),
  capacidad: z.number().int().positive("La capacidad debe ser un número positivo")
});

const reservacionSchema = z.object({
  mesaId: z.number().int().positive("ID de mesa inválido"),
  fecha: z.string().datetime("La fecha debe tener un formato ISO válido"),
  hora: z.string().min(1, "La franja horaria es requerida"),
  comensales: z.number().int().positive("El número de comensales debe ser positivo")
});

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ success: false, errors: result.error.flatten().fieldErrors });
  }
  next();
};

// ENDPOINTS DE MESAS (/api/mesas)

// GET /api/mesas -> Listar mesas (Público)
restaurantRouter.get('/mesas', getMesas);

// GET /api/mesas/:id -> Detalle de una mesa específica (Público)
restaurantRouter.get('/mesas/:id', getMesaById);

// POST /api/mesas -> Crear una nueva mesa (🔒 Solo ADMIN)
restaurantRouter.post(
  '/mesas', 
  authMiddleware, 
  roleMiddleware(['ADMIN']), // Aquí se inyecta el control de rol
  validate(mesaSchema), 
  createMesa
);


// ENDPOINTS DE RESERVACIONES (/api/reservaciones)


// POST /api/reservaciones -> Crear reservación (Protegido para clientes/usuarios logueados)
restaurantRouter.post('/reservaciones', authMiddleware, validate(reservacionSchema), createReservacion);

// GET /api/reservaciones/mis -> Ver mis reservaciones (Protegido)
restaurantRouter.get('/reservaciones/mis', authMiddleware, getMisReservaciones);

export default restaurantRouter;