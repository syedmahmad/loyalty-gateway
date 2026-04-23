/* eslint-disable */
/* tslint:disable */
/* @ts-nocheck */
import { Injectable, NestMiddleware } from "@nestjs/common";
import { Request, Response, NextFunction } from "express";
import { DataSource } from "typeorm";
import * as newrelic from "newrelic";

const SENSITIVE_HEADER_KEYS = ["authorization", "client-secret"];
const SENSITIVE_BODY_KEYS = [
  "password",
  "token",
  "access_token",
  "privateKey",
  "binarySecurityToken",
];

function sanitizeObject(obj: any, sensitiveKeys: string[]): any {
  if (!obj || typeof obj !== "object") return obj;
  const clone = { ...obj };
  for (const key of Object.keys(clone)) {
    if (sensitiveKeys.some((k) => key.toLowerCase() === k.toLowerCase())) {
      clone[key] = "[REDACTED]";
    } else if (typeof clone[key] === "object") {
      clone[key] = sanitizeObject(clone[key], sensitiveKeys);
    }
  }
  return clone;
}

@Injectable()
export class GatewayLoggerMiddleware implements NestMiddleware {
  constructor(private readonly dataSource: DataSource) {}

  use(req: Request, res: Response, next: NextFunction) {
    const { method, originalUrl, headers } = req;
    const startTime = Date.now();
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
      const duration = Date.now() - startTime;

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
          console.error("[GatewayLogger] DB Logging error:", message);
        });

      try {
        let parsedRequestBody: any = requestBody;
        let parsedResponseBody: any = responseBody;
        try {
          parsedRequestBody = JSON.parse(requestBody);
        } catch (_) {}
        try {
          parsedResponseBody = JSON.parse(responseBody);
        } catch (_) {}

        newrelic.recordLogEvent({
          level: statusCode >= 200 && statusCode < 300 ? "INFO" : "ERROR",
          message: JSON.stringify({
            message: `${method} ${originalUrl} | ${statusCode} | ${duration}ms`,
            request: {
              headers: sanitizeObject(headers, SENSITIVE_HEADER_KEYS),
              body: sanitizeObject(parsedRequestBody, SENSITIVE_BODY_KEYS),
            },
            response: {
              statusCode,
              body: sanitizeObject(parsedResponseBody, SENSITIVE_BODY_KEYS),
            },
          }),
        });
      } catch (error) {
        console.error("[GatewayLogger] New Relic logging error:", error);
      }
    });

    next();
  }
}
