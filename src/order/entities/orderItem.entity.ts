import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Order } from './order.entity';
import { MenuItem } from 'src/menu-item/entities/menu-item.entity';

@Entity()
export class OrderItem {
  @PrimaryGeneratedColumn("uuid")
  orderItemId: number;

  @ManyToOne(() => Order, (order) => order.items,{ onDelete: 'CASCADE' })
  order: Order;

  @ManyToOne(() => MenuItem, { eager: true ,onDelete:'CASCADE'})
  menuitem: MenuItem;

  @Column()
  quantity: number;

  @Column('decimal')
  unitPrice: number;
}