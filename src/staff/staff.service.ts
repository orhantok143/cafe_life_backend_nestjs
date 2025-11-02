import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateStaffDto } from './dto/create-staff.dto';
import { UpdateStaffDto } from './dto/update-staff.dto';
import { Staff } from './entities/staff.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BusinessService } from 'src/business/business.service';
import * as bcrypt from 'bcrypt';


@Injectable()
export class StaffService {
  constructor(
    @InjectRepository(Staff)
    private readonly staffRepository: Repository<Staff>,

    
    private readonly businessService: BusinessService,
  ) {}

  async create(businessId: string, createStaffDto: CreateStaffDto):Promise<Staff> {
    const business = await this.businessService.findOneBusiness(businessId);
    if (!business) {
      throw new NotFoundException('İşletme bulunamadı');
    }
    const existingStaff = await this.staffRepository.findOne({
      where: { username: createStaffDto.username },
    });
    if (existingStaff) {
      throw new NotFoundException('Bu personel zaten var');
    }


    const staff = this.staffRepository.create({
      ...createStaffDto,
      business,
      businessId
    });

    return await this.staffRepository.save(staff);
  }

  async findAll(businessId: string) :Promise<Staff[]>{

    const business = await this.businessService.findOneBusiness(businessId);
    if (!business) {
      throw new NotFoundException('İşletme bulunamadı');
    }
    return await this.staffRepository.find();
  }

  async findOne(params: { businessId: string; staffId: string }):Promise<Staff> {
    const { businessId, staffId } = params;

    const business = await this.businessService.findOneBusiness(businessId);
    if (!business) {
      throw new NotFoundException('İşletme bulunamadı');
    }

    const staff = await this.staffRepository.findOne({
      where: { staffId },
      relations: ['business'],
    });

    if (!staff) {
      throw new NotFoundException('Personel bulunmadı');
    }
    return staff;
  }

  async update(
    params: { businessId: string; staffId: string },
    updateStaffDto: UpdateStaffDto,
  ) {
    const { businessId, staffId } = params;

    const business = await this.businessService.findOneBusiness(businessId);
    if (!business) {
      throw new NotFoundException('İşletme bulunamadı');
    }

    const staff = await this.staffRepository.findOne({
      where: { staffId },
    });

    if (!staff) {
      throw new NotFoundException('Personel bulunmadı');
    }

    Object.assign(staff,updateStaffDto)

    return await this.staffRepository.save(staff)
  }

  async remove(params: { businessId: string; staffId: string }):Promise<Staff> {
    const { businessId, staffId } = params;
    const business = await this.businessService.findOneBusiness(businessId);
    if (!business) {
      throw new NotFoundException('İşletme bulunamadı');
    }
    const staff = await this.staffRepository.findOne({
      where: { staffId },
    });

    if (!staff) {
      throw new NotFoundException('Personel bulunmadı');
    }
    await this.staffRepository.delete(staffId);
    return staff;
  }

  async findStaffWithPassword(params: { businessId: string; password: string }):Promise<Staff>{
    const {businessId,password} = params
    console.log("Params:",params);
    
     const business = await this.businessService.findOneBusiness(businessId);
    if (!business) {
      throw new NotFoundException('İşletme bulunamadı');
    }

    const staff = await this.staffRepository.findOne({ where: { password, businessId } });
    if (!staff) {
      throw new NotFoundException('Personel bulunmadı');
    }

    return staff;
  }
}
