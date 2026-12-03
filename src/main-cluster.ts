// src/main-cluster.ts
// Імпортуємо основні класи NestJS для створення додатка.
import { NestFactory } from '@nestjs/core';
// Імпортуємо кореневий модуль нашого додатка.
import { AppModule } from './app.module.js';
// Імпортуємо адаптер, що дозволяє NestJS використовувати фреймворк Express.
import { ExpressAdapter } from '@nestjs/platform-express';
// Імпортуємо бібліотеку для інтеграції метрик Prometheus в Express.
import promBundle from 'express-prom-bundle';
import express from 'express';
// === НОВІ ІМПОРТИ ДЛЯ КЛАСТЕРИЗАЦІЇ ===
// Імпортуємо модуль cluster, вбудований у Node.js, для роботи з кластерами.
import cluster from 'cluster'; // або const cluster = require('cluster');
//const cluster = require('cluster');
// Імпортуємо модуль os для отримання інформації про операційну систему,
// зокрема, для визначення кількості ядер процесора.
import * as os from 'os';
// Імпортуємо ValidationPipe для глобального налаштування валідації.
import { ValidationPipe } from '@nestjs/common';
// ======================================

// Функція для запуску додатка NestJS.
// Ця частина коду дублює логіку з вашого файлу main.ts,
// але тепер вона викликається з кожного процесу-робітника.
async function bootstrap() {
  const server = express();
  const app = await NestFactory.create(AppModule, new ExpressAdapter(server));
  // Створюємо middleware для метрик Prometheus.
  const metricsMiddleware = promBundle({ includeMethod: true, includePath: true });
  // Застосовуємо middleware до нашого Express-сервера.
  server.use(metricsMiddleware);
  // === НОВЕ ГЛОБАЛЬНЕ НАЛАШТУВАННЯ ВАЛІДАЦІЇ ===
  // Встановлюємо ValidationPipe глобально, щоб не додавати його до кожного контролера.
  // Це спрощує код і відповідає кращим практикам.
  app.useGlobalPipes(new ValidationPipe());
  // ===========================================
  await app.listen(3000);
  console.log(`Application is running on: ${await app.getUrl()}`);
}

// === НОВА ЛОГІКА КЛАСТЕРИЗАЦІЇ ===
// Визначаємо кількість доступних ядер процесора у системі.
const numCPUs = os.cpus().length;

// Перевіряємо, чи є поточний процес головним (master).
// Node.js створює один головний процес, який потім породжує робітників.
if (cluster.isPrimary) {
  console.log(`Головний процес (master) ${process.pid} запущено.`);
  console.log(`Використовуємо ${numCPUs} ядер процесора.`);

  // Запускаємо стільки робочих процесів (workers), скільки є ядер.
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }

  // Обробляємо подію 'exit' для робочих процесів.
  // Якщо якийсь робітник "впав", головний процес отримає цю подію
  // і автоматично запустить нового робітника на заміну.
  cluster.on('exit', (worker, code, signal) => {
    console.log(`Процес-робітник (worker) ${worker.process.pid} помер. Перезапускаємо...`);
    cluster.fork();
  });
} else {
  // Якщо це не головний процес, а робітник, він запускає додаток NestJS.
  // Кожен робітник має свою власну копію додатка, яка обробляє запити паралельно.
  void bootstrap();
}
// ======================================
