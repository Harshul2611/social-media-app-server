import express from "express";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express5";
import bodyParser from "body-parser";
import { User } from "./user/index.js";
import { Tweet } from "./tweet/index.js";
import dotenv from "dotenv";
import cors from "cors";
import type { GraphqlContext } from "../interfaces.js";
import { decodedToken } from "../services/jwt.js";

export async function initServer() {
  const app = express();
  app.use(bodyParser.json());
  dotenv.config();
  app.use(cors());

  const server = new ApolloServer<GraphqlContext>({
    typeDefs: `
  ${User.types}
  ${Tweet.types}

    type Query {
    ${User.queries}
    ${Tweet.query}
    }
    type Mutation{
    ${Tweet.mutations}
    }
  `,
    resolvers: {
      Query: {
        ...User.resolvers.Query,
        ...Tweet.resolvers.Query, 
      },
      Mutation: {
        ...Tweet.resolvers.Mutation,
      },
      Tweet: {
        ...Tweet.resolvers.Tweet,
      },
      User: {
        ...User.resolvers.User,
      },
    },
  });

  await server.start();

  app.use(
    "/apollo",
    expressMiddleware(server, {
      context: async ({ req, res }) => {
        const authHeader = req.headers.authorization || "";
        const token = authHeader.startsWith("Bearer ")
          ? authHeader.split(" ")[1]
          : "";

        let user = null;
        if (token) {
          try {
            user = decodedToken(token);
          } catch (error: any) {
            console.error("Invalid JWT: ", error.message);
          }
        }

        return {
          user,
        };
      },
    })
  );

  return app;
}
