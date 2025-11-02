import { Bill } from "src/bill/entities/bill.entity";
import { Business } from "src/business/entities/business.entity";
import { User } from "src/user/entities/user.entity";
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";


@Entity('current')
export class Current {
    @PrimaryGeneratedColumn('uuid')
    currentId: string;
    
    @Column({ type: 'varchar' })
    companyName: string;

    @Column()
    address: string;

    @Column()
    status: string;
    
    @Column({ type: 'varchar', nullable: true })
    phoneNumber: number;

    @Column({ type: 'varchar', nullable: true })
    taxNumber: number;

    @Column({ type: 'varchar', nullable: true })
    category: string;

    @ManyToOne(()=> User, (user) => user.currents, {
        nullable: false,
        onDelete: 'CASCADE',
    })
    @JoinColumn()
    user: User;

    @Column()
    userId: string;

    @OneToMany(() => Bill, (bill) => bill.current, {cascade: ['remove']})
    bills: Bill[];

    @ManyToOne(()=>Business , (business) => business.currents, {
        nullable: false,
        onDelete: 'CASCADE',
    })
    @JoinColumn()
    business: Business;

    @Column()
    businessId: string;

    @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    createdAt: Date;
    
    @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
    updatedAt: Date;

   
}
