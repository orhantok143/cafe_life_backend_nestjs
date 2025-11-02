import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Category } from './entities/category.entity';
import { Not, Repository } from 'typeorm';
import { BusinessService } from 'src/business/business.service';

@Injectable()
export class CategoryService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
    private readonly businessService: BusinessService, // Assuming you have a BusinessService to handle business logic
  ) {
  }



  async createCategory(
    createCategoryDto: CreateCategoryDto,
    businessId: string,
  ): Promise<Category> {
    const { title } = createCategoryDto;

    const existcategory = await this.categoryRepository.findOne({
      where: { title },
    });

    if (existcategory) {
      throw new NotFoundException(
        `Eklemek istediğiniz kategori "${title}" zaten mevcut.`,
      );
    }

    const business = await this.businessService.findOneBusiness(businessId);
    if (!business) {
      throw new NotFoundException(`İşletme bulunamadı: ${businessId}`);
    }

    const newCategory = this.categoryRepository.create({
      ...createCategoryDto,
      businessId,
    });

    return await this.categoryRepository.save(newCategory);
  }

  async findAllCategory() {
    return await this.categoryRepository.find({
      relations: ['subCategories'],
    });
  }

  async findOneCategory(categoryId: string): Promise<Category> {
    const category = await this.categoryRepository.findOne({
      where: { categoryId },
    });

    if (!category) {
      throw new NotFoundException(`Kategori bulunamadı: ${categoryId}`);
    }

    return category;
  }

  async updateCategory(
    param: { businessId: string; categoryId: string },
    updateCategoryDto: UpdateCategoryDto,
  ) {
    const { businessId, categoryId } = param;

    const business = await this.businessService.findOneBusiness(businessId);
    if (!business) {
      throw new NotFoundException(`İşletme bulunamadı: ${businessId}`);
    }

    const existingCategory = await this.categoryRepository.findOne({
      where: { categoryId, businessId },
    });

    if (!existingCategory) {
      throw new NotFoundException(`Kategori bulunamadı: ${categoryId}`);
    }

    // Check for duplicate title in the same business
    const duplicateCategory = await this.categoryRepository.findOne({
      where: {
        title: updateCategoryDto.title,
        businessId,
        categoryId: Not(categoryId), // Exclude the current category
      },
    });

    if (duplicateCategory) {
      throw new ConflictException(
        `"${updateCategoryDto.title}" adlı kategori zaten mevcut.`,
      );
    }

    // Update the category
    Object.assign(existingCategory, updateCategoryDto);

    return await this.categoryRepository.save(existingCategory);
  }

  async removeCategory(param: { businessId: string; categoryId: string }) {
    const { businessId, categoryId } = param


    const business = await this.businessService.findOneBusiness(businessId);
    if (!business) {
      throw new NotFoundException(`İşletme bulunamadı: ${businessId}`);
    }

    const category = await this.categoryRepository.findOne({
      where: { categoryId, businessId },
    });

    if (!category) {
      throw new NotFoundException(`Kategori bulunamadı: ${categoryId}`);
    }
    // Remove the category
    return await this.categoryRepository.remove(category);
  }
}
