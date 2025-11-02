// src/review/entities/review.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
  JoinColumn,
} from 'typeorm';
import { User } from 'src/user/entities/user.entity';
import { MenuItem } from 'src/menu-item/entities/menu-item.entity';
import { Business } from 'src/business/entities/business.entity';



@Entity('review')
export class Review {
  @PrimaryGeneratedColumn('uuid')
  reviewId: string;

  @Column({ type: 'decimal', default: 0 })
  rating: number;

  @Column({ type: 'text', nullable: true })
  comment: string;

  // Foreign Keys
  @Column()
  userId: string;

  @Column()
  menuitemId: string;

  @Column()
  businessId: string;

  // İlişkiler
  @ManyToOne(() => User, (user) => user.reviews, {
    onDelete: 'SET NULL',
    nullable: false,
  })
  @JoinColumn()
  user: User;

  @ManyToOne(() => MenuItem, (menuitem) => menuitem.reviews, {
    onDelete:'CASCADE'
  })
  @JoinColumn()
  menuitem: MenuItem;

  @ManyToOne(() => Business, (business) => business.reviews, {
    onDelete:'CASCADE'
  })
  @JoinColumn({name:"businessId"})
  business: Business;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updateAt: Date;
}

