// Імпортуємо модуль 'child_process' для виконання команд у терміналі.
// 'exec' дозволяє нам запускати зовнішні програми, такі як curl, з Node.js.
const { exec } = require('child_process');

// !!! ВАЖЛИВО !!! Експортуємо функцію генерації з іншого файлу.
// Це є коректним підходом, оскільки дозволяє розділяти код.
const { generateEpBookings } = require('./generator_ep.cjs');

// Функція runTest() є серцем нашого тестового скрипта.
// Вона відповідає за відправку запиту та аналіз відповіді сервера, що є ключовим для автоматизації.
// payload: JSON-тіло запиту.
// testName: опис тесту для виведення в консоль.
// expectedSuccess: булеве значення, що вказує, чи ми очікуємо успішну відповідь від сервера.
const runTest = (payload, testName, expectedSuccess) => {
    return new Promise((resolve) => {
        // Формуємо команду curl для відправки POST-запиту.
        // Ми використовуємо .replace(/"/g, '\\"') для коректного екранування лапок у JSON-payload.
        const command = `curl -X POST -H "Content-Type: application/json" -d "${payload.replace(/"/g, '\\"')}" http://localhost:3000/bookings`;

        // Виконуємо команду curl у новому процесі.
        exec(command, (err, stdout) => {
            console.log(`\nТест: ${testName}`);
            let response;
            try {
                // Намагаємося розібрати відповідь сервера як JSON.
                response = JSON.parse(stdout);
            } catch (jsonError) {
                // Якщо відповідь не є валідним JSON.
                console.log(`Результат: ❓ Помилка парсингу JSON: ${jsonError.message}`);
                console.log(`Відповідь сервера: ${stdout}`);
                return resolve();
            }

            // Якщо ми очікуємо успішну відповідь.
            if (expectedSuccess) { // Перевіряємо, чи очікується успіх.
                // Перевіряємо, чи успішно було створено бронювання.
                const isSuccess = response && response.id > 0; // Перевіряємо наявність id.
                if (isSuccess) {
                    console.log(`Результат: ✅ Успішно! Створено бронювання з ID ${response.id}`); // Виводимо успішний результат.
                } else {
                    // Помилка: Сервіс мав відпрацювати успішно, але повернув помилку.
                    console.log(`Результат: ❌ Помилка! Сервіс повернув неочікувану відповідь: ${stdout}`); // Виводимо помилку.
                }
            }
            // Якщо ми очікуємо помилку.
            else {
                // Перевіряємо, чи сервіс повернув очікуваний код помилки (400 або 404).
                if (response.statusCode === 400 || response.statusCode === 404) { // Перевіряємо код відповіді.
                    console.log(`Результат: ✅ Успішно! Сервіс повернув очікувану помилку ${response.statusCode}`); // Виводимо успішний результат.
                } else {
                    // Помилка: Сервіс мав повернути помилку, але відповів інакше.
                    console.log(`Результат: ❌ Помилка! Сервіс не повернув очікувану помилку. Отримано: ${stdout}`); // Виводимо помилку.
                }
            }
            // Завершуємо Promise, щоб перейти до наступного тесту.
            resolve();
        });
    });
};

const testEp = async () => {
    const testData = generateEpBookings();
    console.log("--- Виконання EP-тестів ---");
    // Ми очікуємо, що тільки перший тест буде успішним, а інші два - ні.
    await runTest(JSON.stringify(testData[0]), 'Дійсні дані', true); // Тест з коректними даними.
    await runTest(JSON.stringify(testData[1]), 'Недійсні дати', false); // Тест з датами в минулому.
    await runTest(JSON.stringify(testData[2]), 'Пусте ім\'я', false); // Тест з пустим ім'ям.
    console.log("\n--- EP-тестування завершено ---");
};

testEp();
