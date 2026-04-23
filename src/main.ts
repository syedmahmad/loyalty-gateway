if (process.env.NODE_ENV === "production") {
  import("newrelic");
}
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { TimeoutInterceptor } from "./interceptors/timeout.interceptor";
import {
  BadRequestException,
  ValidationError,
  ValidationPipe,
  VERSION_NEUTRAL,
  VersioningType,
} from "@nestjs/common";
import * as bodyParser from "body-parser";
import { V1HttpExceptionFilter } from "./filters/v1-http-exception.filter";

// Helper function to recursively flatten nested validation errors
function flattenValidationErrors(
  errors: ValidationError[],
  parentPath = "",
): { field: string; errors: string[] }[] {
  return errors.flatMap((err) => {
    const propertyPath = parentPath
      ? `${parentPath}.${err.property}`
      : err.property;

    // If there are nested children (arrays or objects), recurse
    if (err.children && err.children.length) {
      return flattenValidationErrors(err.children, propertyPath);
    }

    return {
      field: propertyPath,
      errors: err.constraints ? Object.values(err.constraints) : [],
    };
  });
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalInterceptors(new TimeoutInterceptor());
  app.useGlobalFilters(new V1HttpExceptionFilter());
  app.use(bodyParser.json({ limit: "100mb" }));
  app.use(bodyParser.urlencoded({ limit: "100mb", extended: true }));
  app.enableCors({
    origin: true, // Allow all origins like localhost as ravis is testing this locally
    credentials: true,
  });
  app.enableVersioning({
    type: VersioningType.URI,
    prefix: "v",
    defaultVersion: VERSION_NEUTRAL, // 👈 THIS IS THE KEY
  });
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true, // Automatically transform payload to DTO instances
      whitelist: true, // Automatically strip properties that are not in the DTO
      forbidNonWhitelisted: true, // Throw error if there are unexpected properties
      skipMissingProperties: false, // Ensure all required properties are provided
      exceptionFactory: (errors) => {
        const messages = flattenValidationErrors(errors);
        return new BadRequestException({ message: messages });
      },
    }),
  );
  await app.listen(process.env.PORT ?? 5000);
}
bootstrap();
