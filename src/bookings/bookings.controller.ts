import { Body, Controller, Delete, Get, HttpCode, NotFoundException, Param, ParseIntPipe, Patch, Post, Put } from '@nestjs/common';
import { BookingsService } from './bookings.service.js';
import { Booking } from './entities/booking.entity.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';

@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get()
  findAll(): Promise<Booking[]> {
    return this.bookingsService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<Booking> {
    const booking = await this.bookingsService.findOne(id);
    if (!booking) {
      throw new NotFoundException(`Booking with ID ${id} not found.`);
    }
    return booking;
  }

  @Post()
  create(@Body() booking: CreateBookingDto): Promise<Booking> {
    return this.bookingsService.create(booking);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() booking: CreateBookingDto): Promise<Booking> {
    return this.bookingsService.update(id, booking);
  }

  @Patch(':id/cancel')
  cancel(@Param('id', ParseIntPipe) id: number): Promise<Booking> {
    return this.bookingsService.cancel(id);
  }

  @Delete(':id')
  @HttpCode(204)
  delete(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.bookingsService.delete(id);
  }
}
