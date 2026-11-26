// Імпортуємо модуль 'faker' для генерації випадкових даних.
// Конструкція '{ faker } = require(...)' дозволяє нам отримати доступ до об'єкта faker.
const { faker } = require('@faker-js/faker');

// Функція createRandomBooking() є нашим базовим алгоритмом для створення одного об'єкта.
// Вона імітує логіку, яку ми б використовували для створення даних вручну.
function createRandomBooking() {
    // faker.date.future() генерує випадкову дату в майбутньому.
    const startDate = faker.date.future();
    // faker.date.future({ ... }) генерує дату в майбутньому,
    // відносно вже згенерованої дати startDate, що забезпечує логічність даних.
    const endDate = faker.date.future({ years: 1, refDate: startDate });

    // Повертаємо об'єкт, який відповідає структурі нашого інтерфейсу Booking.
    return {
        // faker.string.uuid() генерує унікальний ідентифікатор у форматі UUID.
        // Це ідеально підходить для імітації унікальних ID кімнат.
        roomId: faker.string.uuid(),
        // faker.person.fullName() генерує випадкове повне ім'я.
        guestName: faker.person.fullName(),
        // toISOString() перетворює дату на рядок у форматі ISO 8601.
        // split('T')[0] бере лише першу частину рядка (дату),
        // ігноруючи час, що відповідає нашому формату.
        startDate: startDate.toISOString().split('T')[0],
        endDate: endDate.toISOString().split('T')[0],
    };
}

// Функція generateBookings(count) є основним алгоритмом генерації.
// Вона відповідає за повторення створення об'єктів для отримання масиву.
function generateBookings(count) {
    const bookings = []; // Створюємо порожній масив для зберігання бронювань.
    // Використовуємо простий цикл 'for', щоб повторити процес генерації 'count' разів.
    for (let i = 0; i < count; i++) {
        // Викликаємо наш алгоритм createRandomBooking() і додаємо результат у масив.
        bookings.push(createRandomBooking());
    }
    return bookings; // Повертаємо готовий масив.
}

// Викликаємо функцію для генерації 5 об'єктів для тестування.
const testData = generateBookings(3); // Змінено з 5 на 3 об'єкти
// Виводимо масив у консоль.
// JSON.stringify(..., null, 2) форматує вивід для зручного читання.
//console.log(JSON.stringify(testData, null, 2));
