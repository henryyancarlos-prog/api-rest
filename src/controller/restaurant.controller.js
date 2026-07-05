import prisma from '../lib/prisma.js';

// CONTROLADORES DE MESAS (TABLES)

export const getMesas = async (req, res) => {
  try {
    const { status } = req.query;
    const tables = await prisma.table.findMany({
      where: status ? { status } : {}
    });
    res.status(200).json(tables);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const createMesa = async (req, res) => {
  try {
    if (req.user.role !== 'ADMIN') return res.status(403).json({ message: 'Access denied. Admin required.' });
    const { number, capacity } = req.body;
    const newTable = await prisma.table.create({
      data: { number: parseInt(number), capacity: parseInt(capacity) }
    });
    res.status(201).json(newTable);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// CONTROLADORES DE RESERVACIONES (RESERVATIONS)

export const createReservacion = async (req, res) => {
  try {
    const { tableId, date, timeSlot, guests } = req.body;
    const userId = req.user.id;

    // Validar disponibilidad
    const conflict = await prisma.reservation.findFirst({
      where: {
        tableId: parseInt(tableId),
        date: new Date(date),
        timeSlot,
        status: 'CONFIRMED'
      }
    });

    if (conflict) {
      return res.status(400).json({ message: 'This table is already reserved for this date and time.' });
    }

    const newReservation = await prisma.reservation.create({
      data: {
        userId,
        tableId: parseInt(tableId),
        date: new Date(date),
        timeSlot,
        guests: parseInt(guests)
      }
    });
    res.status(201).json(newReservation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getMisReservaciones = async (req, res) => {
  try {
    const myReservations = await prisma.reservation.findMany({
      where: { userId: req.user.id },
      include: { table: true }
    });
    res.status(200).json(myReservations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};