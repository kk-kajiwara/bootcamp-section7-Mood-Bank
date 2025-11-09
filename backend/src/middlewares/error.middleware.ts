import type { NextFunction, Request, Response } from "express";

export function errorMiddleware(
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  const status = err?.status ?? 500;
  const code = err?.code ?? 
    (status === 400 ? "BadRequest" :
     status === 404 ? "NotFound" :
     status === 409 ? "Conflict" : "Internal");

  const message = err?.message ?? "Unexpected error";

  res.status(status).json({ error: { code, message } });
}

export default errorMiddleware;
