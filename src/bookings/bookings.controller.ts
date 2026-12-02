// Імпортуємо необхідні декоратори та класи з NestJS.
// Controller: позначає, що це клас-контролер.
// Get, Post, Put, Delete: декоратори для обробки відповідних HTTP-методів.
// Param, Body: декоратори для отримання даних з URL та тіла запиту.
// NotFoundException: стандартний виняток для помилки 404.
// HttpException: базовий клас для всіх HTTP-винятків, дозволяє вказати код помилки.
import { Controller, Get, Param, Post, Body, NotFoundException, Put, Delete, HttpCode, HttpException } from '@nestjs/common';
// Імпортуємо наш сервіс та інтерфейс Booking.
import { BookingsService, Booking } from './bookings.service.js';
// Використовуємо 'import type' для імпорту інтерфейсу, щоб уникнути помилок TypeScript.
import type { Booking as BookingType } from './bookings.service.js';
// НОВЕ: Імпортуємо наш новий DTO, який містить правила валідації.
import { CreateBookingDto } from './dto/create-booking.dto.js';

// Декоратор @Controller('bookings') визначає базовий маршрут для цього контролера.
// Усі методи в цьому класі будуть доступні за префіксом /bookings.
@Controller('bookings')
export class BookingsController {
  // Впроваджуємо залежність BookingsService через конструктор.
  // NestJS автоматично надасть екземпляр сервісу (Dependency Injection).
  constructor(private readonly bookingsService: BookingsService) {}

  /**
   * Обробляє GET-запити на маршрут /bookings.
   * @returns Масив усіх бронювань.
   */
  @Get()
  findAll(): BookingType[] {
    return this.bookingsService.findAll();
  }

  /**
   * Обробляє GET-запити на маршрут /bookings/:id.
   * @param id - Ідентифікатор бронювання з URL.
   * @returns Об'єкт бронювання.
   * @throws NotFoundException, якщо бронювання не знайдено.
   */
  @Get(':id')
  findOne(@Param('id') id: string): BookingType {
    // Знак '+' перед 'id' конвертує рядок у число.
    const booking = this.bookingsService.findOne(+id);
    if (!booking) {
      // Якщо сервіс повернув undefined, викидаємо HTTP-виняток 404.
      throw new NotFoundException(`Booking with ID ${id} not found.`);
    }
    return booking;
  }

  /**
   * Обробляє POST-запити на маршрут /bookings.
   * @param booking - Дані для створення бронювання з тіла запиту.
   * @returns Створене бронювання.
   *
   * НОВЕ: Цей метод було оновлено для використання DTO з валідацією.
   * @Body() booking: CreateBookingDto - тепер ми очікуємо, що тіло запиту
   * відповідатиме структурі та правилам нашого DTO.
   */
  @Post()
  create(@Body() booking: CreateBookingDto): BookingType {
    // Тут NestJS гарантує, що дані вже валідні.
    return this.bookingsService.create(booking);
  }

  /**
   * Обробляє PUT-запити на маршрут /bookings/:id.
   * @param id - Ідентифікатор бронювання з URL.
   * @param booking - Оновлені дані з тіла запиту.
   * @returns Оновлене бронювання.
   * @throws NotFoundException, якщо бронювання не знайдено.
   */
  @Put(':id')
  update(@Param('id') id: string, @Body() booking: CreateBookingDto): BookingType {
    try {
      return this.bookingsService.update(+id, booking);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      // Якщо виникає інша помилка, повертаємо HTTP 500.
      throw new HttpException('Internal Server Error', 500);
    }
  }

  /**
   * Обробляє DELETE-запити на маршрут /bookings/:id.
   * @param id - Ідентифікатор бронювання з URL.
   * @throws NotFoundException, якщо бронювання не знайдено.
   */
  @Delete(':id')
  // Декоратор @HttpCode(204) змінює стандартний код відповіді на '204 No Content'.
  // Це є кращою практикою для успішних DELETE-запитів.
  @HttpCode(204) // No Content
  delete(@Param('id') id: string): void {
    this.bookingsService.delete(+id);
  }
}
