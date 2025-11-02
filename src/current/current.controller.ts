import { Controller, Get, Post, Body, Param, Delete, Put } from '@nestjs/common';
import { CurrentService } from './current.service';
import { CreateCurrentDto } from './dto/create-current.dto';
import { UpdateCurrentDto } from './dto/update-current.dto';
import { Roles } from 'src/common/decorator/roles.decorator';
import { Role } from 'src/user/entities/role.enum';

@Controller('current')
export class CurrentController {
  constructor(private readonly currentService: CurrentService) {}

  @Roles(Role.Admin)
  @Post(":businessId")
  create(@Body() createCurrentDto: CreateCurrentDto,@Param('businessId') businessId: string) {
    return this.currentService.createCurrent(createCurrentDto, businessId);
  }

  @Roles(Role.Admin)
  @Get(":businessId")
  findAll(@Param('businessId') businessId: string) {
    return this.currentService.findAllCurrent(businessId);
  }

  @Roles(Role.Admin)
  @Get(':businessId/:currentId')
  findOne(@Param() params: { businessId: string, currentId: string }) {
    return this.currentService.findOneCurrent(params);
  }

  @Roles(Role.Admin)
  @Put(':businessId/:currentId')
  update(@Param() param:{ businessId: string, currentId: string }, @Body() updateCurrentDto: UpdateCurrentDto) {
    return this.currentService.updateCurrent(updateCurrentDto,param);
  }


  @Roles(Role.Admin)
  @Delete(':businessId/:currentId')
  remove(@Param() param: { businessId: string, currentId: string }) {
    return this.currentService.removeCurrent(param);
  }
}
