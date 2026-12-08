import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Booking, BookingStatus } from './entities/booking.entity.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking)
    private readonly bookingsRepository: Repository<Booking>,
  ) {}

  findAll(): Promise<Booking[]> {
    return this.bookingsRepository.find({ order: { id: 'ASC' } });
  }

  findOne(id: number): Promise<Booking | null> {
    return this.bookingsRepository.findOneBy({ id });
  }

  create(dto: CreateBookingDto): Promise<Booking> {
    const booking = this.bookingsRepository.create(this.toFields(dto));
    return this.bookingsRepository.save(booking);
  }

  async update(id: number, dto: CreateBookingDto): Promise<Booking> {
    const booking = await this.getOrFail(id);
    if (booking.status === BookingStatus.CANCELLED) {
      throw new ConflictException(`Booking with ID ${id} is cancelled and cannot be updated.`);
    }
    return this.bookingsRepository.save({ ...booking, ...this.toFields(dto) });
  }

  async delete(id: number): Promise<void> {
    const result = await this.bookingsRepository.delete(id);
    if (!result.affected) {
      throw new NotFoundException(`Booking with ID ${id} not found.`);
    }
  }

  async cancel(id: number): Promise<Booking> {
    const booking = await this.getOrFail(id);
    if (booking.status === BookingStatus.CANCELLED) {
      throw new ConflictException(`Booking with ID ${id} is already cancelled.`);
    }
    booking.status = BookingStatus.CANCELLED;
    booking.cancelledAt = new Date();
    return this.bookingsRepository.save(booking);
  }

  private async getOrFail(id: number): Promise<Booking> {
    const booking = await this.findOne(id);
    if (!booking) {
      throw new NotFoundException(`Booking with ID ${id} not found.`);
    }
    return booking;
  }

  private toFields(dto: CreateBookingDto) {
    const { roomId, guestName, startDate, endDate } = dto;
    return { roomId, guestName, startDate, endDate };
  }
}
