import { Business } from "src/business/entities/business.entity";
import { Product } from "src/product/entities/product.entity";
import { SubCategory } from "src/subcategory/entities/subcategory.entity";
import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from "typeorm";


@Entity('category')
export class Category {
  @PrimaryGeneratedColumn("uuid")
  categoryId: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  title: string;

  @ManyToOne(() => Business, (business) => business.categories, { onDelete: 'CASCADE' })
  business: Business;

  @Column()
  businessId: string;

  @OneToMany(() => SubCategory, (subCategory) => subCategory.category, {
    cascade: true, // remove yeterli, ama true dersen insert/update da dahil olur
    onDelete: 'CASCADE',
    
  })
  subCategories: SubCategory[];
}