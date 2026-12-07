import { Router, type Router as ExpressRouter } from "express";
import { healthRouter } from "./health.js";

const apiRouter: ExpressRouter = Router();

apiRouter.use("/health", healthRouter);

export { apiRouter };
