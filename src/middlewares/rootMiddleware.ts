import { env } from "@/env";
import sendResponse from "@/utils/sendResponse";
import { NextFunction, Request, Response } from "express";
import httpStatus from "http-status";

const rootMiddleware = (req: Request, res: Response, next: NextFunction) => {
  console.log(req.user);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: `Server running`,
    data: {
      server_url: env.SERVER_URL,
    },
  });
};

export default rootMiddleware;
