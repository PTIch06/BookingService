import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { BookingsService } from './bookings.service.js';

describe('BookingsService', () => {
  let service: BookingsService;

  const booking = {
    roomId: '101',
    guestName: 'Іван Петренко',
    startDate: '2027-01-10',
    endDate: '2027-01-12',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BookingsService],
    }).compile();

    service = module.get<BookingsService>(BookingsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('генерує послідовні ID для нових бронювань', () => {
    expect(service.create(booking).id).toBe(1);
    expect(service.create(booking).id).toBe(2);
    expect(service.findAll()).toHaveLength(2);
  });

  it('знаходить бронювання за ID', () => {
    const created = service.create(booking);
    expect(service.findOne(created.id)).toEqual(created);
    expect(service.findOne(999)).toBeUndefined();
  });

  it('оновлює існуюче бронювання, зберігаючи ID', () => {
    const created = service.create(booking);
    const updated = service.update(created.id, { ...booking, roomId: '202' });
    expect(updated).toEqual({ ...booking, roomId: '202', id: created.id });
  });

  it('кидає NotFoundException при оновленні неіснуючого бронювання', () => {
    expect(() => service.update(999, booking)).toThrow(NotFoundException);
  });

  it('видаляє бронювання', () => {
    const created = service.create(booking);
    expect(service.delete(created.id)).toBe(true);
    expect(service.findAll()).toHaveLength(0);
  });

  it('кидає NotFoundException при видаленні неіснуючого бронювання', () => {
    expect(() => service.delete(999)).toThrow(NotFoundException);
  });
});
