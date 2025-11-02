import { HttpException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from './entities/product.entity';
import { Repository } from 'typeorm';
import { Category } from 'src/category/entities/category.entity';
import { SubCategory } from 'src/subcategory/entities/subcategory.entity';

@Injectable()
export class ProductService {

  constructor(
    @InjectRepository(Product)
    private readonly productRepository:Repository<Product>,

    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
    @InjectRepository(SubCategory)
    private readonly subCategoryRepository: Repository<SubCategory>,
  ){}

  async createProduct(createProductDto: CreateProductDto) {      
    
    const existingProduct = await this.productRepository.findOneBy({ name: createProductDto.name });
    if (existingProduct) {
      throw new HttpException('Ürün zaten mevcut.', HttpStatus.BAD_REQUEST);
    }

    if (!createProductDto.name || !createProductDto.price || !createProductDto.category || !createProductDto.subCategory) {
      throw new HttpException('Ürün adı, fiyatı, kategorisi ve alt kategorisi zorunludur.', HttpStatus.BAD_REQUEST);
    }

    if (createProductDto.price <= 0) {
      throw new HttpException('Ürün fiyatı sıfırdan büyük olmalıdır.', HttpStatus.BAD_REQUEST);
    }

    if (createProductDto.isActive === undefined) {
      createProductDto.isActive = true; // Varsayılan değer olarak true atıyoruz
    }

    const existingCategory = await this.categoryRepository.findOneBy({title:createProductDto.category });

    if (!existingCategory) {
      throw new HttpException('Belirtilen kategori bulunamadı.', HttpStatus.BAD_REQUEST);
    }

    
    const existingSubCategory = await this.subCategoryRepository.findOneBy({ title: createProductDto.subCategory });
    if (!existingSubCategory) {
      throw new HttpException('Belirtilen alt kategori bulunamadı.', HttpStatus.BAD_REQUEST);
    }
    
    const newProduct = this.productRepository.create({
      name: createProductDto.name,
      description: createProductDto.description,
      price: createProductDto.price,
      image: createProductDto.image,
      category: existingCategory.title,
      subCategory: existingSubCategory.title,
      isActive: createProductDto.isActive
    });
    
    
    if (!newProduct) {
      throw new NotFoundException("Ürün oluştururken hata oluştu.")
    }

    const saveProduct = await this.productRepository.save(newProduct)



    return saveProduct
  }

  async findAllProduct() {
    return await this.productRepository.find();
  }

  async findOneProduct(productId: string) {
    const foundProduct = await this.productRepository.findOneBy({productId})
    if (!foundProduct) {
      throw new NotFoundException("Ürün bulunmadı.")
    }
    return foundProduct;
  }

  async updateProduct(productId: string, updateProductDto: UpdateProductDto) {    
    const foundProduct = await this.findOneProduct(productId)
    
     if (!foundProduct) {
      throw new NotFoundException("Güncellemek istediğiniz ürün bulunmadı.")
    }
    Object.assign(foundProduct,updateProductDto)
    const result = await this.productRepository.save(foundProduct)
    return result
  }

  async removeProduct(id: string) {
    const foundProduct = await this.findOneProduct(id)
     if (!foundProduct) {
      throw new NotFoundException("Silmek istediğiniz ürün bulunmadı.")
    }
    const result =  await this.productRepository.delete(id)
     if (result.affected === 0) {
          throw new HttpException('User not found', HttpStatus.NOT_FOUND);
        }
    return foundProduct;
  }
}
