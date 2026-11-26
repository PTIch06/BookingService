// Імпортуємо необхідні класи з NestJS.
// Injectable: позначає, що цей клас може бути впроваджено як залежність (Dependency Injection).
// NotFoundException: стандартний виняток для випадків, коли ресурс не знайдено.
import { Injectable, NotFoundException } from '@nestjs/common';

// Оголошуємо інтерфейс Booking, який визначає структуру об'єкта бронювання.
// Це забезпечує статичну типізацію, що допомагає уникнути помилок.
export interface Booking {
  id: number; // Унікальний ідентифікатор бронювання
  roomId: string; // Номер кімнати
  guestName: string; // Ім'я гостя
  startDate: string; // Дата початку бронювання
  endDate: string; // Дата закінчення бронювання
}

// Декоратор @Injectable() позначає цей клас як сервіс, який NestJS може
// автоматично керувати та впроваджувати в інші компоненти (наприклад, у контролер).
@Injectable()
export class BookingsService {
  // Приватний масив, який імітує сховище даних.
  // На цьому етапі дані зберігаються в пам'яті (in-memory) і не є постійними.
  private bookings: Booking[] = [];
  // Приватний лічильник для генерації унікальних ID для нових бронювань.
  private nextId = 1;

  /**
   * Метод для отримання всіх бронювань.
   * @returns Масив усіх існуючих бронювань.
   */
  findAll(): Booking[] {
    return this.bookings;
  }

  /**
   * Метод для пошуку бронювання за ID.
   * Використовує метод find() для перебору масиву.
   * @param id - Ідентифікатор бронювання.
   * @returns Об'єкт бронювання або undefined, якщо його не знайдено.
   */
  findOne(id: number): Booking | undefined {
    return this.bookings.find(booking => booking.id === id);
  }

  /**
   * Метод для створення нового бронювання.
   * Приймає об'єкт без ID, генерує його та додає до масиву.
   * @param booking - Об'єкт бронювання (без ID).
   * @returns Створене бронювання з ID.
   */
  create(booking: Omit<Booking, 'id'>): Booking {
    const newBooking = { id: this.nextId++, ...booking };
    this.bookings.push(newBooking);
    return newBooking;
  }

  /**
   * Метод для оновлення існуючого бронювання.
   * @param id - Ідентифікатор бронювання, яке потрібно оновити.
   * @param updatedBooking - Нові дані для бронювання.
   * @returns Оновлене бронювання.
   * @throws NotFoundException, якщо бронювання не знайдено.
   */
  update(id: number, updatedBooking: Omit<Booking, 'id'>): Booking {
    // Шукаємо індекс елемента в масиві.
    const index = this.bookings.findIndex(booking => booking.id === id);
    // Якщо індекс -1, це означає, що елемент не знайдено.
    if (index === -1) {
      // Викидаємо виняток, який буде оброблений NestJS як HTTP 404.
      throw new NotFoundException(`Booking with ID ${id} not found.`);
    }
    const bookingToUpdate = this.bookings[index];
    // Оновлюємо об'єкт, використовуючи оператор spread.
    this.bookings[index] = { ...bookingToUpdate, ...updatedBooking, id };
    return this.bookings[index];
  }

  /**
   * Метод для видалення бронювання.
   * @param id - Ідентифікатор бронювання, яке потрібно видалити.
   * @returns true, якщо видалення успішне.
   * @throws NotFoundException, якщо бронювання не знайдено.
   */
  delete(id: number): boolean {
    // Шукаємо індекс елемента в масиві.
    const index = this.bookings.findIndex(booking => booking.id === id);
    // Якщо елемент не знайдено, викидаємо виняток.
    if (index === -1) {
      throw new NotFoundException(`Booking with ID ${id} not found.`);
    }
    // Видаляємо елемент з масиву, починаючи з індексу 'index' і один елемент.
    this.bookings.splice(index, 1);
    return true;
  }
}
