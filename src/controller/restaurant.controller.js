import prisma from '../lib/prisma.js';


// CONTROLADORES DE MESAS (TABLES)

export const getMesas = async (req, res) => {
  try {
    const { estado } = req.query; 
    const mesas = await prisma.mesa.findMany({
      where: estado ? { estado } : {}
    });
    res.status(200).json({ success: true, data: mesas });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getMesaById = async (req, res) => {
  try {
    const mesa = await prisma.mesa.findUnique({
      where: { id: parseInt(req.params.id) }
    });
    if (!mesa) return res.status(404).json({ success: false, message: "Mesa no encontrada" });
    res.status(200).json({ success: true, data: mesa });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const createMesa = async (req, res) => {
  try {
    const { numero, capacidad } = req.body;
    const nuevaMesa = await prisma.mesa.create({
      data: { 
        numero: parseInt(numero), 
        capacidad: parseInt(capacidad),
        estado: 'DISPONIBLE'
      }
    });
    res.status(201).json({ success: true, data: nuevaMesa });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// CONTROLADORES DE RESERVACIONES (RESERVATIONS)

export const createReservacion = async (req, res) => {
  try {
    const { mesaId, fecha, hora, comensales } = req.body;
    const fechaObj = new Date(fecha);

    // Validar disponibilidad de la mesa
    const conflicto = await prisma.reservacion.findFirst({
      where: {
        mesaId: parseInt(mesaId),
        fecha: fechaObj,
        hora: hora,
        estado: { not: 'CANCELADA' }
      }
    });

    if (conflicto) {
      return res.status(400).json({ 
        success: false, 
        message: "Lo sentimos, esta mesa ya tiene una reservación activa en este horario." 
      });
    }

    // Crear la reservación ligada al usuario autenticado
    const nuevaReserva = await prisma.reservacion.create({
      data: {
        userId: req.user.id,
        mesaId: parseInt(mesaId),
        fecha: fechaObj,
        hora,
        comensales: parseInt(comensales),
        estado: 'PENDIENTE'
      }
    });

    res.status(201).json({ success: true, data: nuevaReserva });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getMisReservaciones = async (req, res) => {
  try {
    const misReservas = await prisma.reservacion.findMany({
      where: { userId: req.user.id },
      include: { mesa: true } 
    });
    res.status(200).json({ success: true, data: misReservas });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};