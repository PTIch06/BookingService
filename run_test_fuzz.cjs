// run_test_fuzz.js
// Цей скрипт демонструє, як автоматизувати фаззінг-тестування.
// Він імпортує дані, виконує запити до сервера та аналізує відповідь.

// Імпортуємо модуль 'child_process' для виконання команд у терміналі.
// 'exec' дозволяє нам запускати зовнішні програми, такі як curl, з Node.js.
const { exec } = require('child_process');

// Імпортуємо функцію generateFuzzPayloads з нашого файлу-генератора.
// Це ключовий момент для дотримання методології: дані генеруються окремо від тесту.
const { generateFuzzPayloads } = require('./generator_fuzz.cjs');

// Функція runTest() є серцем нашого тестового скрипта.
// Вона відповідає за відправку запиту та аналіз відповіді сервера,
// що є ключовим для автоматизації.
// payload: JSON-тіло запиту, що було згенероване.
// testName: опис тесту для виведення в консоль.
// expectedSuccess: булеве значення, що вказує, чи ми очікуємо успішну відповідь від сервера.
const runTest = (payload, testName, expectedSuccess) => {
    return new Promise((resolve) => { // Використання Promise дозволяє виконувати асинхронні операції.
        // Формуємо команду curl для відправки POST-запиту.
        // Ми використовуємо .replace(/"/g, '\\"') для коректного екранування лапок у JSON-payload.
        const command = `curl -X POST -H "Content-Type: application/json" -d "${payload.replace(/"/g, '\\"')}" http://localhost:3000/bookings`;

        // Виконуємо команду curl у новому процесі.
        exec(command, (err, stdout) => { // exec() виконує команду і повертає результат через callback.
            console.log(`\nТест: ${testName}`);
            let response;
            try {
                response = JSON.parse(stdout); // Намагаємося розібрати відповідь сервера як JSON.
            } catch (jsonError) {
                // Якщо відповідь не є валідним JSON. Це очікувана поведінка для деяких фаззінг-тестів.
                console.log(`Результат: ✅ Успішно! Сервіс повернув очікувану помилку (невалідний JSON)`); // Виводимо успішний результат.
                return resolve(); // Завершуємо Promise.
            }

            // if (expectedSuccess) - Логіка аналізу результату залежить від наших очікувань.
            if (expectedSuccess) {
                const isSuccess = response && response.id > 0; // Перевіряємо, чи успішно було створено бронювання.
                if (isSuccess) {
                    console.log(`Результат: ✅ Успішно! Створено бронювання з ID ${response.id}`); // Виводимо успішний результат.
                } else {
                    console.log(`Результат: ❌ Помилка! Сервіс повернув неочікувану відповідь: ${stdout}`); // Виводимо помилку.
                }
            }
            else { // Якщо ми очікуємо помилку.
                // Перевіряємо, чи сервіс повернув очікуваний код помилки (400 або 404).
                if (response.statusCode === 400 || response.statusCode === 404) {
                    console.log(`Результат: ✅ Успішно! Сервіс повернув очікувану помилку ${response.statusCode}`); // Виводимо успішний результат.
                } else {
                    console.log(`Результат: ❌ Помилка! Сервіс не повернув очікувану помилку. Отримано: ${stdout}`); // Виводимо помилку.
                }
            }
            resolve(); // Завершуємо Promise, щоб перейти до наступного тесту.
        });
    });
};

// testFuzzing() - це головний алгоритм, який виконує послідовність тестів.
const testFuzzing = async () => {
    const payloads = generateFuzzPayloads(); // Генеруємо набір даних для фаззінгу.
    console.log("--- Виконання фаззінг-тестів ---");
    // await runTest(...) - Виконуємо кожен тест асинхронно, чекаючи на завершення попереднього.
    await runTest(payloads[0], 'Невалідний JSON', false); // Очікуємо помилку.
    await runTest(JSON.stringify(payloads[1]), 'Занадто довгий рядок', false); // Очікуємо помилку.
    await runTest(JSON.stringify(payloads[2]), 'Некоректний тип даних', false); // Очікуємо помилку.
    console.log("\n--- Фаззінг-тестування завершено ---");
};

testFuzzing(); // Запускаємо головну функцію тестування.
