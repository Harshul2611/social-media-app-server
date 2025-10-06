import axios from "axios";
import prisma from "../prismaClient.js";
import { generateTokenForUser } from "../../services/jwt.js";
import type { GraphqlContext } from "../../interfaces.js";
import type { User } from "@prisma/client";
import {
  verifyGoogleTokenService,
  getUserByIdService,
} from "../../services/user.js";

interface GoogleTokenResult {
  iss: string;
  azp: string;
  aud: string;
  sub: string;
  email: string;
  email_verified: string;
  nbf: string;
  name: string;
  picture: string;
  given_name: string;
  family_name: string;
  iat: string;
  exp: string;
  jti: string;
  alg: string;
  kid: string;
  typ: string;
}

export const resolvers = {
  Query: {
    verifyGoogleToken: async (parent: any, { token }: { token: string }) => {
      const resultToken = await verifyGoogleTokenService(token);
      return resultToken;
    },
    getCurrentUser: async (
      parent: any,
      args: any,
      contextVal: GraphqlContext
    ) => {
      const id = contextVal?.user?.id;
      if (!id) return null;

      const user = await getUserByIdService(id);
      return user;
    },
    getUserById: async (
      parent: any,
      { id }: { id: string },
      contextVal: GraphqlContext
    ) => {
      const user = await getUserByIdService(id);
      return user;
    },
  },
  User: {
    tweets: (parent: User) => {
      return prisma.tweet.findMany({ where: { authorId: parent.id } });
    },
  },
};
