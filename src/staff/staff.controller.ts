import { Controller, Get, Post, Body,Param, Delete, Put } from '@nestjs/common';
import { StaffService } from './staff.service';
import { CreateStaffDto } from './dto/create-staff.dto';
import { UpdateStaffDto } from './dto/update-staff.dto';

@Controller('staff')
export class StaffController {
  constructor(private readonly staffService: StaffService) {}

  @Post("business/:businessId")
  create(@Param("businessId") businessId:string ,@Body() createStaffDto: CreateStaffDto) {
    return this.staffService.create(businessId,createStaffDto);
  }

  @Get("business/:businessId")
  findAll(@Param("businessId") businessId:string) {
    return this.staffService.findAll(businessId);
  }

  @Get("business/:businessId/:staffId")
  findOne(@Param() params:{businessId:string,staffId:string}) {
    return this.staffService.findOne(params);
  }

  @Put("business/:businessId/:staffId")
  update(@Param() params:{businessId:string,staffId:string}, @Body() updateStaffDto: UpdateStaffDto) {
    return this.staffService.update(params, updateStaffDto);
  }

  @Delete("business/:businessId/:staffId")
  remove(@Param() params:{businessId:string,staffId:string}) {
    return this.staffService.remove(params);
  }
}
