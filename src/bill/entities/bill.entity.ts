import { Business } from 'src/business/entities/business.entity';
import { Partitioned } from 'src/common/decorator/partitioned.decorator';
import { Current } from 'src/current/entities/current.entity';
import { User } from 'src/user/entities/user.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('bill')
export class Bill {
  @PrimaryGeneratedColumn('uuid')
  billId: string;

  @Column({ type: 'varchar' })
  billNo: string;

  @Column({ type: 'decimal' })
  amount: number;

  @Column({ type: 'date', nullable: true })
  date?: Date;

  @Column({ type: 'varchar', nullable: true })
  type: string;

  @ManyToOne(() => Business, { onDelete: 'CASCADE' })
  @JoinColumn()
  business: Business;

  @Column()
  businessId: string;

  @ManyToOne(() => Current, (current) => current.bills)
  @JoinColumn()
  current: Current;

  @Column()
  currentId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn()
  user: User;

  @Column()
  userId: string;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  updatedAt: Date;
}
