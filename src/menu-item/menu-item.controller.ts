import { Controller, Get, Post, Body, Param, Delete, Put } from '@nestjs/common';
import { MenuItemService } from './menu-item.service';
import { CreateMenuItemDto } from './dto/create-menu-item.dto';
import { UpdateMenuItemDto } from './dto/update-menu-item.dto';
import { Roles } from 'src/common/decorator/roles.decorator';
import { Role } from 'src/user/entities/role.enum';
import { StaffRole } from 'src/common/filters/data/staff.entity.roleData';

@Controller('menuitem')
export class MenuItemController {
  constructor(private readonly menuItemService: MenuItemService) {}

  @Roles(Role.Admin, Role.SuperAdmin, StaffRole.CASHIER)
  @Post(":businessId")
  create(@Body() createMenuItemDto: CreateMenuItemDto, @Param() param:{businessId:string}) {
    return this.menuItemService.createMenuItem(createMenuItemDto,param);
  }

  @Roles(Role.Admin, Role.SuperAdmin, StaffRole.CASHIER,Role.User)
  @Get(":businessId")
  findAll(@Param("businessId") businessId:any) {
    return this.menuItemService.findAllMenuItem(businessId);
  }

  @Roles(Role.Admin, Role.SuperAdmin, StaffRole.CASHIER,Role.User)
  @Get(':businessId/:menuitemId')
  findOne(@Param() param:{businessId:string, menuitemId:string}) {
    return this.menuItemService.findOneMenuItem(param);
  }

  @Roles(Role.Admin, Role.SuperAdmin, StaffRole.CASHIER,Role.User)
  @Put(':businessId/:menuitemId')
  update(@Param() param:{businessId:string, menuitemId:string}, @Body() updateMenuItemDto: UpdateMenuItemDto) {
    return this.menuItemService.updateMenuItem(param, updateMenuItemDto);
  }

  @Roles(Role.Admin, Role.SuperAdmin, StaffRole.CASHIER)
  @Delete(':businessId/:menuitemId')
  remove(@Param() param:{businessId:string, menuitemId:string}) {
    return this.menuItemService.removeMenuItem(param);
  }
}
