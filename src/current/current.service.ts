import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateCurrentDto } from './dto/create-current.dto';
import { UpdateCurrentDto } from './dto/update-current.dto';
import { Current } from './entities/current.entity';
import { Repository } from 'typeorm';
import { BusinessService } from 'src/business/business.service';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class CurrentService {
  
  constructor(
    @InjectRepository(Current)
    private readonly currentRepository:Repository<Current>,
    private readonly businessService: BusinessService,
    
  ) {}


  async createCurrent(createCurrentDto: CreateCurrentDto, businessId: string) {

    const business = await this.businessService.findOneBusiness(businessId);
    if (!business) {
      throw new NotFoundException('İşletme bulunamadı');
    }
    const newCurrent = this.currentRepository.create({
      ...createCurrentDto,
    
      userId: business.userId, // Assuming the current is linked to the user of the business
      user: business.user, // Assuming the current is linked to the user of the business
      businessId: business.businessId, // Assuming the current is linked to the business
      business: business, // Assuming the current is linked to the business
    });    

    return await this.currentRepository.save(newCurrent);
  }
  

  async findAllCurrent(businessId: string) {
    const business = await this.businessService.findOneBusiness(businessId);
    if (!business) {
      throw new NotFoundException('İşletme bulunamadı');
    }

    const current = await this.currentRepository.find(
      {
        where: { userId: business.userId },
        relations: ['user', 'business',"bills"], // Assuming you want to include user and business relations
        order: { createdAt: 'DESC' }, // Assuming you want to order by creation date
      }
    );

    return current
  }

  async findOneCurrent(params: { businessId: string, currentId: string }) {
    const { businessId, currentId } = params;


    const business = await this.businessService.findOneBusiness(businessId);
    if (!business) {
      throw new NotFoundException('İşletme bulunamadı');
    }
    const current = await this.currentRepository.findOne({
      where: { currentId, userId: business.userId },
    });

    if (!current) {
      throw new NotFoundException('Cari bulunamadı');
    }

    return current
  }

  async updateCurrent(updateCurrentDto: UpdateCurrentDto,param:any) {
    const { currentId,businessId} = param;

    const business = await this.businessService.findOneBusiness(businessId);
    if (!business) {
      throw new NotFoundException('İşletme bulunamadı');
    }
    const current = await this.currentRepository.findOne({
      where: { currentId, userId: business.userId },
    });
    if (!current) {
      throw new NotFoundException('Cari bulunamadı');
    }
    const updatedCurrent = this.currentRepository.merge(current, updateCurrentDto);
    await this.currentRepository.save(updatedCurrent);

    if (!updatedCurrent) {
      throw new NotFoundException('Cari güncellenemedi');

    }

    return updatedCurrent
  }

  async removeCurrent(param:any) {
    const { currentId, businessId } = param;

    const business = await this.businessService.findOneBusiness(businessId);
    if (!business) {
      throw new NotFoundException('İşletme bulunamadı');
    }

    const current = await this.currentRepository.findOne({where: { currentId}});
    if (!current) {
      throw new NotFoundException('Cari bulunamadı');
    }

    const result = await this.currentRepository.remove(current);
    if (!result) {
      throw new NotFoundException('Cari silinemedi');
    }

    return result  
  }
}


