import { Controller, Post, Body } from "@nestjs/common";
import { ProductsService } from "./products.service";
import { GetProductServicesDto } from "../dto/product.dto";

@Controller("products")
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post("")
  async getProducts(@Body() requestBody: GetProductServicesDto) {
    return this.productsService.getProducts(requestBody);
  }
}
