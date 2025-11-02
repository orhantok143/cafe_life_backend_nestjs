import { MenuItem } from 'src/menu-item/entities/menu-item.entity';
import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
} from 'typeorm';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn('uuid')
  productId: string; // ✅ DÜZELTİLDİ

  @Column({ unique: true, type: 'varchar', nullable: false })
  name: string;

  @Column({ nullable: true, type: 'varchar' })
  description?: string;

  @Column({
    precision: 10,
    scale: 2,
    type: 'decimal',
    nullable: true,
    default: 0,
  })
  price: number;

  @Column({ precision: 10, scale: 2, type: 'decimal', nullable: true })
  discountPrice: number;

  @Column({ type: 'varchar', nullable: true })
  discountType: string;

  @Column({ nullable: true, default: 0 })
  averageRating: number;

  @Column({ type: 'varchar', nullable: true })
  image: string;

  @Column({ type: 'varchar', nullable: false })
  category: string; // İlişkili kategori

  @Column({ type: 'varchar', nullable: false })
  subCategory: string;

  @OneToOne(() => MenuItem, (menuItem) => menuItem.product, {
    onDelete: 'CASCADE',
  })
  menuItem: MenuItem; // JoinColumn kullanma, FK oluşturmaz

  @Column({ default: true, type: 'boolean' })
  isActive: boolean;

  @CreateDateColumn({ type: 'timestamp', nullable: false })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', nullable: false })
  updatedAt: Date;
}
