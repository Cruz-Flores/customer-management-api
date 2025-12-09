import { Module } from '@nestjs/common';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { CustomerModule } from './customer/infraestructure/customer.module';
import { DatabaseModule } from './database/database.module';

@Module({
  imports: [CustomerModule, DatabaseModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
