import { Request, Response } from 'express';
import { PaymentService } from './Payment.service';
import httpStatus from 'http-status';
import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../utils/sendResponse';
import { IUser } from '../User/user.interface';
import emailSender from './../Auth/emailSender';

// Create Price
const createPrice = catchAsync(async (req: Request, res: Response) => {
  const result = await PaymentService.createPrice(req.body);
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: 'Price created successfully!',
    data: result,
  });
});

// Get All Prices
const getAllPrices = catchAsync(async (req: Request, res: Response) => {
  const result = await PaymentService.getAllPrices();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Prices fetched successfully!',
    data: result,
  });
});

// Get Price by ID
const getPriceById = catchAsync(async (req: Request, res: Response) => {
  const result = await PaymentService.getPriceById(req.params.id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Price fetched successfully!',
    data: result,
  });
});

// Update Price
const updatePrice = catchAsync(async (req: Request, res: Response) => {
  const result = await PaymentService.updatePrice(req.params.id, req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Price updated successfully!',
    data: result,
  });
});

// Delete Price
const deletePrice = catchAsync(async (req: Request, res: Response) => {
  const result = await PaymentService.deletePrice(req.params.id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Price deleted successfully!',
    data: result,
  });
});
// buy subscription
const buySubscription = catchAsync(async (req: Request, res: Response) => {
  const result = await PaymentService.buySubscription(req.body, req.user as IUser);

  // After successful subscription, send email to admin
  const adminEmail = "info@expatglobalgroup.com"; // you can also put it in env variables if needed.
  const subject = "New Subscription Purchased";
  const html = `
    <h2>New User Onboarded</h2>
    <p><strong>Name:</strong> ${ result.userName }</p>
    <p><strong>Email:</strong> ${(req.user as IUser).email}</p>
    <p><strong>Plan Purchased:</strong> ${result.subscriptionPlane || "N/A"}</p>
    <p><strong>Date:</strong> ${new Date().toLocaleString()}</p>
  `;

  await emailSender(subject, adminEmail, html);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Buy Subscription successfully!',
    data: result,
  });
});
const updateSubscription = catchAsync(async (req: Request, res: Response) => {
  const result = await PaymentService.updateSubscription(req.body,req.user as IUser);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Buy Subscription successfully!',
    data: result,
  });
});
const cancelSubscription = catchAsync(async (req: Request, res: Response) => {
  const result = await PaymentService.cancelSubscription(req.user as IUser);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'cancel Subscription successfully!',
    data: result,
  });
});
const handelPaymentWebhook = catchAsync(async (req, res) => {
  const result = await PaymentService.handelPaymentWebhook(req);
  console.log("handelPaymentWebhookc")
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'webhook Subscription successfully!',
    data: result,
  });
});
const getLastDayTransaction = catchAsync(async (req, res) => {
  const result = await PaymentService.getLastDayTransaction();

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'last 24 hours transaction!',
    data: result,
  });
});
const getAllRevenue = catchAsync(async (req, res) => {
  const result = await PaymentService.getAllRevenue();

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'total transaction!',
    data: result,
  });
});
const getMemberCount = catchAsync(async (req, res) => {
  const result = await PaymentService.getMemberCount();

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'total member count!',
    data: result,
  });
});
const monthlyStatistics = catchAsync(async (req, res) => {
  const query=req.query
  const result = await PaymentService.monthlyStatistics(query);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'monthly statistic!',
    data: result,
  });
});
const getMemberPlanCount = catchAsync(async (req, res) => {
  const query=req.query
  const result = await PaymentService.getMemberPlanCount(query);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'monthly statistic!',
    data: result,
  });
});
const getAllPayments = catchAsync(async (req, res) => {
  const query=req.query
  const result = await PaymentService.getAllPayments();

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'all payment info!',
    data: result,
  });
});

export const PaymentController = {
  createPrice,
  getAllPrices,
  getPriceById,
  updatePrice,
  deletePrice,
  buySubscription,
  updateSubscription,
  cancelSubscription,
  handelPaymentWebhook,
  getLastDayTransaction,
  getAllRevenue,
  getMemberCount,
  monthlyStatistics,
  getMemberPlanCount,
  getAllPayments
};
