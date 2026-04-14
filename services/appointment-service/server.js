require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const client = require("prom-client");

const appointmentRoutes = require("./routes/appointments");

const app = express();
const PORT = process.env.PORT || 3004;

// Prometheus metrics
const collectDefaultMetrics = client.collectDefaultMetrics;
collectDefaultMetrics({ prefix: "appointment_service_" });

const httpRequestDuration = new client.Histogram({
  name: "appointment_http_request_duration_seconds",
  help: "Duration of HTTP requests in seconds",
  labelNames: ["method", "route", "status_code"],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
});

const httpRequestTotal = new client.Counter({
  name: "appointment_http_requests_total",
  help: "Total number of HTTP requests",
  labelNames: ["method", "route", "status_code"],
});

// Middleware
app.use(cors());
app.use(express.json());

// Metrics middleware
app.use((req, res, next) => {
  const end = httpRequestDuration.startTimer();
  res.on("finish", () => {
    const route = req.path;
    end({ method: req.method, route, status_code: res.statusCode });
    httpRequestTotal.inc({ method: req.method, route, status_code: res.statusCode });
  });
  next();
});

// Routes
app.use("/appointments", appointmentRoutes);

// Root route
app.get("/", (req, res) => res.redirect("/health"));

// Health check
app.get("/health", (req, res) => {
  const dbStatus = mongoose.connection.readyState === 1 ? "connected" : "disconnected";
  res.json({
    status: "ok",
    service: "appointment-service",
    port: PORT,
    database: dbStatus,
    timestamp: new Date().toISOString(),
  });
});

// Metrics endpoint
app.get("/metrics", async (req, res) => {
  res.set("Content-Type", client.register.contentType);
  res.end(await client.register.metrics());
});

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("[appointment-service] Connected to MongoDB");
    app.listen(PORT, () => console.log(`[appointment-service] Running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("[appointment-service] MongoDB connection error:", err);
    process.exit(1);
  });

module.exports = app;
