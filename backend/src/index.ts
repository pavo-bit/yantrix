import { PORT, CORS_ORIGINS, TRUST_PROXY } from "./config";
import express, { type ErrorRequestHandler } from "express";
import helmet from "helmet";
import cors from "cors";
import projectRoutes from "./api/v1/projects/projects.routes";
import capabilityRoutes from "./api/v1/capabilities/capabilities.routes";
import inquiryRoutes from "./api/v1/inquiries/inquiries.routes";
import authRoutes from "./api/v1/auth/auth.routes";

const app = express();

app.set("trust proxy", TRUST_PROXY);
app.use(helmet());
app.use(cors({ origin: CORS_ORIGINS, credentials: true }));
app.use(express.json({ limit: "20kb" }));

app.use("/api/v1/projects", projectRoutes);
app.use("/api/v1/capabilities", capabilityRoutes);
app.use("/api/v1/inquiries", inquiryRoutes);
app.use("/api/v1/auth", authRoutes);

app.get("/health", (req, res) => {
  res.status(200).json({ status: "OK" });
});

// Malformed JSON and other unhandled errors: answer in JSON without a stack trace
const onError: ErrorRequestHandler = (err, _req, res, _next) => {
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? "Internal Server Error" : "Invalid request" });
};
app.use(onError);

app.listen(PORT, () => {
  console.log(`API Server running on http://localhost:${PORT}`);
});
