import { Business } from 'src/business/entities/business.entity';
import { Cart } from 'src/cart/entities/cart.entity';
import { Order } from 'src/order/entities/order.entity';
import { OrderItem } from 'src/order/entities/orderItem.entity';
import { Product } from 'src/product/entities/product.entity';
import { Review } from 'src/review/entities/review.entity';
import {
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
  JoinTable,
  JoinColumn,
  OneToOne,
  OneToMany,
} from 'typeorm';

@Entity('menu_item')
export class MenuItem {
  @PrimaryGeneratedColumn('uuid')
  menuitemId: string;

  @Column({ nullable: true, default: '' })
  name?: string;

  @Column({ nullable: true, type: 'varchar', default: '' })
  description?: string;

  @Column({ nullable: true, type: 'varchar', default: '' })
  category?: string;

  @Column({ nullable: true, type: 'varchar', default: '' })
  subCategory?: string;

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

  @Column({ type: 'varchar', nullable: false, default: 'New' })
  badge: string;

  @OneToMany(() => Cart, (cart) => cart.menuitem, {
    nullable: true, // cart silindiğinde menuitem cartId'si null olabilir
    onDelete: 'SET NULL', // cart silindiğinde menuitem.cartId alanı null yapılır
  })
  carts: Cart[];

  @OneToMany(() => Review, (review) => review.menuitem, {
    onDelete: 'CASCADE',
  })
  reviews: Review[];

  @Column({ type: 'decimal', nullable: true, default: 0 })
  averageRating: number;

  @Column({ type: 'varchar', nullable: true })
  image: string;

  @Column({ default: true })
  isActive: boolean;

  // ✅ Product ilişki ve foreign key
  @Column()
  productId: string;

  @OneToOne(() => Product, (product) => product.menuItem, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'productId' })
  product: Product;

  // ✅ Business ilişki ve foreign key
  @Column()
  businessId: string;

  @ManyToOne(() => Business, (business) => business.menuItems, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'businessId' })
  business: Business;

  // ✅ ManyToMany ilişkisi
  @ManyToMany(() => OrderItem, (orderitem) => orderitem.menuitem, {
    onDelete: 'CASCADE',
  })
  @JoinTable()
  orderitems: OrderItem[];

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  created_at: Date;

  @UpdateDateColumn({
    name: 'updated_at',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  updated_at: Date;
}
