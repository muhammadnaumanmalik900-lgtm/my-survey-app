import { PrismaClient } from "../app/generated/prisma";
const prisma = new PrismaClient();
async function main() {
  await prisma.question.createMany({
    data: [
      {title: "What's your favorite color?", description: "I want to know your favorite color."},
      {title: "What motivates you the most for work?", description: "I want to know your motivation."}
    ]
  })
}

main().catch(e => {
  console.error(e);
  process.exit(1);
}).finally(async () => {
  await prisma.$disconnect();
});