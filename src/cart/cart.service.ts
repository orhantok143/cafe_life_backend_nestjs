import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateCartDto } from './dto/create-cart.dto';
import { UpdateCartDto } from './dto/update-cart.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Cart } from './entities/cart.entity';
import { Repository } from 'typeorm';
import { MenuItemService } from 'src/menu-item/menu-item.service';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(Cart)
    private readonly cartRepository: Repository<Cart>,

    private readonly menuitemService: MenuItemService,
  ) {}

  async createCart(
   params:{ businessId:string,
    tableId: string},
    createCartDto: CreateCartDto,
  ): Promise<Cart> {
    const {businessId,tableId}=params
    const { menuitemId, quantity, status, userId } = createCartDto;
    const menuitem = await this.menuitemService.findOneMenuItem({
      businessId,
      menuitemId,
    });

    const newCartItem = this.cartRepository.create({
      quantity,
      status,
      userId,
      businessId,
      menuitem: menuitem,
      tableId
    });

    return await this.cartRepository.save(newCartItem);
  }

  async findAllCart(params: {
    businessId: string;
    userId: string;
    tableId:string
  }): Promise<Cart[]> {
    const { businessId, userId,tableId } = params;
    const carts = await this.cartRepository.find({
      where: { businessId, userId,tableId },
      relations:["menuitem.product"]
    });
    return carts;
  }

  async findOneCart(params: {
    businessId: string;
    cartId: string;
  }): Promise<Cart> {
    const { businessId, cartId } = params;

    const cart = await this.cartRepository.findOne({
      where: { businessId, cartId },
      relations:['menuitem.product']
    });

    if (!cart) {
      throw new NotFoundException('Sepet ürünü bulunmadı');
    }

    return cart;
  }

  async updateCart(
    params: { businessId: string; cartId: string },
    updateCartDto: UpdateCartDto,
  ): Promise<Cart> {
    const cart = await this.findOneCart(params);
    if (!cart) {
      throw new NotFoundException('Sepet ürünü bulunmadı');
    }
    

    Object.assign(cart, updateCartDto);

    await this.cartRepository.save(cart);
    const { businessId, cartId } = params;
    const updatedcart = await this.cartRepository.findOne({ where: { businessId, cartId }, relations:["menuitem.product"] });
    
     if (!updatedcart) {
      throw new NotFoundException('Sepet ürünü bulunmadı');
    }

    return updatedcart
  }

  async removeCart(params: {
    businessId: string;
    cartId: string;
  }): Promise<Cart> {
    const cart = await this.findOneCart(params);
    if (!cart) {
      throw new NotFoundException('Sepet ürünü bulunmadı');
    }
    await this.cartRepository.delete({ cartId: params.cartId, businessId: params.businessId });
   
    return cart;
  }
}


