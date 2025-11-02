import { Bill } from "src/bill/entities/bill.entity";
import { Category } from "src/category/entities/category.entity";
import { Current } from "src/current/entities/current.entity";
import { Expense } from "src/expense/entities/expense.entity";
import { MenuItem } from "src/menu-item/entities/menu-item.entity";
import { Order } from "src/order/entities/order.entity";
import { Panel } from "src/panel/entities/panel.entity";
import { Review } from "src/review/entities/review.entity";
import { Staff } from "src/staff/entities/staff.entity";
import { RestaurantTable } from "src/table/entities/table.entity";
import { User } from "src/user/entities/user.entity";
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";


@Entity('business')
export class Business {
  @PrimaryGeneratedColumn('uuid')
  businessId: string;

  @Column({ type: 'varchar' })
  title: string;

  @Column({ type: 'varchar' })
  email: string;

  @Column({ type: 'varchar', nullable: true })
  logo: string; // İşletme logosu için eklenen alan

  @Column({ type: 'varchar' })
  address: string;

  @Column({ type: 'varchar' })
  phone: string;

  @Column({ type: 'varchar' })
  city: string;

  @Column({ type: 'varchar' })
  providen: string;

  @Column({ type: 'jsonb' })
  location: { latitude: number; longitude: number };

  @Column('jsonb', { nullable: true })
  workingHours: {
    monday: { open: string; close: string };
    tuesday: { open: string; close: string };
    wednesday: { open: string; close: string };
    thursday: { open: string; close: string };
    friday: { open: string; close: string };
    saturday: { open: string; close: string };
    sunday: { open: string; close: string };
  };

  @OneToMany(() => MenuItem, menuItem => menuItem.business, { cascade: ['remove'], onDelete: 'CASCADE' })
  menuItems: MenuItem[];

  @OneToMany(() => Review, review => review.business, { cascade: ['remove'], onDelete: 'CASCADE' })
  reviews: Review[];


  @OneToMany(() => Staff, staff => staff.business, { cascade: ['remove'], onDelete: 'CASCADE' })
  staffs: Staff[];

  @ManyToOne(() => User, user => user.businesses, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' }) // Bu satır şart!
  user: User;

  @Column()
  userId: string;

  @OneToMany(() => Order, order => order.business, { cascade: ['remove'], onDelete: 'CASCADE' })
  orders: Order[];

  @OneToMany(() => RestaurantTable, table => table.business, { cascade: ['remove'], onDelete: 'CASCADE' })
  tables: RestaurantTable[];

  @OneToMany(()=>Bill, (bill) => bill.business, {
    nullable: true,
    cascade: ['remove'],
    onDelete: 'CASCADE',
  })
  bills: Bill[];

  @OneToMany(()=> Expense, (expense) => expense.business, {
    cascade: ['remove'],
    onDelete: 'CASCADE',
  })
  expenses: Expense[];

  @OneToMany(()=>Current, (current) => current.business, {
    nullable: false,  
    onDelete: 'CASCADE',
  })
  currents: Current[];

  @OneToMany(()=>Category, (category) => category.business, {
    nullable: true,
    cascade: ['remove'],
    onDelete: 'CASCADE',
  })
  categories: Category[];

  @OneToMany(()=>Panel,(panel)=>panel.business)
  panels:Panel[]

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;    
}