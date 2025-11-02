import { Category } from 'src/category/entities/category.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('subcategory')
export class SubCategory {
  @PrimaryGeneratedColumn('uuid')
  subCategoryId: string;

  @Column({ type: 'varchar', length: 100 })
  title: string;

  @ManyToOne(() => Category, (category) => category.subCategories, {
    onDelete: 'CASCADE',
  })
  @JoinColumn()
  category: Category;

  @Column()
  categoryId: string;

  @Column()
  businessId: string;
}