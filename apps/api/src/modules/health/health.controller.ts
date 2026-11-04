import type { RequestHandler } from "express";

/** `GET /health` — liveness probe. */
export const getHealth: RequestHandler = (_req, res) => {
  res.json({
    status: "ok",
    service: "north-api",
    timestamp: new Date().toISOString(),
  });
};
