import type { User } from "@prisma/client";
import jwt from "jsonwebtoken";

const generateTokenForUser = (user: User) => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT secret is not defined");
  }

  const payload = {
    id: user?.id,
    email: user?.email,
  };

  const token = jwt.sign(payload, secret, {
    expiresIn: "1d",
  });

  return token;
};

export default generateTokenForUser;
