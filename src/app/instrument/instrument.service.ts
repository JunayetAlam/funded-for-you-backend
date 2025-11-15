import { prisma } from "@/db";
import AppError from "@/helpers/errors/AppError";
import httpStatus from "http-status";

import QueryBuilder from "@/helpers/prisma/query-builder";
import { QueryT } from "@/types/index.types";
import {
  CreateInstrumentInput,
  UpdateInstrumentInput,
} from "./instrument.validation";

export const getAllInstruments = async (query: QueryT) => {
  const instrumentQuery = new QueryBuilder(prisma.instrumentType, query);

  const { data, meta } = await instrumentQuery
    .search(["title", "id"])
    .sort()
    .customFields({
      id: true,
      title: true,
      createdAt: true,
    })
    .paginate()
    .execute();

  return { instruments: data, meta };
};

const getSingleInstrument = async (instrumentId: string) => {
  const instrument = await prisma.instrumentType.findUnique({
    where: { id: instrumentId },
    select: { id: true, title: true, createdAt: true },
  });

  if (!instrument) {
    throw new AppError(httpStatus.NOT_FOUND, "Instrument not found");
  }

  return { message: "Instrument retrieved successfully", instrument };
};

const createInstrument = async (
  instrumentData: CreateInstrumentInput["body"]
) => {
  const instrumentExists = await prisma.instrumentType.findFirst({
    where: { title: instrumentData.title },
    select: { id: true },
  });

  if (instrumentExists) {
    throw new AppError(
      httpStatus.NOT_ACCEPTABLE,
      "Instrument with this title already exists"
    );
  }

  const createdInstrument = await prisma.instrumentType.create({
    data: instrumentData,
  });

  return {
    message: "Instrument created successfully",
    instrument: createdInstrument,
  };
};

const updateInstrument = async (
  instrumentId: string,
  instrumentData: UpdateInstrumentInput["body"]
) => {
  const instrumentExists = await prisma.instrumentType.findUnique({
    where: { id: instrumentId },
    select: { id: true },
  });

  if (!instrumentExists) {
    throw new AppError(httpStatus.NOT_FOUND, "Instrument not found");
  }

  const instrumentExistWithSameTitle = await prisma.instrumentType.findFirst({
    where: {
      title: instrumentData.title,
      id: { not: instrumentId },
    },
  });

  if (instrumentExistWithSameTitle) {
    throw new AppError(
      httpStatus.NOT_ACCEPTABLE,
      "Another instrument exists with this title"
    );
  }

  const updatedInstrument = await prisma.instrumentType.update({
    where: { id: instrumentId },
    data: instrumentData,
  });

  return {
    message: "Instrument updated successfully",
    instrument: updatedInstrument,
  };
};

const deleteInstrument = async (instrumentId: string) => {
  const instrument = await prisma.instrumentType.findUnique({
    where: { id: instrumentId },
    select: { title: true },
  });

  if (!instrument) {
    throw new AppError(httpStatus.NOT_FOUND, "Instrument not found");
  }

  await prisma.instrumentType.delete({
    where: { id: instrumentId },
  });

  return { message: `Instrument '${instrument.title}' deleted successfully` };
};

export const InstrumentsService = {
  createInstrument,
  deleteInstrument,
  getAllInstruments,
  updateInstrument,
  getSingleInstrument,
};
