import { Controller, Post, Body, Param } from "@nestjs/common";
import { ProductsService } from "./products.service";
import { GetProductServicesDto, GetSingleProductDto } from "../dto/product.dto";

@Controller("products")
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post("")
  async getProducts(@Body() requestBody: GetProductServicesDto) {
    return this.productsService.getProducts(requestBody);
  }

  @Post("/get-single-product/:id")
  async getSingleProduct(
    @Param("id") id: string,
    @Body() body: GetSingleProductDto,
  ) {
    return this.productsService.getSingleProduct(id, body);
  }
}
