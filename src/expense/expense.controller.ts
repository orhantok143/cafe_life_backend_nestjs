import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Request,
} from '@nestjs/common';
import { ExpenseService } from './expense.service';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { Roles } from 'src/common/decorator/roles.decorator';
import { Role } from 'src/user/entities/role.enum';

@Controller('expense')
export class ExpenseController {
  constructor(private readonly expenseService: ExpenseService) {}

  @Roles(Role.Admin)
  @Post(":businessId")
  create(@Param("businessId") businessId:string, @Body() createExpenseDto: CreateExpenseDto,@Request() req:any) {
    return this.expenseService.createExpense(businessId,createExpenseDto,req);
  }

  @Roles(Role.Admin)
  @Get(":businessId")
  findAll(@Param("businessId") businessId:string ) {
    return this.expenseService.findAllExpense(businessId);
  }

  @Roles(Role.Admin)
  @Get(":businessId/:expenseId")
  findOne(@Param() params:{businessId:string,expenseId:string}) {
    return this.expenseService.findOneExpense(params);
  }

  @Roles(Role.Admin)
  @Patch(":businessId/:expenseId")
  update(@Param() params:{businessId:string,expenseId:string}, @Body() updateExpenseDto: UpdateExpenseDto) {
    return this.expenseService.updateExpense(params, updateExpenseDto);
  }

  @Roles(Role.Admin)
  @Delete(":businessId/:expenseId")
  remove(@Param() params:{businessId:string,expenseId:string}) {
    return this.expenseService.removeExpense(params);
  }
}
