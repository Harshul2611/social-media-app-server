import axios from "axios";
import prisma from "../prismaClient.js";
import { generateTokenForUser } from "../../services/jwt.js";
import type { GraphqlContext } from "../../interfaces.js";
import type { User } from "@prisma/client";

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
      const googleToken = token;
      const googleOauthURL = new URL("https://oauth2.googleapis.com/tokeninfo");
      googleOauthURL.searchParams.set("id_token", googleToken);

      const { data } = await axios.get<GoogleTokenResult>(
        googleOauthURL.toString(),
        {
          responseType: "json",
        }
      );

      const user = await prisma.user.findUnique({
        where: {
          email: data.email,
        },
      });

      if (!user) {
        await prisma.user.create({
          data: {
            email: data.email,
            firstName: data.given_name,
            lastName: data.family_name,
            profileImageURL: data.picture,
          },
        });
      }

      const userInDb = await prisma.user.findUnique({
        where: { email: data.email },
      });

      if (!userInDb) {
        throw new Error("User not found");
      }

      const userToken = generateTokenForUser(userInDb);

      return userToken;
    },
    getCurrentUser: async (
      parent: any,
      args: any,
      contextVal: GraphqlContext
    ) => {
      const id = contextVal?.user?.id;
      if (!id) return null;

      const user = await prisma.user.findUnique({ where: { id } });
      return user;
    },
  },
  User: {
    tweets: (parent: User) => {
      return prisma.tweet.findMany({ where: { authorId: parent.id } });
    },
  },
};
