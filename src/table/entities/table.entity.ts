import { Business } from 'src/business/entities/business.entity';
import { Partitioned } from 'src/common/decorator/partitioned.decorator';
import { Order } from 'src/order/entities/order.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { TableStatus } from './tableStatus.enum';


@Entity('restaurant_table')
export class RestaurantTable {
  @PrimaryGeneratedColumn('uuid')
  tableId: string;

  @Column()
  label: string;

  @Column()
  region: string;

  @Column({
    type: 'enum',
    enum: TableStatus,
    default: TableStatus.AVAILABLE
  })
  status: TableStatus;


  @Column({ nullable: true })
  session: string; // <- yeni eklenen alan

  @OneToMany(() => Order, (order) => order.table, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  orders?: Order[];

  @ManyToOne(() => Business, (business) => business.tables, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({name:"businessId"})
  business: Business;

  @Column()
  businessId: string; // FK için kolon

  @Column({type :'decimal' ,default:0, precision: 10, scale: 2})
  totalAmount: number; // FK için kolon


}
