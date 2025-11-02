import {
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateMenuItemDto } from './dto/create-menu-item.dto';
import { UpdateMenuItemDto } from './dto/update-menu-item.dto';
import { MenuItem } from './entities/menu-item.entity';
import { In, Repository } from 'typeorm';
import { BusinessService } from 'src/business/business.service';
import { isUUID } from 'class-validator';
import { ProductService } from 'src/product/product.service';
import { InjectRepository } from '@nestjs/typeorm';
@Injectable()
export class MenuItemService {
  constructor(
    @InjectRepository(MenuItem)
    private readonly menuitemRepository: Repository<MenuItem>,

    private readonly businessService: BusinessService,
    private readonly productService: ProductService,
  ) {}

  async createMenuItem(
    createMenuItemDto: CreateMenuItemDto,
    param: { businessId: string },
  ): Promise<MenuItem | MenuItem[]> {
    const { productId } = createMenuItemDto;
    const { businessId } = param;

    const business = await this.businessService.findOneBusiness(businessId);
    if (!business) {
      throw new NotFoundException(
        'Menusünü oluşturmak istediğiniz işletme bulunmadı',
      );
    }

    // Çoklu ürün varsa her biri için menu_item oluştur
    if (Array.isArray(productId) && productId.length > 0) {
      // Önce mevcutta kayıtlı olan tüm productId'leri tek seferde al
      const existingItems = await this.menuitemRepository.find({
        where: {
          businessId,
          productId: In(productId),
        },
        select: ['productId'],
      });


      // Mevcut kayıtlı ürün ID'lerini set olarak al
      const existingProductIds = new Set(
        existingItems.map((item) => item.productId),
      );

      // Filtrele: sadece daha önce eklenmemiş ürünleri işle
      const newProductIds = productId.filter(
        (id) => !existingProductIds.has(id),
      );


      // Eğer yeni ürün yoksa, boş dizi dön
      if (newProductIds.length === 0) {
        return [];
      }

      // Yeni ürünleri oluştur
      const savedItems = await Promise.all(
        newProductIds.map(async (id) => {
          const product = await this.productService.findOneProduct(id);
          const menuItem = this.menuitemRepository.create({
            ...createMenuItemDto,
            product,
            business,
            businessId: business.businessId,
            productId: id,
            reviews: [],
            orderitems:[]
          });

          return await this.menuitemRepository.save(menuItem);
        }),
      );
      
      return savedItems; // sadece yeni eklenen MenuItem’ler
    }

    // Tekli ürün varsa önce ürün oluştur, sonra menu_item kaydet
    const newProduct =
      await this.productService.createProduct(createMenuItemDto);

    const menuItem = this.menuitemRepository.create({
      ...createMenuItemDto,
      product: newProduct,
      business,
      businessId: business.businessId,
      productId: newProduct.productId,
      reviews: [],
    });

    const savedMenuItem = await this.menuitemRepository.save(menuItem);
    return savedMenuItem;
  }

  async findAllMenuItem(businessId: string): Promise<MenuItem[]> {
    if (!isUUID(businessId)) {
      throw new Error('Invalid business ID');
    }

    const existBusiness =
      await this.businessService.findOneBusiness(businessId);
    if (!existBusiness) {
      throw new NotFoundException('İşletme bulunamadı');
    }

    const menuitems = await this.menuitemRepository.find({
      relations: ['product', 'reviews.user'],
    });

    return menuitems;
  }

  async findOneMenuItem(param: {
    businessId: string;
    menuitemId: string;
  }): Promise<MenuItem> {
    const { businessId, menuitemId } = param;

    if (!isUUID(businessId) || !isUUID(menuitemId)) {
      throw new HttpException('Invalid ID format', HttpStatus.BAD_REQUEST);
    }

    const business = await this.businessService.findOneBusiness(businessId);
    if (!business) {
      throw new NotFoundException('İşletme bulunamadı');
    }
    const foundMenuItem = await this.menuitemRepository.findOne({
      where: { menuitemId },
      relations: ['product', 'reviews'],
    });
    if (!foundMenuItem) {
      throw new NotFoundException('Menü öğesi bulunamadı');
    }
    return foundMenuItem;
  }

