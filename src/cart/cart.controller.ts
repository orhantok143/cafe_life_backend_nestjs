import { Controller, Get, Post, Body, Patch, Param, Delete, Put } from '@nestjs/common';
import { CartService } from './cart.service';
import { CreateCartDto } from './dto/create-cart.dto';
import { UpdateCartDto } from './dto/update-cart.dto';

@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Post(":businessId/:tableId")
  create(@Param() params:{businessId:string,tableId: string} ,@Body() createCartDto: CreateCartDto) {
    return this.cartService.createCart(params,createCartDto);
  }

  @Get("business/:businessId/:userId/:tableId")
  findAll(@Param() params:{businessId:string,userId:string,tableId:string} ) {
    return this.cartService.findAllCart(params);
  }

  @Get(':businessId/:userId/:cartId')
  findOne(@Param() params:{businessId:string,cartId: string}) {
    return this.cartService.findOneCart(params);
  }

  @Put(':businessId/:cartId')
  update(@Param() params:{businessId:string,cartId: string}, @Body() updateCartDto: UpdateCartDto) {
    return this.cartService.updateCart(params, updateCartDto);
  }

  @Delete(':businessId/:cartId')
  remove(@Param() params:{businessId:string,cartId: string}) {
    return this.cartService.removeCart(params);
  }
}
