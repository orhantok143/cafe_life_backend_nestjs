import { Controller, Get, Post, Body, Param, Delete, Put } from '@nestjs/common';
import { SubcategoryService } from './subcategory.service';
import { CreateSubcategoryDto } from './dto/create-subcategory.dto';
import { UpdateSubcategoryDto } from './dto/update-subcategory.dto';
import { Roles } from 'src/common/decorator/roles.decorator';
import { Role } from 'src/user/entities/role.enum';
import { StaffRole } from 'src/common/filters/data/staff.entity.roleData';

@Controller('subcategory')
export class SubcategoryController {
  constructor(private readonly subcategoryService: SubcategoryService) {}

  @Roles(Role.Admin, StaffRole.CASHIER,Role.SuperAdmin)
  @Post(":businessId/:categoryId")
  create(@Param() param:{businessId:string,categoryId:string} ,@Body() createSubcategoryDto: CreateSubcategoryDto) {
    return this.subcategoryService.createSubCategory(createSubcategoryDto, param);
  }

  @Roles(Role.Admin, StaffRole.CASHIER,Role.SuperAdmin)
  @Get(":businessId/:categoryId")
  findAll(@Param("categoryId") categoryId:string) {
    return this.subcategoryService.findAllSubCategory(categoryId);
  }

  @Roles(Role.Admin, StaffRole.CASHIER,Role.SuperAdmin)
  @Get(':businessId/:categoryId/:subcategoryId')
  findOne(@Param()  param: {categoryId:string,subcategoryId: string}) {
    return this.subcategoryService.findOneSubCategory(param);
  }

  @Roles(Role.Admin, StaffRole.CASHIER,Role.SuperAdmin)
  @Put(':businessId/:categoryId/:subcategoryId')
  update(@Param()  param: {categoryId:string,subcategoryId: string}, @Body() updateSubcategoryDto: UpdateSubcategoryDto) {
    return this.subcategoryService.updateSubCategory(updateSubcategoryDto, param);
  }

  @Roles(Role.Admin, StaffRole.CASHIER,Role.SuperAdmin)
  @Delete(':businessId/:categoryId/:subcategoryId')
  remove(@Param() param: {categoryId:string,subcategoryId: string}) {
    return this.subcategoryService.removeSubCategory(param);
  }
}
