import { Booking, BookingStatus } from '../entities/booking.entity.js';

export class FakeBookingsRepository {
  private rows: Booking[] = [];
  private nextId = 1;

  find() {
    return Promise.resolve([...this.rows]);
  }

  findOneBy({ id }: { id: number }) {
    const row = this.rows.find(b => b.id === id);
    return Promise.resolve(row ? { ...row } : null);
  }

  create(fields: Partial<Booking>): Booking {
    return { status: BookingStatus.ACTIVE, cancelledAt: null, ...fields } as Booking;
  }

  save(entity: Booking) {
    if (!entity.id) {
      entity = { ...entity, id: this.nextId++, createdAt: new Date() };
      this.rows.push(entity);
    } else {
      this.rows = this.rows.map(b => (b.id === entity.id ? { ...entity } : b));
    }
    return Promise.resolve({ ...entity });
  }

  delete(id: number) {
    const before = this.rows.length;
    this.rows = this.rows.filter(b => b.id !== id);
    return Promise.resolve({ affected: before - this.rows.length });
  }
}
