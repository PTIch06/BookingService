import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { BookingsService } from './bookings.service.js';
import { Booking, BookingStatus } from './entities/booking.entity.js';
import { FakeBookingsRepository } from './testing/fake-bookings.repository.js';

describe('BookingsService', () => {
  let service: BookingsService;

  const dto = {
    roomId: '101',
    guestName: 'Іван Петренко',
    startDate: '2027-01-10',
    endDate: '2027-01-12',
    datesAreValid: 'datesAreValid',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BookingsService, { provide: getRepositoryToken(Booking), useClass: FakeBookingsRepository }],
    }).compile();

    service = module.get<BookingsService>(BookingsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('створює бронювання зі статусом active', async () => {
    const created = await service.create(dto);
    expect(created).toMatchObject({ id: 1, roomId: '101', status: BookingStatus.ACTIVE, cancelledAt: null });
    expect(created).not.toHaveProperty('datesAreValid');
    expect(await service.findAll()).toHaveLength(1);
  });

  it('знаходить бронювання за ID', async () => {
    const created = await service.create(dto);
    expect(await service.findOne(created.id)).toMatchObject({ id: created.id });
    expect(await service.findOne(999)).toBeNull();
  });

  it('оновлює існуюче бронювання, зберігаючи ID', async () => {
    const created = await service.create(dto);
    const updated = await service.update(created.id, { ...dto, roomId: '202' });
    expect(updated).toMatchObject({ id: created.id, roomId: '202' });
  });

  it('кидає NotFoundException при оновленні неіснуючого бронювання', async () => {
    await expect(service.update(999, dto)).rejects.toThrow(NotFoundException);
  });

  it('видаляє бронювання', async () => {
    const created = await service.create(dto);
    await service.delete(created.id);
    expect(await service.findAll()).toHaveLength(0);
  });

  it('кидає NotFoundException при видаленні неіснуючого бронювання', async () => {
    await expect(service.delete(999)).rejects.toThrow(NotFoundException);
  });

  describe('cancel', () => {
    it('змінює статус на cancelled і фіксує час скасування, не видаляючи запис', async () => {
      const created = await service.create(dto);
      const cancelled = await service.cancel(created.id);

      expect(cancelled.status).toBe(BookingStatus.CANCELLED);
      expect(cancelled.cancelledAt).toBeInstanceOf(Date);
      expect(await service.findOne(created.id)).toMatchObject({ status: BookingStatus.CANCELLED });
    });

    it('кидає ConflictException при повторному скасуванні', async () => {
      const created = await service.create(dto);
      await service.cancel(created.id);
      await expect(service.cancel(created.id)).rejects.toThrow(ConflictException);
    });

    it('кидає NotFoundException для неіснуючого бронювання', async () => {
      await expect(service.cancel(999)).rejects.toThrow(NotFoundException);
    });

    it('забороняє оновлювати скасоване бронювання', async () => {
      const created = await service.create(dto);
      await service.cancel(created.id);
      await expect(service.update(created.id, dto)).rejects.toThrow(ConflictException);
    });
  });
});
