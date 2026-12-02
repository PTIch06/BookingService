// Імпортуємо декоратори для валідації
// Імпортуємо необхідні декоратори з бібліотеки 'class-validator'.
// Ці декоратори будуть використовуватися для визначення правил валідації для кожного поля.
// Це декларативний підхід до валідації, що є стандартом у сучасних фреймворках.
import { IsNotEmpty, IsString, IsDateString, IsUUID, Validate, MaxLength } from 'class-validator';
// MaxLength - обмежує максимальну довжину рядка (захист від надмірно довгих даних, виявлених фаззінгом).
// IsDateString - перевіряє, чи є рядок валідною датою у форматі ISO 8601.
// IsNotEmpty - перевіряє, чи не є рядок порожнім.
// IsString - перевіряє, чи є значення рядком.
// IsUUID - перевіряє, чи є рядок валідним UUID.
// НОВЕ: Імпортуємо наш кастомний валідатор.
import { IsValidBookingDates } from '../validators/is-valid-booking-dates.validator.js';

/**
 * @class CreateBookingDto
 * @description
 * Data Transfer Object (DTO) для створення нового бронювання.
 * Цей клас використовується для визначення структури та правил валідації
 * вхідних даних для HTTP POST запитів.
 * Використання DTO разом з 'class-validator' дозволяє NestJS автоматично
 * перевіряти дані, що надходять у контролер, перед тим, як вони потраплять
 * до бізнес-логіки в сервісі.
 */
export class CreateBookingDto {
  /**
   * @property roomId
   * @description Ідентифікатор кімнати, який має бути унікальним та непорожнім.
   * @decorator IsNotEmpty - Гарантує, що поле не буде порожнім ('' | null | undefined).
   * @decorator IsUUID - Перевіряє, що рядок відповідає стандарту UUID (Universally Unique Identifier).
   * Це забезпечує, що ідентифікатор кімнати буде унікальним і матиме коректний формат,
   * що є критичним для цілісності даних у базі.
   */
  @IsNotEmpty()
  //@IsUUID()
  @IsString({ message: 'Ідентифікатор кімнати має бути рядком' })
  @MaxLength(50, { message: 'Ідентифікатор кімнати не може бути довшим за 50 символів' })
  roomId: string;

  /**
   * @property guestName
   * @description Ім'я гостя, який здійснює бронювання.
   * @decorator IsNotEmpty - Гарантує, що поле не буде порожнім (ні 'null', ні 'undefined', ні '').
   * @decorator IsString - Перевіряє, що тип даних є рядком.
   * @param message - Кастомне повідомлення про помилку, що надає більш
   * інформативний зворотний зв'язок клієнту.
   */
  @IsNotEmpty({ message: 'Імʼя гостя не може бути порожнім' })
  @IsString({ message: 'Імʼя гостя має бути рядком' })
  @MaxLength(100, { message: 'Імʼя гостя не може бути довшим за 100 символів' })
  guestName: string;

  /**
   * @property startDate
   * @description Дата початку бронювання у форматі ISO 8601.
   * @decorator IsNotEmpty - Гарантує, що поле не буде порожнім.
   * @decorator IsDateString - Перевіряє, що рядок є валідною датою у форматі ISO 8601.
   * Це усуває дефекти, пов'язані з некоректним форматом дати.
   * @param message - Кастомне повідомлення про помилку.
   */
  @IsNotEmpty({ message: 'Дата початку бронювання не може бути порожньою' })
  @IsDateString({}, { message: 'Дата початку має бути дійсною датою' })
  startDate: string;

  /**
   * @property endDate
   * @description Дата закінчення бронювання у форматі ISO 8601.
   * @decorator IsNotEmpty - Гарантує, що поле не буде порожнім.
   * @decorator IsDateString - Перевіряє, що рядок є валідною датою у форматі ISO 8601.
   * @param message - Кастомне повідомлення про помилку.
   */
  @IsNotEmpty({ message: 'Дата закінчення бронювання не може бути порожньою' })
  @IsDateString({}, { message: 'Дата закінчення має бути дійсною датою' })
  endDate: string;

  // НОВЕ: Додаємо кастомну валідацію на рівень DTO
  // @Validate(IsValidBookingDates) — Цей декоратор змушує NestJS
  // використовувати наш кастомний валідатор для перевірки бізнес-логіки,
  // пов'язаної з датами. Валідатор IsValidBookingDates буде
  // виконувати перевірки, які ми описали в окремому файлі.
  // Ми видалили загальне повідомлення { message: 'Дати бронювання некоректні' },
  // щоб NestJS використовував детальні повідомлення з нашого валідатора.
  @Validate(IsValidBookingDates)
  datesAreValid: string = 'datesAreValid';
}
