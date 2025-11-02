import { Business } from "src/business/entities/business.entity";
import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";



@Entity('panel')
export class Panel {
  @PrimaryGeneratedColumn("uuid")
  panelId: string;

  @Column()
  label: string;

  @Column({ unique: true })
  code: string;

  @ManyToOne(() => Business, (business) => business.panels)
  @JoinColumn({name:"businessId"})
  business: Business;

  @Column()
  businessId: string;
}
