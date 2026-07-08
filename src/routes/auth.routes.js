import {Router} from 'express'
import {success, z} from 'zod'
import bcrypt from 'bcryptjs'
import prisma from '../lib/prisma.js'
import jwt from 'jsonwebtoken'
import {authMiddleware} from '../middleware/auth.middleware.js'

const authRouter = Router()

const registerSchema = z.object({
  firstname: z.string().min(3, "El nombre debe tener mínimo 3 caracteres"),
  lastname: z.string().min(3, "El apellido debe tener mínimo 3 caracteres"),
  email: z.string().email("Email inválido").trim().toLowerCase(),
  password: z.string().min(8, "La clave debe tener mínimo 8 caracteres"),
  phone: z.string().optional()
});

const loginSchema = z.object({
  email: z.string().email("El email enviado es inválido"),
  password: z.string().min(8, "La clave es muy corta")
});

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ success: false, errors: result.error.flatten().fieldErrors });
  }
  next();
};

// POST /api/auth/register
authRouter.post('/register', validate(registerSchema), async (req, res) => {
  try {
    const { firstname, lastname, email, password, phone } = req.body;
    
    const userExists = await prisma.user.findUnique({ where: { email } });
    if (userExists) return res.status(400).json({ success: false, message: "El email ya existe" });

    const hashedPassword = await bcrypt.hash(password, 12);
    const newUser = await prisma.user.create({
      data: { firstname, lastname, email, password: hashedPassword, phone, role: 'CLIENTE' }
    });

    const {
      password: _, ...userSinPassword} = newUser;
      res.status(201).json({ success: true, data: userSinPassword });
    
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/auth/login
authRouter.post('/login', validate(loginSchema), async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ success: false, message: "Credenciales inválidas" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ success: false, message: "Credenciales inválidas" });

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '8h' });
    res.status(200).json({ success: true, token });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/auth/perfil
authRouter.get('/perfil', authMiddleware, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default authRouter