import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('Bookings API (e2e)', () => {
  let app: INestApplication<App>;

  const valid = {
    roomId: '101',
    guestName: 'Іван Петренко',
    startDate: '2027-01-10',
    endDate: '2027-01-12',
  };

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /health повертає статус ok', () => {
    return request(app.getHttpServer()).get('/health').expect(200).expect({ status: 'ok' });
  });

  it('POST /bookings створює бронювання з валідними даними', async () => {
    const res = await request(app.getHttpServer()).post('/bookings').send(valid).expect(201);
    expect(res.body).toMatchObject({ id: 1, ...valid });

    await request(app.getHttpServer()).get('/bookings/1').expect(200);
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
});
