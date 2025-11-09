// src/db/prisma.js または src/db/prisma.ts に対応するファイルが存在するか確認
// インポート部分
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
export { prisma };
