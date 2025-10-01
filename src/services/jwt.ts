import type { User } from "@prisma/client";
import jwt from "jsonwebtoken";
import type { JWTUser } from "../interfaces.js";

const secret = process.env.JWT_SECRET;

if (!secret) {
  throw new Error("JWT secret is not defined");
}

export const generateTokenForUser = (user: User) => {
  const payload: JWTUser = {
    id: user?.id,
    email: user?.email,
  };

  const token = jwt.sign(payload, secret, {
    expiresIn: "1d",
  });

  return token;
};

export const decodedToken = (token: string) => {
  try {
    return jwt.verify(token, secret) as JWTUser;
  } catch (error) {
    return null;
  }
};
