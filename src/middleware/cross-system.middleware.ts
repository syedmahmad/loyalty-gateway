import {
  Injectable,
  NestMiddleware,
  UnauthorizedException,
} from "@nestjs/common";
import { Request, Response, NextFunction } from "express";

@Injectable()
export class CrossSystemMiddleware implements NestMiddleware {
  use(req: Request, _res: Response, next: NextFunction) {
    const authKey = req.headers["auth-key"];

    if (!authKey || authKey !== process.env.DRAGON_AUTH_KEY) {
      throw new UnauthorizedException("Invalid or missing auth-key");
    }

    next();
  }
}
