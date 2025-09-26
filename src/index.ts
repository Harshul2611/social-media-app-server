import { initServer } from "./app/index.js";
import prisma from "./app/prismaClient.js";

async function init() {
  const app = await initServer();
  await prisma.$connect();
  console.log("Databae cnnected");
  app.listen(8000, () => {
    console.log(`Server is listening on port ${8000}`);
  });
}

init();
