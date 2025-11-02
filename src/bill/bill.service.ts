import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateBillDto } from './dto/create-bill.dto';
import { UpdateBillDto } from './dto/update-bill.dto';
import { Bill } from './entities/bill.entity';
import { Repository } from 'typeorm';
import { BusinessService } from 'src/business/business.service';
import { UserService } from 'src/user/user.service';
import { CurrentService } from 'src/current/current.service';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class BillService {
  constructor(
    @InjectRepository(Bill)
    private readonly billService: Repository<Bill>,

    private readonly businessService: BusinessService,
    private readonly userService: UserService,
    private readonly currentService: CurrentService,
  ) {}


  async createBill(
    createBillDto: CreateBillDto,
    param: { businessId: string; currentId: string },
    req: any,
  ) {
    const { businessId, currentId } = param;

    const business = await this.businessService.findOneBusiness(businessId);
    if (!business) {
      throw new NotFoundException('İşletme bulunamadı');
    }

    const user = await this.userService.findUser(req.user.userId);
    if (!user) {
      throw new NotFoundException('Kullanıcı bulunamadı');
    }

    const current = await this.currentService.findOneCurrent(param);
    if (!current) {
      throw new NotFoundException('Cari bulunamadı');
    }

    const newBill = this.billService.create({
      ...createBillDto,
      current,
      business,
      user,
    });

    return await this.billService.save(newBill);
  }

  async findAllBill(param: { businessId: string; currentId: string }) {
    const { businessId, currentId } = param;

    const bills = await this.billService.find({
      where: { businessId },
      relations: ['current'], // Assuming you want to load related entities
    });

    if (!bills) {
      throw new NotFoundException('Fatura bulunamadı');
    }
    return bills;
  }

  async findOneBill(param: {
    businessId: string;
    currentId: string;
    billId: string;
  }) {
    const { businessId, currentId, billId } = param;

    const bill = await this.billService.findOne({
      where: {
        billId,
      },
      relations: ['current'], // Assuming you want to load related entities
    });
    return bill;
  }

  async updateBill(
    updateBillDto: UpdateBillDto,
    param: { businessId: string; currentId: string; billId: string },
  ) {
    const { businessId, currentId, billId } = param;
    const bill = await this.billService.findOne({
      where: {
        billId,
      },
    });

    if (!bill) {
      throw new NotFoundException('Fatura bulunamadı');
    }

    Object.assign(bill, updateBillDto);
    return await this.billService.save(bill);
  }

  async removeBill(param: {
    businessId: string;
    currentId: string;
    billId: string;
  }) {
    const { billId, businessId, currentId } = param;

    const bill = await this.billService.findOne({
      where: {
        billId,
      },
    });
    if (!bill) {
      throw new NotFoundException('Fatura bulunamadı');
    }
    await this.billService.remove(bill);
    return bill;
  }
}
