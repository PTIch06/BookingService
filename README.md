# BookingService: впровадження CI/CD

![CI/CD](https://github.com/PTIch06/BookingService/actions/workflows/main.yml/badge.svg)

Самостійна робота 1, варіант 7: «Впровадження CI/CD та автоматизація розгортання».

BookingService — REST-сервіс бронювання кімнат на NestJS. Він має валідацію через DTO, метрики Prometheus, кластерний режим, Docker-образ і реєстрацію в Consul. У цьому репозиторії додано CI/CD-пайплайн на GitHub Actions. Пайплайн автоматично перевіряє, збирає та публікує сервіс при кожній зміні коду.

## Пайплайн

Конфігурація: [`.github/workflows/main.yml`](.github/workflows/main.yml)

```mermaid
flowchart LR
    A[push / pull request<br/>у main] --> B[test<br/>lint · unit · e2e · build]
    B --> C[docker<br/>збірка образу · smoke-тест<br/>Compose + Consul]
    C --> D{push у main?}
    D -- так --> E[deploy<br/>публікація в GHCR]
    D -- ні, PR --> F[кінець]
```

### Тригери

| Подія | Що запускається |
|---|---|
| `push` у `main` | усі три етапи: test → docker → deploy |
| `pull_request` у `main` | test → docker (перевірка до злиття, без публікації) |
| `workflow_dispatch` | ручний запуск з вкладки **Actions** |

### Етапи

**1. `test`: безперервна інтеграція**

| Крок | Команда | Що перевіряє |
|---|---|---|
| Встановлення залежностей | `npm ci` | точне відтворення версій з `package-lock.json` |
| Статичний аналіз | `npm run lint` | помилки в коді (oxlint з type-aware правилами) |
| Unit-тести | `npm run test:cov` | логіку `BookingsService` і `BookingsController` (CRUD, 404) та покриття коду |
| E2E-тести | `npm run test:e2e` | HTTP API разом з `ValidationPipe`: `/health`, створення бронювання, 400 на невалідні дані, 404 |
| Компіляція | `npm run build` | що TypeScript збирається без помилок |

Звіт покриття зберігається як артефакт `coverage-report`.

**2. `docker`: збірка образу та інтеграційна перевірка**

Етап запускається лише тоді, коли `test` пройшов успішно (`needs: test`).

1. Образ збирається з `Dockerfile` через Docker Buildx.
2. `docker compose` піднімає Consul і BookingService так само, як локально.
3. Пайплайн чекає, поки `/health` почне відповідати.
4. Smoke-тест надсилає валідний `POST /bookings` і очікує `201`, потім невалідний і очікує `400`.
5. Пайплайн перевіряє, що сервіс зареєструвався в Consul (`/v1/catalog/service/booking-service`).
6. Якщо щось впало, у лог виводяться логи контейнерів. Наприкінці контейнери завжди зупиняються.

**3. `deploy`: безперервна доставка**

Цей етап виконується тільки для `push` у `main`. Він публікує образ у GitHub Container Registry з тегами `latest` і `sha-<коміт>`. Тег за SHA дає змогу точно знати, який коміт розгорнуто, і відкотитися до попередньої версії. Для авторизації використовується вбудований `GITHUB_TOKEN`, окремі секрети не потрібні.

Завантажити опублікований образ:

```bash
docker pull ghcr.io/ptich06/bookingservice:latest
```

### Оптимізації

- **Кеш npm** (`actions/setup-node` з `cache: npm`): залежності не завантажуються заново, поки не змінився `package-lock.json`.
- **Кеш шарів Docker** (`cache-from/cache-to: type=gha`): незмінні шари, зокрема `npm ci`, беруться з кешу.
- **`concurrency` з `cancel-in-progress`**: якщо в гілку прийшов новий коміт, застарілий запуск скасовується.
- **Порядок етапів**: швидкі тести йдуть першими, тож дорога Docker-збірка не запускається для коду, який і так не пройшов би перевірку.

## Локальний запуск

```bash
npm ci
npm run lint
npm test
npm run test:e2e
docker compose up --build   # сервіс на :3000, Consul UI на :8500
```

## Перевірка роботи (етап 4)

<!-- Скріншоти покладіть у docs/screenshots/ -->

**Успішний запуск пайплайну: усі три етапи зелені**

![Pipeline](docs/screenshots/pipeline-success.png)

**Лог етапу `test`: лінтер і тести пройшли**

![Test job](docs/screenshots/test-job.png)

**Лог етапу `docker`: smoke-тест і реєстрація в Consul**

![Docker job](docs/screenshots/docker-job.png)

**Опублікований образ у GHCR (Packages)**

![GHCR](docs/screenshots/ghcr-package.png)

**Автоматичний запуск після невеликої зміни коду**

![Change run](docs/screenshots/change-run.png)

## Висновок

Пайплайн автоматизує весь шлях коду від коміту до готового образу. Кожна зміна проходить статичний аналіз, unit- і e2e-тести, збирається в Docker і перевіряється в оточенні з Consul. Лише після цього образ публікується в реєстр. Це знижує ризик потрапляння помилок у робоче середовище і прибирає ручні кроки, які раніше виконувались на кожній практичній. Pull request перевіряється до злиття, тому зламаний код не потрапить у `main`.
