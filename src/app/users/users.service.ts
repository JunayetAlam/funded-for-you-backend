import { prisma } from "@/db";
import AppError from "@/helpers/errors/AppError";
import QueryBuilder from "@/helpers/prisma/query-builder";
import { QueryT } from "@/types/index.types";
import { UserStatus } from "@prisma/client";
import httpStatus from "http-status";

const getAllUsers = async (query: QueryT) => {
  const userQuery = new QueryBuilder(prisma.user, query);

  const { data, meta } = await userQuery
    .search(["id", "name", "fullName", "email"])
    .customFields({
      id: true,
      fullName: true,
      email: true,
      status: true,
      profile: true,
      location: true,
      authType: true,
      role: true,
      phoneNumber: true,
    })
    .paginate()
    .execute();

  return { users: data, meta };
};

const getSingleUser = async (userId: string) => {
  const user = await prisma.user.findFirst({
    where: {
      id: userId,
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      status: true,
      profile: true,
      location: true,
      authType: true,
      role: true,
      phoneNumber: true,
    },
  });

  if (!user) {
    throw new AppError(
      httpStatus.NOT_FOUND,
      `User with id ${userId} not found`
    );
  }

  return { user };
};

const changeUserStatus = async (userId: string, status: UserStatus) => {
  const userExist = await prisma.user.findFirst({
    where: { id: userId },
  });

  if (!userExist) {
    throw new AppError(
      httpStatus.NOT_FOUND,
      `User with id ${userId} not found`
    );
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data: { status },
    select: {
      id: true,
      fullName: true,
      email: true,
      status: true,
      profile: true,
      location: true,
      authType: true,
      role: true,
      phoneNumber: true,
    },
  });

  return { message: "User status updated successfully", user };
};

export const UsersService = {
  getAllUsers,
  getSingleUser,
  changeUserStatus,
};
