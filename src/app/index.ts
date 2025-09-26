import express from "express";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express5";
import bodyParser from "body-parser";
import { User } from "./user/index.js";
import dotenv from "dotenv";
import cors from "cors";

export async function initServer() {
  const app = express();
  app.use(bodyParser.json());
  dotenv.config();
  app.use(cors());

  const server = new ApolloServer({
    typeDefs: `
  ${User.types}
    type Query{
    ${User.queries}
  }
  `,
    resolvers: {
      Query: {
        ...User.resolvers.queries,
      },
    },
  });

  await server.start();

  app.use("/apollo", expressMiddleware(server));

  return app;
}
