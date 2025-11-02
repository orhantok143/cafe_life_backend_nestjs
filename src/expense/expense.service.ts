import { UserService } from './../user/user.service';
import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { Repository } from 'typeorm';
import { Expense } from './entities/expense.entity';
import { BusinessService } from 'src/business/business.service';
import { StaffService } from 'src/staff/staff.service';
import { Staff } from 'src/staff/entities/staff.entity';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class ExpenseService {
  constructor(
    @InjectRepository(Expense)
    private readonly expenseRepository:Repository<Expense>,
    private readonly businessService: BusinessService,
    private readonly userService: UserService,
    private readonly staffService: StaffService,
  ) {}



  //Create Function
  async createExpense(businessId: string, createExpenseDto: CreateExpenseDto,req) {
    const { person } = createExpenseDto;   
    const {userId} = req.user

    const business = await this.businessService.findOneBusiness(businessId);
    if (!business) {
      throw new NotFoundException('İşletme bulunmadı');
    }

    let params = { businessId, staffId: userId };

    let personStaff:Staff;

    if (person) {
      let params = { businessId, staffId: person };
      personStaff = await this.staffService.findOne(params)
      personStaff.advance+= createExpenseDto.amount
      await this.staffService.update(params,personStaff)
    }

    
    let u:any = null
    let s:any = null
    u = await this.userService.findUser(userId);
    
    if (!u) {
      s = await this.staffService.findOne(params);
    }
    
    const newExpense = this.expenseRepository.create({
      ...createExpenseDto,
      business,
      businessId,
      user: u,
      staff:s
    });

    return await this.expenseRepository.save(newExpense);
  }

  //FindAll Function
  async findAllExpense(businessId: string) {

    const business = await this.businessService.findOneBusiness(businessId);
    if (!business) {
      throw new NotFoundException('İşletme bulunmadı');
    }

    return await this.expenseRepository.find({ where: { businessId } });
  }

  //FindOne Function
  async findOneExpense(params: { businessId: string; expenseId: string }) {
    const { businessId, expenseId } = params;

    const business = await this.businessService.findOneBusiness(businessId);
    if (!business) {
      throw new NotFoundException('İşletme bulunmadı');
    }

    const foundExpense = await this.expenseRepository.findOne({ where: { expenseId } });

    if (!foundExpense) {
      throw new NotFoundException('Gider bulunmadı');
    }

    return foundExpense;
  }

  //update Function
  async updateExpense(
    params: { businessId: string; expenseId: string },
    updateExpenseDto: UpdateExpenseDto,
  ) {
    const { businessId, expenseId } = params;

    const business = await this.businessService.findOneBusiness(businessId);
    if (!business) {
      throw new NotFoundException('İşletme bulunmadı');
    }

    const foundExpense = await this.expenseRepository.findOne({ where: { expenseId } });

    if (!foundExpense) {
      throw new NotFoundException('Gider bulunmadı');
    }

    Object.assign(foundExpense, updateExpenseDto);

    return await this.expenseRepository.save(foundExpense);
  }

  //Delete Function
  async removeExpense(params: { businessId: string; expenseId: string }) {
    const { businessId, expenseId } = params;

    const business = await this.businessService.findOneBusiness(businessId);
    if (!business) {
      throw new NotFoundException('İşletme bulunmadı');
    }

    const foundExpense = await this.expenseRepository.findOne({ where: { expenseId } });

    if (!foundExpense) {
      throw new NotFoundException('Gider bulunmadı');
    }

    await this.expenseRepository.delete(expenseId);

    return foundExpense;
  }
}
