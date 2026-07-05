import {Router} from 'express'
import prisma from "../lib/prisma.js"
import {z} from 'zod'
import bcrypt from 'bcryptjs'
import {authMiddleware} from '../middleware/auth.middleware.js'


const restaurantRouter = Router()


// VALIDACIONES CON ZOD

const mesaSchema = z.object({
  number: z.number().int().positive("El número de mesa debe ser un entero positivo"),
  capacity: z.number().int().positive("La capacidad debe ser un número positivo")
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

// GET /api/mesas -> Listar mesas con filtro opcional de estado (?estado=PENDIENETE)
restaurantRouter.get('/mesas', async (req, res) => {
  try {
    const { estado } = req.query;
    const mesas = await prisma.mesa.findMany({
      where: estado ? { estado } : {}
    });
    res.status(200).json({ success: true, data: mesas });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/mesas/:id -> Detalle de una mesa específica
restaurantRouter.get('/mesas/:id', async (req, res) => {
  try {
    const mesa = await prisma.mesa.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!mesa) return res.status(404).json({ success: false, message: "Mesa no encontrada" });
    res.status(200).json({ success: true, data: mesa });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/mesas -> Crear nueva mesa (Solo Admin)
restaurantRouter.post('/mesas', authMiddleware, validate(mesaSchema), async (req, res) => {
  try {
    if (req.user.role !== 'ADMIN') return res.status(403).json({ success: false, message: "Acceso denegado" });
    const { number, capacity } = req.body;
    const nuevaMesa = await prisma.mesa.create({
      data: { number, capacity }
    });
    res.status(201).json({ success: true, data: nuevaMesa });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT /api/mesas/:id -> Actualizar datos de una mesa (Solo Admin)
restaurantRouter.put('/mesas/:id', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'ADMIN') return res.status(403).json({ success: false, message: "Acceso denegado" });
    const { number, capacity } = req.body;
    const mesaActualizada = await prisma.mesa.update({
      where: { id: parseInt(req.params.id) },
      data: { number, capacity }
    });
    res.status(200).json({ success: true, data: mesaActualizada });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE /api/mesas/:id -> Desactivar o eliminar mesa (Solo Admin)
restaurantRouter.delete('/mesas/:id', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'ADMIN') return res.status(403).json({ success: false, message: "Acceso denegado" });
    await prisma.mesa.delete({ where: { id: parseInt(req.params.id) } });
    res.status(200).json({ success: true, message: "Mesa eliminada con éxito" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ENDPOINTS DE RESERVACIONES (/api/reservaciones)

// POST /api/reservaciones -> Crear reservación (Cliente - Valida disponibilidad)
restaurantRouter.post('/reservaciones', authMiddleware, validate(reservacionSchema), async (req, res) => {
  try {
    const { mesaId, fecha, hora, comensales } = req.body;
    const fechaObj = new Date(fecha);

    // Validar conflicto de reserva
    const conflicto = await prisma.mesa.findFirst({
      where: {
        mesaId: mesaId.toString(),
        fecha: fechaObj,
        hora,
        estado: 'CONFIRMED'
      }
    });

    if (conflicto) {
      return res.status(400).json({ success: false, message: "La mesa ya está ocupada en esa fecha y horario." });
    }

    const nuevaReserva = await prisma.mesa.create({
      data: {
        userId: req.user.id.toString(),
        mesaId: mesaId.toString(),
        fecha: fechaObj,
        hora,
        comensales,
        estado: 'PENDIENTE'
      }
    });

    res.status(201).json({ success: true, data: nuevaReserva });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/reservaciones/mis -> Ver mis propias reservaciones (Cliente)
restaurantRouter.get('/reservaciones/mis', authMiddleware, async (req, res) => {
  try {
    const misReservas = await prisma.mesa.findMany({
      where: { userId: req.user.id.toString() }
    });
    res.status(200).json({ success: true, data: misReservas });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/reservaciones -> Ver todas las reservaciones con filtros (Solo Admin)
restaurantRouter.get('/reservaciones', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'ADMIN') return res.status(403).json({ success: false, message: "Acceso denegado" });
    const todasReservas = await prisma.mesa.findMany();
    res.status(200).json({ success: true, data: todasReservas });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT /api/reservaciones/:id/estado -> Cambiar estado de reservación (Solo Admin)
restaurantRouter.put('/reservaciones/:id/estado', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'ADMIN') return res.status(403).json({ success: false, message: "Acceso denegado" });
    const { estado } = req.body; // PENDIENTE, OCUPADA, RESERVADA
    const reservaActualizada = await prisma.mesa.update({
      where: { id: parseInt(req.params.id) },
      data: { estado }
    });
    res.status(200).json({ success: true, data: reservaActualizada });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE /api/reservaciones/:id -> Cancelar propia reservación (Cliente)
restaurantRouter.delete('/reservaciones/:id', authMiddleware, async (req, res) => {
  try {
    const reserva = await prisma.mesa.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!reserva) return res.status(404).json({ success: false, message: "Reservación no encontrada" });
    
    // Verificar que le pertenezca al usuario
    if (reserva.userId !== req.user.id.toString()) {
      return res.status(403).json({ success: false, message: "No tienes permiso para cancelar esta reserva" });
    }

    await prisma.mesa.delete({ where: { id: parseInt(req.params.id) } });
    res.status(200).json({ success: true, message: "Reservación cancelada con éxito" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default restaurantRouter