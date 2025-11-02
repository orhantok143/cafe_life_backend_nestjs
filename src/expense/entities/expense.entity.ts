import { Business } from 'src/business/entities/business.entity';
import { Staff } from 'src/staff/entities/staff.entity';
import { User } from 'src/user/entities/user.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('expense')
export class Expense {
  @PrimaryGeneratedColumn('uuid')
  expenseId: string;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: false,
  })
  amount: number;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: false,
  })
  description: string;

  @Column({
    type: 'date',
    nullable: false,
  })
  date: Date;

  @Column({
    type: 'varchar',
    length: 50,
    nullable: false,
  })
  category: string;

  @ManyToOne(() => User, (user) => user.expenses, {
    onDelete: 'CASCADE',
    nullable: true,
  })
  @JoinColumn()
  user: User;

  @ManyToOne(() => Staff, (staff) => staff.expenses, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn()
  staff: Staff;

  @ManyToOne(() => Business, (business) => business.expenses, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn()
  business: Business;

  @Column()
  businessId: string;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}


