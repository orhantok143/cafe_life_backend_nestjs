import { Business } from 'src/business/entities/business.entity';
import { StaffRole } from 'src/common/filters/data/staff.entity.roleData';
import { Expense } from 'src/expense/entities/expense.entity';
import { Order } from 'src/order/entities/order.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';



@Entity('staff')
export class Staff {
  @PrimaryGeneratedColumn('uuid')
  staffId: string;

  @Column({ unique: true })
  username: string;

  @Column({ type: 'varchar', nullable: true })
  password: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  salary: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  advance: number;

  @Column({
    type: 'enum',
    enum: StaffRole,
  })
  role: StaffRole;

  @Column()
  department: string;

  @Column({ type: 'int', default: 0 })
  workingDays: number;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @OneToMany(() => Order, (order) => order.staff, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  orders: Order[];

  @OneToMany(() => Expense, (expense) => expense.staff, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  expenses: Expense[];

  @ManyToOne(() => Business, (business) => business.staffs, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({name:"businessId"})
  business: Business;

 @Column()
  businessId: string; // ✅ sadece column olarak tanımlandı, primary değil

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;
}



