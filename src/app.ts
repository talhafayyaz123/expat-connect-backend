import cors from "cors";
import express, { Application, NextFunction, Request, Response } from "express";
import httpStatus from "http-status";
import globalErrorHandler from "./app/middlewares/globalErrorHandler";
import router from "./app/routes";
import { PaymentController } from "./app/modules/Payment/Payment.controller";

const app: Application = express();
app.use(
  cors({
    origin: [
      "http://localhost:3001",
      "http://localhost:3000",
      "https://nmbull24.vercel.app",
      "http://192.168.11.217:3000",
      "https://dev.expatglobalgroup.com",
      "http://dev.expatglobalgroup.com",
      "https://a35a-119-156-101-141.ngrok-free.app",
      "https://354c-119-156-112-93.ngrok-free.app"
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE","OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(
  "/api/v1/payment/weebhook",
  express.raw({ type: "application/json" }),
   PaymentController.handelPaymentWebhook
);
//parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.get("/", (req: Request, res: Response) => {
  res.send({
    Message: "The server is running. . .",
  });
});

app.use("/api/v1", router);

app.use(globalErrorHandler);

app.use((req: Request, res: Response, next: NextFunction) => {
  res.status(httpStatus.NOT_FOUND).json({
    success: false,
    message: "API NOT FOUND!",
    error: {
      path: req.originalUrl,
      message: "Your requested path is not found!",
    },
  });
});
//
export default app;
