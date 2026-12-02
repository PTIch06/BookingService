// src/bookings/bookings.module.ts
import { Module } from '@nestjs/common';
import { BookingsController } from './bookings.controller.js';
import { BookingsService } from './bookings.service.js';
import { HealthController } from './health.controller.js';

@Module({
  controllers: [BookingsController, HealthController],
  providers: [BookingsService],
}) export class BookingsModule {}
