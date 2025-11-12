import { insecurePrisma } from "@/db";
import { env } from "@/env";
import AppError from "@/helpers/errors/AppError";
import { verifyToken } from "@/utils/jwt";
import { UserRoleEnum } from "@prisma/client";
import { NextFunction, Request, Response } from "express";
import httpStatus from "http-status";

type RoleOrLoggedIn = UserRoleEnum | "LOGGED_IN";

interface AuthOptions {
  optional?: boolean;
}

const authorize =
  (role?: RoleOrLoggedIn, options: AuthOptions = {}) =>
  async (req: Request, _res: Response, next: NextFunction) => {
    try {
      const token = req.headers.authorization;

      if (!token) {
        if (options.optional) return next();
        throw new AppError(httpStatus.UNAUTHORIZED, "You are not authorized!");
      }

      let verifyUserToken;
      try {
        verifyUserToken = verifyToken(token, env.JWT_ACCESS_SECRET);
      } catch {
        if (options.optional) return next();
        throw new AppError(
          httpStatus.UNAUTHORIZED,
          "Invalid or expired token!"
        );
      }

      const user = await insecurePrisma.user.findUnique({
        where: { id: verifyUserToken.id },
      });

      if (!user) {
        if (options.optional) return next();
        throw new AppError(httpStatus.UNAUTHORIZED, "You are not authorized!");
      }

      if (!user.isEmailVerified) {
        throw new AppError(httpStatus.UNAUTHORIZED, "You are not verified!");
      }

      if (user.status === "BLOCKED") {
        throw new AppError(httpStatus.UNAUTHORIZED, "You are Blocked!");
      }

      req.user = {
        ...verifyUserToken,
        profile: user.profile,
        role: user.role,
      };

      // Role-based check

      if (req.user.role !== role) {
        throw new AppError(
          httpStatus.FORBIDDEN,
          "You are not allowed to do this action!"
        );
      }

      next();
    } catch (error) {
      if (options.optional) return next();
      next(error);
    }
  };

export default authorize;
