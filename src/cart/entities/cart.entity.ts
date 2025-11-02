import { MenuItem } from 'src/menu-item/entities/menu-item.entity';
import { Column, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';

@Entity('cart')
export class Cart {
  @PrimaryGeneratedColumn('uuid')
  cartId: string;

  @ManyToOne(() => MenuItem, (menuitem) => menuitem.carts)
  menuitem: MenuItem;

  @Column()
  quantity: number;

  @Column()
  status: string;

  @Column()
  userId: string;

  @Column()
  businessId: string;

  @Column()
  tableId: string;
}
