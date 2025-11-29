import { prisma } from '@/db';
import QueryBuilder from '@/helpers/prisma/query-builder';
import catchAsync from '@/utils/catchAsync';
import sendResponse from '@/utils/sendResponse';
import httpStatus from 'http-status';

const createChallenge = catchAsync(async (req, res) => {
    const data = req.body;
    await prisma.firm.findUniqueOrThrow({ where: { id: data.firmId } });
    const result = await prisma.challenge.create({ data });
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: 'Challenge created successfully',
        data: result
    });
});

const updateChallenge = catchAsync(async (req, res) => {
    const data = req.body;
    const id = req.params.id;
    if (data.firmId) {
        await prisma.firm.findUniqueOrThrow({ where: { id: data.firmId } });
    }
    const result = await prisma.challenge.update({ where: { id }, data });
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: 'Challenge updated successfully',
        data: result
    });
});

const deleteChallenge = catchAsync(async (req, res) => {
    const id = req.params.id;
    const result = await prisma.challenge.update({ where: { id }, data: { isDeleted: true } });
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: 'Challenge deleted successfully',
        data: result
    });
});

const getAllChallenge = catchAsync(async (req, res) => {
    const query: Record<string, unknown> = req.query;
    query.isDeleted = false;
    const firmQuery = new QueryBuilder(prisma.challenge, query);
    const result = await firmQuery
        .search(["id", "title", "firm"])
        .customFields({
            id: true,
            accountSize: true,
            copyTrading: true,
            createdAt: true,
            dailyLoss: true,
            EAs: true,
            maxLeverage: true,
            maxLoss: true,
            maxLostType: true,
            minTradingDays: true,
            newsTrading: true,
            overnightHolding: true,
            payouFrequency: true,
            profitSplit: true,
            price: true,
            resetType: true,
            profitTarget: true,
            refundableFee: true,
            steps: true,
            stopLossRequired: true,
            timeLimit: true,
            weekend: true,
            title: true,
            updatedAt: true,
            firmId: true,
            firm: {
                select: {
                    id: true,
                    title: true,
                    logoUrl: true,
                    platforms: true,
                    programTypes: true,
                    maxAllocation: true,
                    country: true
                }
            }
        })
        .filter()
        .paginate()
        .exclude()
        .execute();
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: 'Challenge fetched successfully',
        data: result
    });
});

const getSingleChallenge = catchAsync(async (req, res) => {
    const id = req.params.id;
    const result = await prisma.challenge.findUniqueOrThrow({
        where: { id, isDeleted: false },
        select: {
            id: true,
            accountSize: true,
            copyTrading: true,
            createdAt: true,
            dailyLoss: true,
            EAs: true,
            maxLeverage: true,
            maxLoss: true,
            maxLostType: true,
            minTradingDays: true,
            newsTrading: true,
            overnightHolding: true,
            payouFrequency: true,
            profitSplit: true,
            price: true,
            resetType: true,
            profitTarget: true,
            refundableFee: true,
            steps: true,
            stopLossRequired: true,
            timeLimit: true,
            weekend: true,
            title: true,
            updatedAt: true,
            firmId: true,
            firm: {
                select: {
                    id: true,
                    title: true,
                    logoUrl: true,
                    platforms: true,
                    programTypes: true,
                    maxAllocation: true,
                    country: true
                }
            }
        }
    });
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: 'Challenge fetched successfully',
        data: result
    });
});





export const ChallengeService = {
    createChallenge,
    updateChallenge,
    deleteChallenge,
    getAllChallenge,
    getSingleChallenge
};
