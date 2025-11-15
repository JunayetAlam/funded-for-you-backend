import httpStatus from "@/constants";
import catchAsync from "@/utils/catchAsync";
import sendResponse from "@/utils/sendResponse";
import { InstrumentsService } from "./instrument.service";

const getAllInstruments = catchAsync(async (req, res) => {
  const data = await InstrumentsService.getAllInstruments(req.query);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Instruments retrieved successfully",
    data: data,
  });
});

const getSingleInstrument = catchAsync(async (req, res) => {
  const instrumentId = req.params.instrumentId;
  const data = await InstrumentsService.getSingleInstrument(instrumentId);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Instrument retrieved successfully",
    data: data,
  });
});

const createInstrument = catchAsync(async (req, res) => {
  const data = await InstrumentsService.createInstrument(req.body);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    message: "Instrument created successfully",
    data: data,
  });
});

const updateInstrument = catchAsync(async (req, res) => {
  const logoFile = req.file as Express.Multer.File;
  const instrumentId = req.params.instrumentId;
  const data = await InstrumentsService.updateInstrument(
    instrumentId,
    req.body
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Instrument updated successfully",
    data: data,
  });
});

const deleteInstrument = catchAsync(async (req, res) => {
  const instrumentId = req.params.instrumentId;
  const data = await InstrumentsService.deleteInstrument(instrumentId);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Instrument deleted successfully",
    data: data,
  });
});

export const InstrumentsController = {
  createInstrument,
  deleteInstrument,
  getAllInstruments,
  getSingleInstrument,
  updateInstrument,
};
