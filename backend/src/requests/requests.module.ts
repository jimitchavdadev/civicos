import { Module } from '@nestjs/common';
import { RequestsController } from './requests.controller';
import { RequestsRepository } from './requests.repository';
import { RequestsService } from './requests.service';
import { RoutingService } from './routing.service';

@Module({
  controllers: [RequestsController],
  providers: [RequestsService, RequestsRepository, RoutingService],
  exports: [RequestsService, RoutingService],
})
export class RequestsModule {}
