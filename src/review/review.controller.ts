import { Controller, Get, Post, Body, Param, Delete, Put } from '@nestjs/common';
import { ReviewService } from './review.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { Roles } from 'src/common/decorator/roles.decorator';
import { Role } from 'src/user/entities/role.enum';

@Controller('review')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  @Roles(Role.User)
  @Post()
  create(@Body() createReviewDto: CreateReviewDto) {
    return this.reviewService.createReview(createReviewDto);
  }

  @Get()
  findAll() {
    return this.reviewService.findAllReview();
  }

  @Get(':reviewId')
  findOne(@Param('reviewId') reviewId: string) {
    return this.reviewService.findOneReview(reviewId);
  }

  @Put(':reviewId')
  update(@Param('reviewId') reviewId: string, @Body() updateReviewDto: UpdateReviewDto) {
    return this.reviewService.updateReview(reviewId, updateReviewDto);
  }

  @Delete(':reviewId')
  remove(@Param('reviewId') reviewId: string) {
    return this.reviewService.removeReview(reviewId);
  }
}
