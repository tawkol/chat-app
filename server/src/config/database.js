import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient({
  log:
    process.env.NODE_ENV === "development"
      ? ["error", "warn"] // Removed "query" for cleaner logs
      : ["error"],
});

// Handle disconnection gracefully
process.on("beforeExit", async () => {
  await prisma.$disconnect();
});

export default prisma;
