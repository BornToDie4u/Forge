import cors from "cors";
import express, { type Express } from "express";
import helmet from "helmet";
import { apiRouter } from "./api/routes/index.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { notFoundHandler } from "./middlewares/notFound.js";
import { requestLogger } from "./middlewares/requestLogger.js";

const app: Express = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(requestLogger);

app.use("/api/v1", apiRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export { app };
