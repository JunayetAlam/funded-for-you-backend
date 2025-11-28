import { insecurePrisma, prisma } from "@/db";
import { env } from "@/env";
import AppError from "@/helpers/errors/AppError";
import { generateToken, parseExpiry } from "@/utils/generateToken";
import { verifyToken } from "@/utils/jwt";
import { ClientTypeEnum, UserRoleEnum } from "@prisma/client";
import { NextFunction, Request, Response } from "express";
import httpStatus from "http-status";
import { SignOptions } from "jsonwebtoken";

type RoleOrLoggedIn =
  | UserRoleEnum
  | "LOGGED_IN"
  | (UserRoleEnum | "LOGGED_IN")[];

interface AuthOptions {
  optional?: boolean;
}

const authorize =
  (role?: RoleOrLoggedIn, options: AuthOptions = {}) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const clientType =
        (req.headers["x-client-type"] as ClientTypeEnum) || "WEB";

      // Get tokens
      const accessToken =
        clientType === "MOBILE"
          ? req.headers.authorization
          : req.cookies.accessToken;

      const refreshToken =
        clientType === "MOBILE"
          ? (req.headers["x-refresh-token"] as string)
          : req.cookies.refreshToken;

      if (!accessToken) {
        if (options.optional) return next();
        throw new AppError(httpStatus.UNAUTHORIZED, "You are not authorized!", {
          signOut: true,
        });
      }

      let decodedAccessToken;
      try {
        decodedAccessToken = verifyToken(accessToken, env.JWT_ACCESS_SECRET);

        if (decodedAccessToken.tokenType !== "ACCESS_TOKEN") {
          throw new Error("Not an access token");
        }
      } catch {
        // Try to refresh token if refresh token exists
        if (!refreshToken) {
          if (options.optional) return next();
          throw new AppError(httpStatus.UNAUTHORIZED, "Refresh token expired", {
            accessTokenExpired: true,
            signOut: true,
          });
        }

        const dbRefreshToken = await prisma.refreshToken.findFirst({
          where: {
            token: refreshToken,
          },
        });

        if (
          !dbRefreshToken ||
          dbRefreshToken.expiresAt < new Date() ||
          dbRefreshToken.revoked
        ) {
          throw new AppError(httpStatus.UNAUTHORIZED, "Refresh token expired", {
            signOut: true,
            accessTokenExpired: true,
            refreshTokenExpired: true,
          });
        }

        const decodedRefreshToken = verifyToken(
          refreshToken,
          env.JWT_REFRESH_SECRET
        );

        if (decodedRefreshToken.tokenType !== "REFRESH_TOKEN") {
          throw new AppError(httpStatus.UNAUTHORIZED, "Invalid token type");
        }

        const user = await prisma.user.findUnique({
          where: { id: decodedRefreshToken.id },
        });

        if (!user) {
          throw new AppError(
            httpStatus.UNAUTHORIZED,
            "You are not authorized!",
            {
              signOut: true,
              accessTokenExpired: true,
              refreshTokenExpired: true,
            }
          );
        }

        // Generate new tokens
        const newAccessToken = generateToken(
          {
            id: user.id,
            email: user.email,
            role: user.role,
            name: user.fullName,
            tokenType: "ACCESS_TOKEN",
          },
          env.JWT_ACCESS_SECRET,
          env.JWT_ACCESS_EXPIRES_IN as SignOptions["expiresIn"]
        );

        const newRefreshToken = generateToken(
          {
            id: user.id,
            email: user.email,
            role: user.role,
            name: user.fullName,
            tokenType: "REFRESH_TOKEN",
          },
          env.JWT_REFRESH_SECRET,
          env.JWT_REFRESH_EXPIRES_IN as SignOptions["expiresIn"]
        );

        const newAccessTokenExpiresAt = new Date(
          Date.now() + parseExpiry(process.env.JWT_ACCESS_EXPIRES_IN!)
        );

        const newRefreshExpiresAt = new Date(
          Date.now() + parseExpiry(process.env.JWT_REFRESH_EXPIRES_IN!)
        );

        await prisma.refreshToken.update({
          where: { id: dbRefreshToken.id },
          data: { revoked: true },
        });

        await prisma.refreshToken.create({
          data: {
            userId: user.id,
            token: newRefreshToken,
            expiresAt: newRefreshExpiresAt,
          },
        });

        await prisma.accessTokens.create({
          data: {
            userId: user.id,
            token: newAccessToken,
            expiresAt: newAccessTokenExpiresAt,
          },
        });

        res.cookie("accessToken", newAccessToken, {
          httpOnly: true,
          secure: env.NODE_ENV === "production",
          sameSite: "lax",
        });

        res.cookie("refreshToken", newRefreshToken, {
          httpOnly: true,
          secure: env.NODE_ENV === "production",
          sameSite: "lax",
        });

        console.log({ isNewRefreshTokenSet: true });

        req.user = {
          ...decodedRefreshToken,
          role: user.role,
          profile: user.profile,
        };
        return next();
      }

      // Fetch user from DB
      const user = await insecurePrisma.user.findUnique({
        where: { id: decodedAccessToken.id },
      });

      if (!user) {
        if (options.optional) return next();
        throw new AppError(httpStatus.UNAUTHORIZED, "You are not authorized!");
      }

      if (!user.isEmailVerified) {
        throw new AppError(httpStatus.UNAUTHORIZED, "You are not verified!");
      }

      if (user.status === "BLOCKED") {
        throw new AppError(httpStatus.UNAUTHORIZED, "You are blocked!");
      }

      req.user = {
        ...decodedAccessToken,
        role: user.role,
        profile: user.profile,
      };

      // Role check
      if (role && role !== "LOGGED_IN") {
        const allowedRoles = Array.isArray(role) ? role : [role];

        if (!allowedRoles.includes(req.user.role)) {
          throw new AppError(
            httpStatus.FORBIDDEN,
            "You are not allowed to do this action!"
          );
        }
      }

      next();
    } catch (error) {
      if (options.optional) return next();
      next(error);
    }
  };

export default authorize;
