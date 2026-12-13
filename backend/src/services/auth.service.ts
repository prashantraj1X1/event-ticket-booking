import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { AppError } from "../errors/app-error";
import { userRepository } from "../repositories/user.repository";
import { isPrismaError } from "../utils/prisma-errors";

export type RegisterInput = {
  name: string;
  email: string;
  password: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

const passwordRounds = 12;

function publicUser(user: {
  id: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
}) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export const authService = {
  async register(input: RegisterInput) {
    const passwordHash = await bcrypt.hash(input.password, passwordRounds);

    try {
      const user = await userRepository.create({
        name: input.name,
        email: input.email,
        passwordHash,
      });
      return publicUser(user);
    } catch (error) {
      if (isPrismaError(error, "P2002")) {
        throw new AppError(409, "Email is already registered.");
      }
      throw error;
    }
  },

  async login(input: LoginInput) {
    const user = await userRepository.findByEmail(input.email);
    if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
      throw new AppError(401, "Invalid email or password.");
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error("JWT_SECRET must be configured.");
    }

    const token = jwt.sign(
      { role: user.role },
      secret,
      {
        subject: user.id,
        expiresIn: (process.env.JWT_EXPIRES_IN ||
          "1h") as jwt.SignOptions["expiresIn"],
      },
    );

    return { user: publicUser(user), token };
  },
};
