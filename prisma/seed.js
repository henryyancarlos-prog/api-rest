import bcrypt from 'bcryptjs';
import prisma from '../src/lib/prisma.js';

async function main() {
  console.log('🌱 Iniciando seed...');

  // --- Usuarios ---
  const adminPassword = await bcrypt.hash('admin123', 12);
  const clientePassword = await bcrypt.hash('cliente123', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@restaurante.com' },
    update: {},
    create: {
      firstname: 'Admin',
      lastname: 'Principal',
      email: 'admin@restaurante.com',
      password: adminPassword,
      phone: '00000000',
      role: 'ADMIN',
    },
  });

  const cliente = await prisma.user.upsert({
    where: { email: 'cliente@example.com' },
    update: {},
    create: {
      firstname: 'Cliente',
      lastname: 'Demo',
      email: 'cliente@example.com',
      password: clientePassword,
      phone: '11111111',
      role: 'CLIENTE',
    },
  });

  console.log('✅ Usuarios creados:', { admin: admin.email, cliente: cliente.email });

  // --- Mesas ---
  const mesasData = [
    { numero: 1, capacidad: 2 },
    { numero: 2, capacidad: 4 },
    { numero: 3, capacidad: 4 },
    { numero: 4, capacidad: 6 },
    { numero: 5, capacidad: 8 },
  ];

  for (const mesa of mesasData) {
    await prisma.mesa.upsert({
      where: { numero: mesa.numero },
      update: {},
      create: { ...mesa, estado: 'DISPONIBLE' },
    });
  }

  console.log('✅ Mesas creadas:', mesasData.length);

  // --- Reservación de ejemplo ---
  const mesa1 = await prisma.mesa.findUnique({ where: { numero: 1 } });

  await prisma.reservacion.create({
    data: {
      userId: cliente.id,
      mesaId: mesa1.id,
      fecha: new Date('2026-08-01T00:00:00.000Z'),
      hora: '19:00',
      comensales: 2,
      estado: 'PENDIENTE',
    },
  });

  console.log('✅ Reservación de ejemplo creada');
  console.log('🌱 Seed completado con éxito');
  console.log('');
  console.log('Credenciales de prueba:');
  console.log('  ADMIN   -> admin@restaurante.com / admin123');
  console.log('  CLIENTE -> cliente@example.com / cliente123');
}

main()
  .catch((e) => {
    console.error('❌ Error en el seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
