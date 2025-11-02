import { Staff } from 'src/staff/entities/staff.entity';
import { User } from 'src/user/entities/user.entity';
import { Business } from 'src/business/entities/business.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { RestaurantTable } from 'src/table/entities/table.entity';
import { OrderItem } from './orderItem.entity';

export enum OrderStatus {
  PENDING = 'Beklemede',
  PREPARING = 'Hazırlanıyor',
  READY = 'Hazır',
  COMPLETED = 'Teslim Edildi',
  CANCELLED = 'İptal Edildi',
}

@Entity('order')
export class Order {
  @PrimaryGeneratedColumn('uuid')
  orderId: string;

  @Column({ type: 'enum', enum: OrderStatus, default: OrderStatus.PENDING })
  status: OrderStatus;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  totalAmount: number;

  @Column({ default: 'Nakit' })
  paymentType: string;

  @ManyToOne(() => Staff, (staff) => staff.orders, {nullable:true,cascade:true, onDelete:'CASCADE'})
  @JoinColumn({ name: 'staffId' })
  staff: Staff;

  @Column({nullable:true})
  staffId: string;

  @ManyToOne(() => Business, (business) => business.orders, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'businessId' })
  business: Business;

  @Column()
  businessId: string;

  @ManyToOne(() => RestaurantTable, (table) => table.orders, {
    nullable: false,
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  @JoinColumn({ name: 'tableId' })
  table: RestaurantTable;

  @Column()
  tableId: string;

  @OneToMany(() => OrderItem, (item) => item.order, {
    cascade: true,
    eager: true,
    onDelete:'CASCADE'
  })
  items: OrderItem[];

  @ManyToOne(() => User, (user) => user.orders, {
    onDelete: 'SET NULL',
    nullable: true,
    onUpdate:'CASCADE'
  })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ nullable: true })
  userId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}


