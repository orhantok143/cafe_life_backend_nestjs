import { Controller, Get, Post, Body, Param, Delete, Request, Put } from '@nestjs/common';
import { BusinessService } from './business.service';
import { CreateBusinessDto } from './dto/create-business.dto';
import { UpdateBusinessDto } from './dto/update-business.dto';
import { Roles } from 'src/common/decorator/roles.decorator';
import { Role } from 'src/user/entities/role.enum';

@Controller('business')
export class BusinessController {
  constructor(private readonly businessService: BusinessService) {}

  @Roles(Role.Admin)  // sadece Admin veya SuperAdmin erişebilir
  @Post()
  create(@Body() createBusinessDto: CreateBusinessDto,@Request() req:any) {
    return this.businessService.createBusiness(createBusinessDto,req);
  }

  @Roles(Role.Admin)  // sadece Admin veya SuperAdmin erişebilir
  @Get()
  findAll() {
    return this.businessService.findAllBusiness();
  }

  @Roles(Role.Admin,Role.User)  // sadece Admin veya SuperAdmin erişebilir
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.businessService.findOneBusiness(id);
  }

  @Roles(Role.Admin)  // sadece Admin veya SuperAdmin erişebilir
  @Put(':id')
  update(@Param('id') id: string, @Body() updateBusinessDto: UpdateBusinessDto) {
    return this.businessService.updateBusiness(id, updateBusinessDto);
  }

  @Roles(Role.Admin)  // sadece Admin veya SuperAdmin erişebilir
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.businessService.removeBusiness(id);
  }
}
