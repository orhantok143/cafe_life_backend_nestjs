import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Request,
  Put,
  Delete,
} from '@nestjs/common';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { Roles } from 'src/common/decorator/roles.decorator';
import { Role } from 'src/user/entities/role.enum';
import { UpdateOrderDto } from './dto/update-order.dto';
import { StaffRole } from 'src/common/filters/data/staff.entity.roleData';

@Controller('order')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Roles(Role.User, Role.Admin, Role.SuperAdmin, StaffRole.CASHIER)
  @Post('business/:businessId/:tableId')
  create(
    @Body() createOrderDto: CreateOrderDto,
    @Param() params: { businessId: string; tableId: string },
  ) {
    return this.orderService.queueOrder(createOrderDto, params);
  }

  @Roles(Role.User, Role.Admin, Role.SuperAdmin, StaffRole.CASHIER)
  @Get('business/:businessId')
  findAll(@Param('businessId') businessId: string) {
    return this.orderService.findAllOrder(businessId);
  }

  @Get('business/:businessId/:orderId')
  findOne(@Param() params: { businessId: string; orderId: string }) {
    return this.orderService.findOneOrder(params);
  }

  @Roles(Role.User, Role.Admin, Role.SuperAdmin, StaffRole.CASHIER)
  @Get('/:businessId/:tableId')
  findtableOrders(@Param() params: { businessId: string; tableId: string }) {
    return this.orderService.findTableOrders(params);
  }

  @Roles(StaffRole.CASHIER)
  @Put('business/:businessId/:orderId')
  update(
    @Param() params: { businessId: string; orderId: string },
    @Body() updateOrderDto: UpdateOrderDto,
  ) {
    return this.orderService.updateOrder(params, updateOrderDto);
  }

  @Roles(Role.SuperAdmin)
  @Delete('business/:businessId/:orderId')
  remove(@Param() params: { businessId: string; orderId: string }) {
    return this.orderService.removeOrder(params);
  }
}
