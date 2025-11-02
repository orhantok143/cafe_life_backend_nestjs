import { HttpException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { CreateBusinessDto } from './dto/create-business.dto';
import { UpdateBusinessDto } from './dto/update-business.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Business } from './entities/business.entity';
import { Repository } from 'typeorm';
import { User } from 'src/user/entities/user.entity';

@Injectable()
export class BusinessService {

constructor(
  @InjectRepository(Business)
  private readonly businessRepository: Repository<Business>,

  @InjectRepository(User)
  private readonly userRepository: Repository<User>,
) {}

  async createBusiness(createBusinessDto: CreateBusinessDto,req:any): Promise<Business> {    
    const user = await this.userRepository.findOneBy({ email:req.user.email });
   
    if (!user) throw new NotFoundException('User not found');

    const business = this.businessRepository.create({
     ...createBusinessDto,
      user,
    });
  
    
    const businessCreated = await this.businessRepository.save(business);
    await this.userRepository.save(user);


    if (!businessCreated) throw new NotFoundException('Business not create');

    return businessCreated
  }

  async findAllBusiness(): Promise<Business[]> {
    const allBusiness = await this.businessRepository.find({relations:["user","menuItems","staffs","tables","panels","reviews"]});
    if (!allBusiness) {
      throw new NotFoundException("Bütün işletmeleri getirirken hata oldu.")
    }
    return allBusiness
  }

  async findOneBusiness(businessId: string): Promise<Business> {
    const findBusiness = await this.businessRepository.findOne({where:{businessId},relations:["user","menuItems","staffs","tables","panels","reviews"]})
    if (!findBusiness) {
      throw new NotFoundException("Işletme getirirken hata oldu.")
    }
    return findBusiness
  }

  async updateBusiness(businessId: string, updateBusinessDto: UpdateBusinessDto): Promise<Business> {
    const business= await this.findOneBusiness(businessId)
     if (!business) {
      throw new NotFoundException("Güncellemek istediğiniz işletme bulunmadı")
    }
    Object.assign(business, updateBusinessDto)
    return this.businessRepository.save(business);
  }

  async removeBusiness(businessId: string):Promise<Business>{
    const business = await this.findOneBusiness(businessId)
    if (!business) {
      throw new NotFoundException("İşletme bulunmadı")
    }
    const result = await this.businessRepository.delete(businessId);
    if (result.affected === 0) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }
    return business
  }
}
