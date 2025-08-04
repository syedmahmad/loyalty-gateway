// gateway-logger.middleware.ts
import { Injectable, NestMiddleware } from "@nestjs/common";
import { Request, Response, NextFunction } from "express";
import { DataSource } from "typeorm";

@Injectable()
export class GatewayLoggerMiddleware implements NestMiddleware {
  constructor(private readonly dataSource: DataSource) {}

  use(req: Request, res: Response, next: NextFunction) {
    const { method, originalUrl } = req;
    const requestBody =
      req.body && Object.keys(req.body as Record<string, unknown>).length > 0
        ? JSON.stringify(req.body)
        : "";

    const chunks: Uint8Array[] = [];
    const originalSend = res.send;

    res.send = function (body: any): Response {
      if (body) {
        chunks.push(Buffer.isBuffer(body) ? body : Buffer.from(String(body)));
      }
      return originalSend.call(this, body) as Response;
    };

    res.on("finish", () => {
      const responseBody = Buffer.concat(chunks).toString();
      const statusCode = res.statusCode;

      const query = `
        INSERT INTO \`gateway-logs\`
        (requestBody, responseBody, url, method, statusCode, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, NOW(), NOW())
      `;
      this.dataSource
        .query(query, [
          requestBody,
          responseBody,
          originalUrl,
          method,
          statusCode,
        ])
        .catch((error: unknown) => {
          const message =
            typeof error === "object" && error !== null && "message" in error
              ? (error as { message: string }).message
              : String(error);
          console.error("[GatewayLogger] Logging error:", message);
        });
    });

    next();
  }
}
