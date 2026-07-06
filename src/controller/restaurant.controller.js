import prisma from '../lib/prisma.js';

// // CONTROLADORES DE MESAS (TABLES)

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
//ppp CONTROLADORES DE RESERVACIONES

export const createReservacion = async (req, res) => {
    try {
        const { mesaId, fecha, hora, comensales } = req.body;
        const userId = req.user.id;

        const mesa = await prisma.mesa.findUnique({
            where: { id: parseInt(mesaId) }
        });

        if (!mesa) {
            return res.status(404).json({ success: false, message: "Mesa no encontrada" });
        }

        if (mesa.estado !== 'DISPONIBLE') {
            return res.status(400).json({ success: false, message: "La mesa no está disponible" });
        }

        if (comensales > mesa.capacidad) {
            return res.status(400).json({ success: false, message: "La mesa no tiene capacidad suficiente" });
        }

        const nuevaReservacion = await prisma.reservacion.create({
            data: {
                userId,
                mesaId: parseInt(mesaId),
                fecha: new Date(fecha),
                hora,
                comensales: parseInt(comensales),
                estado: 'PENDIENTE'
            }
        });

        res.status(201).json({ success: true, data: nuevaReservacion });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

export const getMisReservaciones = async (req, res) => {
    try {
        const userId = req.user.id;
        const reservaciones = await prisma.reservacion.findMany({
            where: { userId },
            include: { mesa: true }
        });
        res.status(200).json({ success: true, data: reservaciones });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

export const updateMesa = async (req, res) => {
    try {
        const { numero, capacidad, estado } = req.body;
        const mesa = await prisma.mesa.update({
            where: { id: parseInt(req.params.id) },
            data: {
                ...(numero && { numero: parseInt(numero) }),
                ...(capacidad && { capacidad: parseInt(capacidad) }),
                ...(estado && { estado })
            }
        });
        res.status(200).json({ success: true, data: mesa });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

export const deleteMesa = async (req, res) => {
    try {
        const mesa = await prisma.mesa.update({
            where: { id: parseInt(req.params.id) },
            data: { estado: 'INACTIVA' }
        });
        res.status(200).json({ success: true, message: "Mesa desactivada", data: mesa });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

export const getAllReservaciones = async (req, res) => {
    try {
        const { estado, mesaId, fecha } = req.query;
        const reservaciones = await prisma.reservacion.findMany({
            where: {
                ...(estado && { estado }),
                ...(mesaId && { mesaId: parseInt(mesaId) }),
                ...(fecha && { fecha: new Date(fecha) })
            },
            include: { user: true, mesa: true }
        });
        res.status(200).json({ success: true, data: reservaciones });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

export const updateEstadoReservacion = async (req, res) => {
    try {
        const { estado } = req.body;
        const reservacion = await prisma.reservacion.update({
            where: { id: parseInt(req.params.id) },
            data: { estado }
        });
        res.status(200).json({ success: true, data: reservacion });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

export const cancelarReservacion = async (req, res) => {
    try {
        const reservacion = await prisma.reservacion.findUnique({
            where: { id: parseInt(req.params.id) }
        });

        if (!reservacion) {
            return res.status(404).json({ success: false, message: "Reservación no encontrada" });
        }

        if (reservacion.userId !== req.user.id) {
            return res.status(403).json({ success: false, message: "No puedes cancelar una reservación que no es tuya" });
        }

        const actualizada = await prisma.reservacion.update({
            where: { id: parseInt(req.params.id) },
            data: { estado: 'CANCELADA' }
        });

        res.status(200).json({ success: true, message: "Reservación cancelada", data: actualizada });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};