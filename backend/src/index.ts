import "dotenv/config";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import projectRoutes from "./api/v1/projects/projects.routes";
import capabilityRoutes from "./api/v1/capabilities/capabilities.routes";
import inquiryRoutes from "./api/v1/inquiries/inquiries.routes";
import authRoutes from "./api/v1/auth/auth.routes";
import { getJwtSecret } from "./utils/security";

// Fail fast if JWT_SECRET is missing
try {
  getJwtSecret();
} catch (err) {
  console.error((err as Error).message);
  process.exit(1);
}

const app = express();
const port = process.env.PORT || 4000;

const allowedOrigins = (
  process.env.ALLOWED_ORIGINS || "http://localhost:3000,http://localhost:3001"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser requests (e.g. server-side Next.js fetch, curl) with no Origin header
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "100kb" }));

app.use("/api/v1/projects", projectRoutes);
app.use("/api/v1/capabilities", capabilityRoutes);
app.use("/api/v1/inquiries", inquiryRoutes);
app.use("/api/v1/auth", authRoutes);

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "OK" });
});

app.listen(port, () => {
  console.log(`API Server running on http://localhost:${port}`);
});
