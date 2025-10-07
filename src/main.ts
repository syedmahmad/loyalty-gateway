import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { TimeoutInterceptor } from "./interceptors/timeout.interceptor";
import { BadRequestException, ValidationPipe } from "@nestjs/common";
import * as bodyParser from "body-parser";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalInterceptors(new TimeoutInterceptor());
  app.use(bodyParser.json({ limit: "100mb" }));
  app.use(bodyParser.urlencoded({ limit: "100mb", extended: true }));
  app.enableCors({
    origin: true, // Allow all origins like localhost as ravis is testing this locally
    credentials: true,
  });
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true, // Automatically transform payload to DTO instances
      whitelist: true, // Automatically strip properties that are not in the DTO
      forbidNonWhitelisted: true, // Throw error if there are unexpected properties
      skipMissingProperties: false, // Ensure all required properties are provided
      exceptionFactory: (errors) => {
        const messages: any = errors.map((err) => ({
          field: err.property,
          errors: err.constraints ? Object.values(err.constraints) : [], // ✅ safe fallback
        })); // take first error message
        return new BadRequestException(messages); // return plain string instead of array
      },
    }),
  );
  await app.listen(process.env.PORT ?? 5000);
}
bootstrap();
