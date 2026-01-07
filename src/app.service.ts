import { Injectable } from "@nestjs/common";

@Injectable()
export class AppService {
  getHello() {
    return { message: "PETROMINit Loyalty Middleware Is Live" };
  }
}
