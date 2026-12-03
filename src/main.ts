// src/main.ts
import { NestFactory } from '@nestjs/core'; // NestFactory - це головний клас для створення екземпляра додатка NestJS.
import { AppModule } from './app.module.js'; // AppModule - кореневий модуль нашого додатка.
import { ExpressAdapter } from '@nestjs/platform-express'; // ExpressAdapter - адаптер, що дозволяє NestJS використовувати фреймворк Express.
import promBundle from 'express-prom-bundle'; // promBundle - бібліотека для інтеграції метрик Prometheus в Express.
import express from 'express'; // Імпортуємо фреймворк Express.
// === НОВИЙ ІМПОРТ: для глобальної валідації ===
import { ValidationPipe } from '@nestjs/common';
// =============================================

async function bootstrap() {
  const server = express(); // Створюємо екземпляр Express-сервера.
  const app = await NestFactory.create(AppModule, new ExpressAdapter(server)); // Створюємо екземпляр NestJS-додатка, використовуючи Express як базовий сервер.
  // === НОВИЙ КОД: ГЛОБАЛЬНЕ НАЛАШТУВАННЯ ВАЛІДАЦІЇ ===
  // Ми активуємо ValidationPipe глобально, щоб він автоматично перевіряв
  // всі вхідні дані для всіх маршрутів.
  app.useGlobalPipes(new ValidationPipe());
  // =============================================
  // Створюємо middleware для метрик.
  const metricsMiddleware = promBundle({ includeMethod: true, includePath: true });
  // Застосовуємо middleware до нашого сервера Express.
  server.use(metricsMiddleware);
  await app.listen(3000); // Запускаємо додаток на порту 3000.
  console.log(`Application is running on: ${await app.getUrl()}`); // Виводимо URL додатка в консоль.
}
void bootstrap(); // Запускаємо функцію bootstrap.
