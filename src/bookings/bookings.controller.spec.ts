import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { BookingsController } from './bookings.controller.js';
import { BookingsService } from './bookings.service.js';
import { Booking, BookingStatus } from './entities/booking.entity.js';
import { FakeBookingsRepository } from './testing/fake-bookings.repository.js';

describe('BookingsController', () => {
  let controller: BookingsController;

  const dto = {
    roomId: '101',
    guestName: 'Іван Петренко',
    startDate: '2027-01-10',
    endDate: '2027-01-12',
    datesAreValid: 'datesAreValid',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BookingsController],
      providers: [BookingsService, { provide: getRepositoryToken(Booking), useClass: FakeBookingsRepository }],
    }).compile();

    controller = module.get<BookingsController>(BookingsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('створює бронювання та повертає його за ID', async () => {
    const created = await controller.create(dto);
    expect(await controller.findOne(created.id)).toMatchObject({ id: created.id });
    expect(await controller.findAll()).toHaveLength(1);
  });

  it('кидає NotFoundException для неіснуючого ID', async () => {
    await expect(controller.findOne(999)).rejects.toThrow(NotFoundException);
  });

  it('оновлює, скасовує та видаляє бронювання', async () => {
    const created = await controller.create(dto);
    expect((await controller.update(created.id, { ...dto, guestName: 'Олена' })).guestName).toBe('Олена');
    expect((await controller.cancel(created.id)).status).toBe(BookingStatus.CANCELLED);

    await controller.delete(created.id);
    expect(await controller.findAll()).toHaveLength(0);
  });
});
