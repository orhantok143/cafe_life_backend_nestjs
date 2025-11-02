import { Controller, Get, Post, Body, Patch, Param, Delete, Put } from '@nestjs/common';
import { TableService } from './table.service';
import { CreateTableDto } from './dto/create-table.dto';
import { UpdateTableDto } from './dto/update-table.dto';
import { Roles } from 'src/common/decorator/roles.decorator';
import { Role } from 'src/user/entities/role.enum';
import { StaffRole } from 'src/common/filters/data/staff.entity.roleData';

@Controller('table')
export class TableController {
  constructor(private readonly tableService: TableService) {}
  @Roles(Role.Admin,Role.SuperAdmin)
  @Post(":businessId")
  create(@Body() createTableDto: CreateTableDto, @Param('businessId') businessId: string) {
    return this.tableService.createTables(businessId,createTableDto);
  }

  @Roles(Role.Admin,Role.SuperAdmin,StaffRole.CASHIER)
  @Get(":businessId")
  findAll(@Param('businessId') businessId: string) {
    return this.tableService.findAllTable(businessId);
  }

  @Roles(Role.Admin,Role.SuperAdmin,StaffRole.CASHIER)
  @Get(':businessId/:tableId')
  findOne(@Param() param:{businessId:string,tableId:string}) {
    return this.tableService.findOneTable(param);
  }

  @Roles(Role.Admin,Role.SuperAdmin)
  @Put(':businessId/:tableId')
  update(@Param() param:{businessId:string,tableId:string} , @Body() updateTableDto: UpdateTableDto) {
    return this.tableService.updateTable(param, updateTableDto);
  }
  
  @Roles(Role.Admin,Role.SuperAdmin)
  @Delete(':businessId/:tableId')
  remove(@Param() param:{businessId:string,tableId:string}) {
    return this.tableService.removeTable(param);
  }
}
