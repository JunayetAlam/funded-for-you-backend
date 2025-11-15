import { prisma } from "@/db";
import { CreateFirm } from "./firm.validation";

const createFirm = async (payload: CreateFirm) => {
  await prisma.firm.create({
    data: payload,
  });
};

export const FirmService = {};