  async updateMenuItem(
    param: { businessId: string; menuitemId: string },
    updateMenuItemDto: UpdateMenuItemDto,
  ): Promise<MenuItem> {
    const { businessId, menuitemId } = param;
    if (!isUUID(businessId) || !isUUID(menuitemId)) {
      throw new HttpException('Invalid ID format', HttpStatus.BAD_REQUEST);
    }

    const business = await this.businessService.findOneBusiness(businessId);
    if (!business) {
      throw new NotFoundException('İşletme bulunamadı');
    }

    const foundMenuItem = await this.menuitemRepository.findOne({
      where: { menuitemId },
    });

    if (!foundMenuItem) {
      throw new NotFoundException('Güncellemek istediğiniz ürün bulunamadı.');
    }

    // 🟢 DTO içeriğini atıyoruz
    Object.assign(foundMenuItem, updateMenuItemDto);

    const { productId, reviews, ...res } = updateMenuItemDto;
    // Only include reviews if it's compatible, otherwise omit it
    const updateData = { ...res };
    const result = await this.menuitemRepository.update(menuitemId, updateData);

    if (!result.affected) {
      throw new NotFoundException('Güncelleme işlemi başarısız oldu.');
    }

    if (updateMenuItemDto.image) {
      await this.productService.updateProduct(
        foundMenuItem.productId,
        updateMenuItemDto,
      );
    }

    // Return the updated entity
    const updatedMenuItem = await this.menuitemRepository.findOne({
      where: { menuitemId },
    });
    if (!updatedMenuItem) {
      throw new NotFoundException('Güncellenen menü öğesi bulunamadı.');
    }
    return updatedMenuItem;
  }

  async removeMenuItem(param: {
    businessId: string;
    menuitemId: string;
  }): Promise<MenuItem> {
    const { businessId, menuitemId } = param;

    const business = await this.businessService.findOneBusiness(businessId);
    if (!business) {
      throw new NotFoundException('İşletme bulunamadı');
    }

    if (!isUUID(param.businessId) || !isUUID(menuitemId)) {
      throw new HttpException('Invalid ID format', HttpStatus.BAD_REQUEST);
    }

    const menuitem = await this.findOneMenuItem({ businessId, menuitemId });
    const result = await this.menuitemRepository.delete({
      menuitemId: menuitemId,
    });
    await this.productService.removeProduct(menuitem.productId);

    if (result.affected === 0) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }
    return menuitem;
  }

  async getMenuGroupedByCategory(businessId: string): Promise<any[]> {
    const business = await this.businessService.findOneBusiness(businessId);
    if (!business) {
      throw new NotFoundException('İşletme bulunamadı');
    }

    const items = await this.menuitemRepository.find();

    const grouped = new Map<string, Map<string, MenuItem[]>>();

    for (const item of items) {
      const cat = item.category || 'Diğer';
      const sub = item.subCategory || 'Alt Kategori Yok';

      if (!grouped.has(cat)) {
        grouped.set(cat, new Map());
      }

      const subMap = grouped.get(cat)!;

      if (!subMap.has(sub)) {
        subMap.set(sub, []);
      }

      subMap.get(sub)!.push(item);
    }

    // Şimdi nested objeye dönüştürelim
    const result: {
      category: string;
      subcategories: { subCategory: string; menuitems: MenuItem[] }[];
    }[] = [];
    for (const [category, subMap] of grouped.entries()) {
      const subcategories: { subCategory: string; menuitems: MenuItem[] }[] =
        [];

      for (const [subCategory, menuitems] of subMap.entries()) {
        subcategories.push({
          subCategory,
          menuitems,
        });
      }

      result.push({
        category,
        subcategories,
      });
    }

    return result;
  }
}
