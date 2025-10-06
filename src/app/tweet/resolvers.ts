import type { Tweet } from "@prisma/client";
import type { GraphqlContext } from "../../interfaces.js";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import prisma from "../prismaClient.js";
import { getUserByIdService } from "../../services/user.js";
import {
  CreateTweetService,
  GetAllTweetsService,
  type CreateTweetPayload,
} from "../../services/tweet.js";

const s3Client = new S3Client({
  region: process.env.AWS_DEFAULT_REGION || "",
});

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

      const tweet = await CreateTweetService({
        ...payload,
        id: contextVal?.user?.id,
      });

      return tweet;
    },
  },
  Tweet: {
    author: async (parent: Tweet) => {
      return await getUserByIdService(parent?.authorId);
    },
  },
  Query: {
    getAllTweets: async () => {
      return await GetAllTweetsService();
    },
    getSignedUrlForTweet: async (
      parent: any,
      { imageType, imageName }: { imageType: string; imageName: string },
      contextVal: GraphqlContext
    ) => {
      if (!contextVal.user || !contextVal.user.id) {
        throw new Error("UnAuthenticated");
      }
      const allowedImageType = [
        "image/jpg",
        "image/jpeg",
        "image/png",
        "image/webp",
      ];
      if (!allowedImageType.includes(imageType)) {
        throw new Error("Unsupported image type");
      }

      const putObjectCommand = new PutObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET,
        Key: `uploads/${
          contextVal?.user?.id
        }/tweets/${imageName}-${Date.now().toString()}.${imageType}`,
      });

      const signedUrl = await getSignedUrl(s3Client, putObjectCommand);
      return signedUrl;
    },
  },
};
