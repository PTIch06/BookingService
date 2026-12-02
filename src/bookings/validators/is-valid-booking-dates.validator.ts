import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';
import type { CreateBookingDto } from '../dto/create-booking.dto.js';

// Декоратор @ValidatorConstraint() позначає клас як кастомний валідатор.
// options.async = false означає, що валідація буде синхронною.
@ValidatorConstraint({ name: 'isValidBookingDates', async: false })
export class IsValidBookingDates implements ValidatorConstraintInterface {
  // Метод validate() містить нашу кастомну логіку перевірки.
  validate(value: any, args: ValidationArguments) {
    const booking = args.object as CreateBookingDto;
    const startDate = new Date(booking.startDate);
    const endDate = new Date(booking.endDate);

    // Перевірка 1: Дата закінчення не може бути раніше або такою ж, як дата початку.
    if (endDate.getTime() <= startDate.getTime()) {
      return false;
    }

    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    // Перевірка 2: Тривалість бронювання має бути від 1 до 30 днів.
    if (diffDays < 1 || diffDays > 30) {
      return false;
    }

    return true;
  }

  // Метод defaultMessage() повертає повідомлення про помилку, якщо валідація не пройшла.
  defaultMessage(args: ValidationArguments) {
    const booking = args.object as CreateBookingDto;
    const startDate = new Date(booking.startDate);
    const endDate = new Date(booking.endDate);

    if (endDate.getTime() <= startDate.getTime()) {
      return 'Дата закінчення має бути пізнішою за дату початку.';
    }

    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 1 || diffDays > 30) {
      return 'Тривалість бронювання має бути від 1 до 30 днів.';
    }

    return 'Некоректна тривалість бронювання.';
  }
}
