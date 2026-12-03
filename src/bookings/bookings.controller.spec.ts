import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { BookingsController } from './bookings.controller.js';
import { BookingsService } from './bookings.service.js';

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
      providers: [BookingsService],
    }).compile();

    controller = module.get<BookingsController>(BookingsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('створює бронювання та повертає його за ID', () => {
    const created = controller.create(dto);
    expect(controller.findOne(String(created.id))).toEqual(created);
    expect(controller.findAll()).toHaveLength(1);
  });

  it('кидає NotFoundException для неіснуючого ID', () => {
    expect(() => controller.findOne('999')).toThrow(NotFoundException);
  });

  it('оновлює та видаляє бронювання', () => {
    const created = controller.create(dto);
    const updated = controller.update(String(created.id), { ...dto, guestName: 'Олена' });
    expect(updated.guestName).toBe('Олена');

    controller.delete(String(created.id));
    expect(controller.findAll()).toHaveLength(0);
  });
});
