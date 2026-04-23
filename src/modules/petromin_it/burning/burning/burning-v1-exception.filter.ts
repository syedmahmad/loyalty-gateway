import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
} from "@nestjs/common";
import { Response } from "express";

/**
 * BurningV1ExceptionFilter
 *
 * Scoped to BurningV1Controller via @UseFilters().
 *
 * PURPOSE:
 * The v1 burning APIs require a consistent ("symmetric") error response shape
 * so the POS cashier system always knows what to expect, regardless of where
 * the error originated:
 *
 *   {
 *     "success": false,
 *     "message": "<human-readable string>",
 *     "result": null,
 *     "errors": ["<error 1>", "<error 2>", ...]   ← always an array
 *   }
 *
 * WITHOUT this filter, different error sources produce different shapes:
 *   - ValidationPipe      → { message: [{ field, errors[] }], statusCode, error }
 *   - NestJS exceptions   → { message: string, statusCode, error }
 *   - Downstream loyalty-api errors → { success: false, message, errors: string }
 *
 * This filter catches all three shapes and normalises them into the single
 * symmetric format above. HTTP status codes (400, 401, 404, etc.) are
 * preserved as-is — only the response body is reformatted.
 *
 * SCOPE:
 * Only applies to exceptions thrown INSIDE the controller's request lifecycle
 * (guards, pipes, controller handler). Exceptions thrown in middleware
 * (e.g. TenantMiddleware header checks) happen before the controller and are
 * handled separately by V1HttpExceptionFilter (global) and the middleware's
 * own catch block.
 */
@Catch(HttpException)
export class BurningV1ExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const status = exception.getStatus();
    const raw = exception.getResponse() as any;

    let message: string;
    let errors: string[];

    if (typeof raw === "object" && raw !== null) {
      const msg = raw.message;

      if (Array.isArray(msg)) {
        // Shape 1 — ValidationPipe error.
        // The gateway's global ValidationPipe uses a custom exceptionFactory
        // that groups errors by field: [{ field: string, errors: string[] }].
        // Standard NestJS ValidationPipe produces a flat string array instead.
        // Both cases are handled here and flattened into a single errors array.
        const isFieldGrouped =
          msg.length > 0 && typeof msg[0] === "object" && "errors" in msg[0];

        if (isFieldGrouped) {
          message = "Validation failed";
          errors = (msg as { field: string; errors: string[] }[]).flatMap(
            (f) => f.errors,
          );
        } else {
          message = "Validation failed";
          errors = msg.map(String);
        }
      } else if (raw.success === false) {
        // Shape 2 — Structured error proxied from the downstream loyalty-api.
        // The loyalty-api returns { success: false, message, result, errors: string }.
        // We keep the message and wrap errors in an array if it isn't one already.
        message = String(msg ?? "An error occurred");
        errors = Array.isArray(raw.errors)
          ? raw.errors
          : [String(raw.errors ?? message)];
      } else {
        // Shape 3 — Plain NestJS exception (UnauthorizedException, NotFoundException, etc.)
        // These have the shape { statusCode, message: string, error }.
        message = String(msg ?? "An error occurred");
        errors = [message];
      }
    } else {
      // Fallback — exception response is a plain string, not an object.
      message = String(raw ?? "An error occurred");
      errors = [message];
    }

    response.status(status).json({
      success: false,
      message,
      result: null,
      errors,
    });
  }
}
