import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Review } from './entities/review.entity';
import { Repository } from 'typeorm';
import { UserService } from 'src/user/user.service';
import { MenuItem } from 'src/menu-item/entities/menu-item.entity';
import { BusinessService } from 'src/business/business.service';

@Injectable()
export class ReviewService {
  constructor(
    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,

    @InjectRepository(MenuItem)
    private readonly menuitemRepository: Repository<MenuItem>,

    private readonly userService: UserService,

    private readonly businessService: BusinessService
  ) {}

  // Create Review
  async createReview(createReviewDto: CreateReviewDto) {
    const { userId, menuitemId, rating, comment } = createReviewDto; 
    
    const existUser = await this.userService.findUser(userId);
    if (!existUser) {
      throw new NotFoundException('Kullanıcı bulunmadı');
    }

    const existMenuitem = await this.menuitemRepository.findOne({
      where: { menuitemId },
    });

    if (!existMenuitem) {
      throw new NotFoundException('Ürünü bulunmadı');
    }

    if (!existMenuitem.businessId) {
      throw new NotFoundException('Menu item için işletme bulunamadı');
    }

    const business = await this.businessService.findOneBusiness(existMenuitem.businessId);

    const newReview = this.reviewRepository.create({
      comment,
      rating,
      userId: existUser.userId,
      user:existUser,
      menuitemId: existMenuitem.menuitemId,
      menuitem:existMenuitem,
      business,
      businessId:business.businessId
    });

    const savedReview = await this.reviewRepository.save(newReview);

    return { savedReview, existMenuitem };
  }

  // GetAllReview
  async findAllReview() {
    return await this.reviewRepository.find({relations:["user"]});
  }

  // Get One Review
  async findOneReview(reviewId: string) {
    const findReview = await this.reviewRepository.findOneBy({ reviewId });
    if (!findReview) {
      throw new NotFoundException('Değerlendirme bulunmadı');
    }
    return findReview;
  }

  // Update Review
  async updateReview(reviewId: string, updateReviewDto: UpdateReviewDto) {
    // 1. Review'ı bul
    const findReview = await this.findOneReview(reviewId);
    if (!findReview) {
      throw new NotFoundException('Değerlendirme bulunmadı');
    }
    // 2. Yeni verilerle güncelle
    Object.assign(findReview, updateReviewDto);

    // 3. İlişkili menuitem'ı al
    const menuitem = findReview.menuitem;

    // 4. Menuitem içindeki review'ü güncelle
    const findIndex = menuitem.reviews.findIndex(
      (review) => review.reviewId === reviewId,
    );

    if (findIndex !== -1) {
      menuitem.reviews[findIndex] = findReview;
    }

    // 5. Ortalama puanı hesapla
    const reviews = menuitem.reviews ?? [];
    const sumRating = reviews.reduce(
      (sum, review) => sum + (review.rating || 0),
      0,
    );
    const averageRating = reviews.length > 0 ? sumRating / reviews.length : 0;
    menuitem.averageRating = averageRating;

    // 6. Kaydet
    await this.menuitemRepository.save(menuitem);
    return await this.reviewRepository.save(findReview);
  }

  // Delete Review
  async removeReview(reviewId: string) {
    // 1. Review'ı bul
    const findReview = await this.findOneReview(reviewId);

    if (!findReview) {
      throw new NotFoundException('Değerlendirme bulunmadı');
    }

    // 2. İlgili MenuItem'ı al
    const menuitem = findReview.menuitem;

    // 3. MenuItem'dan bu review'ı çıkar
    menuitem.reviews = menuitem?.reviews?.filter(
      (review) => review.reviewId !== reviewId,
    );

    // 4. Ortalama puanı güncelle
    const reviews = menuitem.reviews ?? [];
    const sumRating = reviews.reduce(
      (sum, review) => sum + (review.rating || 0),
      0,
    );
    const averageRating = reviews.length > 0 ? sumRating / reviews.length : 0;
    menuitem.averageRating = averageRating;

    // 5. Güncellenmiş menuitem'ı kaydet
    await this.menuitemRepository.save(menuitem);

    // 6. Review'ı sil
    return await this.reviewRepository.remove(findReview);
  }
}

