import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { DataSource } from 'typeorm';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('Bookings API (e2e, PostgreSQL)', () => {
  let app: INestApplication<App>;

  const valid = {
    roomId: '101',
    guestName: 'Іван Петренко',
    startDate: '2027-01-10',
    endDate: '2027-01-12',
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();
  });

  beforeEach(async () => {
    await app.get(DataSource).query('TRUNCATE TABLE bookings RESTART IDENTITY');
  });

  afterAll(async () => {
    await app.close();
  });

  const createBooking = async () =>
    (await request(app.getHttpServer()).post('/bookings').send(valid).expect(201)).body;

  it('GET /health повертає статус ok', () => {
    return request(app.getHttpServer()).get('/health').expect(200).expect({ status: 'ok' });
  });

  it('POST /bookings зберігає бронювання в БД зі статусом active', async () => {
    const created = await createBooking();
    expect(created).toMatchObject({ id: 1, ...valid, status: 'active', cancelledAt: null });

    const res = await request(app.getHttpServer()).get('/bookings/1').expect(200);
    expect(res.body).toMatchObject(valid);
  });

  it('POST /bookings відхиляє порожнє імʼя гостя', () => {
    return request(app.getHttpServer())
      .post('/bookings')
      .send({ ...valid, guestName: '' })
      .expect(400);
  });

  it('POST /bookings відхиляє дату закінчення раніше дати початку', () => {
    return request(app.getHttpServer())
      .post('/bookings')
      .send({ ...valid, startDate: '2027-01-12', endDate: '2027-01-10' })
      .expect(400);
  });

  it('GET /bookings/:id повертає 404 для неіснуючого бронювання', () => {
    return request(app.getHttpServer()).get('/bookings/999').expect(404);
  });

  it('GET /bookings/:id повертає 400 для нечислового ID', () => {
    return request(app.getHttpServer()).get('/bookings/abc').expect(400);
  });

  it('PUT /bookings/:id оновлює бронювання', async () => {
    const { id } = await createBooking();
    const res = await request(app.getHttpServer())
      .put(`/bookings/${id}`)
      .send({ ...valid, guestName: 'Олена' })
      .expect(200);
    expect(res.body.guestName).toBe('Олена');
  });

  it('DELETE /bookings/:id видаляє запис з БД', async () => {
    const { id } = await createBooking();
    await request(app.getHttpServer()).delete(`/bookings/${id}`).expect(204);
    await request(app.getHttpServer()).get(`/bookings/${id}`).expect(404);
  });

  describe('PATCH /bookings/:id/cancel', () => {
    it('скасовує бронювання: статус cancelled, запис лишається в БД', async () => {
      const { id } = await createBooking();

      const res = await request(app.getHttpServer()).patch(`/bookings/${id}/cancel`).expect(200);
      expect(res.body).toMatchObject({ id, status: 'cancelled' });
      expect(res.body.cancelledAt).not.toBeNull();

      const stored = await request(app.getHttpServer()).get(`/bookings/${id}`).expect(200);
      expect(stored.body.status).toBe('cancelled');
    });

    it('повертає 409 при повторному скасуванні', async () => {
      const { id } = await createBooking();
      await request(app.getHttpServer()).patch(`/bookings/${id}/cancel`).expect(200);
      await request(app.getHttpServer()).patch(`/bookings/${id}/cancel`).expect(409);
    });

    it('повертає 409 при спробі оновити скасоване бронювання', async () => {
      const { id } = await createBooking();
      await request(app.getHttpServer()).patch(`/bookings/${id}/cancel`).expect(200);
      await request(app.getHttpServer()).put(`/bookings/${id}`).send(valid).expect(409);
    });

    it('повертає 404 для неіснуючого бронювання', () => {
      return request(app.getHttpServer()).patch('/bookings/999/cancel').expect(404);
    });
  });
});
