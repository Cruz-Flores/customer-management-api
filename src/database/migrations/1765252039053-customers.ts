import { MigrationInterface, QueryRunner } from "typeorm";

export class Customers1765252039053 implements MigrationInterface {
    name = 'Customers1765252039053'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "customers" ("id" uuid NOT NULL, "first_name" character varying NOT NULL, "last_name" character varying NOT NULL, "email" character varying NOT NULL, "phone" character varying NOT NULL, "address_line1" character varying NOT NULL, "address_line2" character varying, "address_city" character varying NOT NULL, "address_state" character varying NOT NULL, "address_postal_code" character varying NOT NULL, "address_country" character varying NOT NULL, "available_credit" numeric(10,2) NOT NULL DEFAULT '0', CONSTRAINT "UQ_8536b8b85c06969f84f0c098b03" UNIQUE ("email"), CONSTRAINT "PK_133ec679a801fab5e070f73d3ea" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "customers"`);
    }

}
