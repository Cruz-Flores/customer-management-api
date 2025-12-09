import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('customers')
export class CustomerEntity {
  @PrimaryColumn('uuid')
  readonly id!: string;

  @Column({ name: 'first_name' })
  readonly firstName!: string;

  @Column({ name: 'last_name' })
  readonly lastName!: string;

  @Column({ unique: true })
  readonly email!: string;

  @Column()
  readonly phone!: string;

  @Column({ name: 'address_line1' })
  readonly addressLine1!: string;

  @Column({ name: 'address_line2', nullable: true })
  readonly addressLine2?: string;

  @Column({ name: 'address_city' })
  readonly addressCity!: string;

  @Column({ name: 'address_state' })
  readonly addressState!: string;

  @Column({ name: 'address_postal_code' })
  readonly addressPostalCode!: string;

  @Column({ name: 'address_country' })
  readonly addressCountry!: string;

  @Column({
    name: 'available_credit',
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0,
  })
  readonly availableCredit!: number;

  @CreateDateColumn({ name: 'created_at' })
  readonly createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', nullable: true, default: null })
  readonly updatedAt!: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  readonly deletedAt?: Date;
}
