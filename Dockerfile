# СТАДІЯ 1: BUILD - Збираємо додаток
# Використовуємо офіційний образ Node.js (версія 24)
FROM node:24-alpine AS build
# Встановлюємо робочу директорію всередині контейнера
WORKDIR /usr/src/app
# Копіюємо файли конфігурації та встановлюємо залежності
COPY package*.json ./
RUN npm ci
# Встановлюємо утиліту curl
# Це критично важливо для нашого сценарію запуску
RUN apk add --no-cache curl
# Копіюємо вихідний код
COPY . .
# Збираємо (компілюємо) проєкт NestJS
RUN npm run build

# СТАДІЯ 2: RUN - Запускаємо додаток
# Використовуємо легкий образ Node.js лише для запуску
FROM node:24-alpine AS run
# Встановлюємо робочу директорію
WORKDIR /usr/src/app
# Встановлюємо утиліту curl у фінальному образі
# Це необхідно, тому що він не копіюється з першої стадії автоматично
RUN apk add --no-cache curl
# Копіюємо скомпільований код та файли конфігурації
COPY --from=build /usr/src/app/dist ./dist
COPY --from=build /usr/src/app/node_modules ./node_modules
COPY --from=build /usr/src/app/package*.json ./
COPY --from=build /usr/src/app/startup.sh .
# Визначаємо змінну оточення
ENV NODE_ENV=production
# Відкриваємо порт
EXPOSE 3000
# Визначаємо команду для запуску додатка
CMD [ "./startup.sh" ]
