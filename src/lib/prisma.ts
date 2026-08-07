import { PrismaClient } from '@prisma/client';

// Em desenvolvimento o hot-reload do Next recria módulos a cada alteração; sem o
// cache no `globalThis` acumular-se-iam ligações à base de dados até esgotar o pool.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
