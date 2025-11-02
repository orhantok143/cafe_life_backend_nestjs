import { RolesGuard } from './../auth/roles.guard';
import { JwtAuthGuard } from './../auth/jwt-auth.guard';
import { Controller, Get, Post, Body, Param, Delete, UseGuards, Put, Request } from '@nestjs/common';
import { BillService } from './bill.service';
import { CreateBillDto } from './dto/create-bill.dto';
import { UpdateBillDto } from './dto/update-bill.dto';
import { Role } from 'src/user/entities/role.enum';
import { Roles } from 'src/common/decorator/roles.decorator';

@Controller('bill')
export class BillController {
  constructor(private readonly billService: BillService) {}

  @Roles(Role.Admin)
  @Post(":businessId/:currentId")
  create(@Body() createBillDto: CreateBillDto,@Param() param: { businessId: string, currentId: string },@Request() req) {
    return this.billService.createBill(createBillDto,param,req);
  }


  @Roles(Role.Admin)
  @Get(":businessId/:currentId")
  findAll(@Param() param: { businessId: string, currentId: string }) {

    return this.billService.findAllBill(param);
  }

  @Roles(Role.Admin)
  @Get(":businessId/:currentId/:billId")
  findOne(@Param() param: { businessId: string, currentId: string, billId: string }) {
    return this.billService.findOneBill(param);
  }

  @Roles(Role.Admin)
  @Put(":businessId/:currentId/:billId")
  update(@Param() param:{ businessId: string, currentId: string, billId: string } , @Body() updateBillDto: UpdateBillDto) {
    return this.billService.updateBill(updateBillDto,param,);
  }

  @Roles(Role.Admin)
  @Delete(":businessId/:currentId/:billId")
  remove(@Param() param:{ businessId: string, currentId: string, billId: string }) {
    return this.billService.removeBill(param);
  }
}
