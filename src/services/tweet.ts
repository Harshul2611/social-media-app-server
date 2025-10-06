import prisma from "../app/prismaClient.js";

export interface CreateTweetPayload {
  content: string;
  imageUrl?: string;
  id: string;
}

export const CreateTweetService = async (data: CreateTweetPayload) => {
  const tweet = await prisma.tweet.create({
    data: {
      content: data?.content,
      imageUrl: data?.imageUrl || "",
      author: { connect: { id: data?.id } },
    },
  });

  return tweet;
};

export const GetAllTweetsService = async () => {
  return await prisma.tweet.findMany({ orderBy: { createdAt: "desc" } });
};
