// src/user/user.entity.ts
import { Business } from 'src/business/entities/business.entity';
import { Order } from 'src/order/entities/order.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Role } from './role.enum';
import { Expense } from 'src/expense/entities/expense.entity';
import { Current } from 'src/current/entities/current.entity';
import { Bill } from 'src/bill/entities/bill.entity';
import { Review } from 'src/review/entities/review.entity';

// User Entity
@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  userId: string;

  @Column({ unique: true, type: 'varchar', nullable: false })
  username: string;

  @Column({type: 'varchar', nullable: false })
  name: string;

  @Column({ unique: true, type: 'varchar', nullable: false })
  email: string;

  @Column({ type: 'varchar', nullable: false }) // select: false to prevent password from being returned in queries
  password: string;

  @Column({
    type: 'enum',
    enum: Role,
    default: Role.User, // 👈 BU ÖNEMLİ
  })
  role: Role;

  @Column({ type: 'varchar', nullable: true })
  profilePicture: string; // Assuming profilePicture is a URL or path to the image

  @Column({ type: 'varchar', nullable: true })
  phoneNumber: string; // Assuming phoneNumber is a string, can be formatted as needed

  @Column({ type: 'jsonb', default: () => "'[]'::jsonb" })
  folowerId: any[];

  @Column({ type: 'jsonb', default: () => "'[]'::jsonb" })
  folowingId: any[];

  @Column({ type: 'jsonb', default: () => "'[]'::jsonb" })
  favorites: any[];

  @Column({ type: 'varchar', nullable: true })
  address: string; // Assuming address is a string, can be formatted as needed

  @Column({ type: 'varchar', nullable: true })
  city: string; // Assuming city is a string, can be formatted as needed

  @Column({ type: 'varchar', nullable: true })
  country: string; // Assuming country is a string, can be formatted as needed

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @OneToMany(() => Business, (business) => business.user, {
    cascade: ['remove'],
    onDelete: 'CASCADE',
  })
  businesses: Business[];

  @OneToMany(() => Expense, (expense) => expense.user, {
    cascade: ['remove'],
    onDelete: 'CASCADE',
  })
  expenses: Expense[];

  @OneToMany(() => Order, (order) => order.user)
  orders: Order[];

  @OneToMany(() => Current, (current) => current.user, {
    cascade: ['remove'],
    onDelete: 'CASCADE',
  })
  currents: Current[];

  @Column({ type: 'varchar', nullable: true })
  currentId: string;

  @OneToMany(() => Bill, (bill) => bill.user, {
    cascade: ['remove'],
    onDelete: 'CASCADE',
  })
  bills: Bill[];

  @Column({ type: 'varchar', nullable: true })
  billId: string;

  @OneToMany(() => Review, (review) => review.user)
  reviews: Review[];

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}


