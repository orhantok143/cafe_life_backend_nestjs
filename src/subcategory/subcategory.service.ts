import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateSubcategoryDto } from './dto/create-subcategory.dto';
import { UpdateSubcategoryDto } from './dto/update-subcategory.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { SubCategory } from './entities/subcategory.entity';
import { Repository } from 'typeorm';
import { BusinessService } from 'src/business/business.service';
import { CategoryService } from 'src/category/category.service';

@Injectable()
export class SubcategoryService {

  constructor(

    @InjectRepository(SubCategory)
    private readonly subCategoryRepository: Repository<SubCategory>,

    private readonly businessService: BusinessService, // Assuming you have a BusinessService to handle business logic

    private readonly categoryService: CategoryService, // Assuming you have a CategoryService to handle category logic

  ) {}


  async createSubCategory(createSubcategoryDto: CreateSubcategoryDto, param: { businessId: string; categoryId: string }) {
    const { businessId, categoryId } = param;

    const existBusiness = await this.businessService.findOneBusiness(businessId);
    if (!existBusiness) {
      throw new NotFoundException(`İşletme bulunamadı: ${businessId}`);
    }

   const existCategory = await this.categoryService.findOneCategory(categoryId);
    if (!existCategory) {
      throw new NotFoundException(`Kategory bulunamadı: ${categoryId}`);
    }

    const existSubCategory = await this.subCategoryRepository.findOne({
      where: { title: createSubcategoryDto.title, categoryId },
    });

    if (existSubCategory) {
      throw new NotFoundException(`Alt kategori zaten mevcut: ${createSubcategoryDto.title}`);
    }

    const subCategory = this.subCategoryRepository.create({
      ...createSubcategoryDto,
      categoryId,
      businessId,
      category:existCategory
    });

    const savedSubCategory = await this.subCategoryRepository.save(subCategory);
    return savedSubCategory;

  }

  async findAllSubCategory(categoryId: string) {
    const existCategory = await this.categoryService.findOneCategory(categoryId);
    if (!existCategory) {
      throw new NotFoundException(`Kategory bulunamadı: ${categoryId}`);
    }

    const subCategories = await this.subCategoryRepository.find({
      where: { categoryId },
    });

    return subCategories;
    
  }

  async findOneSubCategory(param: { categoryId: string; subcategoryId: string }) {
    const { categoryId, subcategoryId } = param;
    const existCategory = await this.categoryService.findOneCategory(categoryId);
    if (!existCategory) {
      throw new NotFoundException(`Kategory bulunamadı: ${categoryId}`);
    }
    const subCategory = await this.subCategoryRepository.findOne({
      where: { subCategoryId:subcategoryId, categoryId },
      relations: ['category'], // Assuming you want to include the category relation
    });
    if (!subCategory) {
      throw new NotFoundException(`Alt kategori bulunamadı: ${subcategoryId}`);
    }
    return subCategory;
  }

  async updateSubCategory( updateSubcategoryDto: UpdateSubcategoryDto,param: { categoryId: string; subcategoryId: string }) {
    const { categoryId, subcategoryId } = param;
    const existCategory = await this.categoryService.findOneCategory(categoryId);
    if (!existCategory) {
      throw new NotFoundException(`Kategory bulunamadı: ${categoryId}`);
    }
    const subCategory = await this.subCategoryRepository.findOne({
      where: { subCategoryId:subcategoryId,categoryId },

      relations: ['category'], // Assuming you want to include the category relation
    });

    if (!subCategory) {
      throw new NotFoundException(`Alt kategori bulunamadı: ${subcategoryId}`);
    }
    const updatedSubCategory = this.subCategoryRepository.merge(subCategory, updateSubcategoryDto);
    const savedSubCategory = await this.subCategoryRepository.save(updatedSubCategory);
    return savedSubCategory;
  }

  async removeSubCategory(param: { categoryId: string; subcategoryId: string }) {
    const { categoryId, subcategoryId } = param;
    const existCategory = await this.categoryService.findOneCategory(categoryId);
    if (!existCategory) {
      throw new NotFoundException(`Kategory bulunamadı: ${categoryId}`);
    }
    const subCategory = await this.subCategoryRepository.findOne({
      where: { subCategoryId:subcategoryId, categoryId },
      relations: ['category'], // Assuming you want to include the category relation
    });
    if (!subCategory) {
      throw new NotFoundException(`Alt kategori bulunamadı: ${subcategoryId}`);
    }
    await this.subCategoryRepository.remove(subCategory);
    return { message: `Alt kategori başarıyla silindi: ${subcategoryId}` };
  }
}
