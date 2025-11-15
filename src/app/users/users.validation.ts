import { UserStatus } from "@prisma/client";
import z from "zod";

const updateUserStatus = z.object({
  body: z
    .object({
      status: z.enum(UserStatus),
    })
    .strict(),
});

export const UsersValidation = { updateUserStatus };
