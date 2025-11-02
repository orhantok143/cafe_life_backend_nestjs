import { Controller, Get, Post, Body, Param, Delete, Put } from '@nestjs/common';
import { ProductService } from './product.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Roles } from 'src/common/decorator/roles.decorator';
import { Role } from 'src/user/entities/role.enum';
import { StaffRole } from 'src/common/filters/data/staff.entity.roleData';

@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}


  @Roles(Role.Admin,Role.SuperAdmin,StaffRole.CASHIER)
  @Post()
  create(@Body() createProductDto: CreateProductDto) {
    return this.productService.createProduct(createProductDto);
  }

  @Roles(Role.Admin,Role.SuperAdmin,StaffRole.CASHIER)
  @Get()
  findAll() {
    return this.productService.findAllProduct();
  }

  @Roles(Role.Admin,Role.SuperAdmin,StaffRole.CASHIER)
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productService.findOneProduct(id);
  }

  @Roles(Role.Admin,Role.SuperAdmin,StaffRole.CASHIER)
  @Put(':id')
  update(@Param('id') id: string, @Body() updateProductDto: UpdateProductDto) {
    return this.productService.updateProduct(id, updateProductDto);
  }

  @Roles(Role.Admin,Role.SuperAdmin,StaffRole.CASHIER)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productService.removeProduct(id);
  }
}
