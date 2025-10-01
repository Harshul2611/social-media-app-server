import type { Tweet } from "@prisma/client";
import type { GraphqlContext } from "../../interfaces.js";
import prisma from "../prismaClient.js";

export interface CreateTweetPayload {
  content: string;
  imageUrl?: string;
}

export const resolvers = {
  Mutation: {
    createTweet: async (
      parent: any,
      { payload }: { payload: CreateTweetPayload },
      contextVal: GraphqlContext
    ) => {
      if (!contextVal.user) {
        throw new Error("User not authenticated");
      }

      const tweet = await prisma.tweet.create({
        data: {
          content: payload.content,
          imageUrl: payload.imageUrl ?? null,
          author: { connect: { id: contextVal.user.id } },
        },
      });

      return tweet;
    },
  },
  Tweet: {
    author: (parent: Tweet) => {
      return prisma.user.findUnique({ where: { id: parent.authorId } });
    },
  },
  Query: {
    getAllTweets: async () => {
      return await prisma.tweet.findMany({ orderBy: { createdAt: "desc" } });
    },
  },
};
