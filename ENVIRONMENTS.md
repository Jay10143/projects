# 🌐 Запуск тестов на разных окружениях

Проект поддерживает запуск тестов на двух окружениях:
- **PROD** (Production): `https://www.rgs.ru`
- **TEST** (Test Stand): `https://rgsru-test.rgs.ru`

---

## 📋 Команды для запуска

### 🟢 PRODUCTION окружение

#### Основные команды
```bash
# Запуск всех тестов на PROD (по умолчанию)
npm test

# ИЛИ явно указать PROD окружение
npm run test:prod

# С полной очисткой отчетов
npm run test:prod:clean
```

#### Запуск в определенном браузере
```bash
# Только Chrome на PROD
npm run test:prod:chrome

# Только Safari на PROD
npm run test:prod:safari
```

---

### 🔵 TEST окружение (тестовый стенд)

#### Основные команды
```bash
# Запуск всех тестов на TEST стенде
npm run test:test

# С полной очисткой отчетов
npm run test:test:clean

# С визуальным отображением браузера (headed mode)
npm run test:test:headed
```

#### Запуск в определенном браузере
```bash
# Только Chrome на TEST
npm run test:test:chrome

# Только Safari на TEST
npm run test:test:safari
```

---

## 🎯 Универсальные команды (работают на всех окружениях)

```bash
# Запуск с UI режимом (интерактивный просмотр)
npm run test:ui

# Запуск с видимым браузером
npm run test:headed

# Запуск только в Chrome
npm run test:chrome

# Запуск только в Safari
npm run test:safari
```

---

## 📊 Просмотр отчетов

```bash
# Открыть HTML отчет Playwright
npm run report:show

# Сгенерировать Allure отчет
npm run allure:generate

# Открыть Allure отчет
npm run allure:open

# Сгенерировать и открыть Allure отчет одной командой
npm run allure:serve
```

---

## 🧹 Очистка результатов

```bash
# Очистить Allure результаты
npm run clean:allure

# Очистить результаты тестов
npm run clean:test-results

# Очистить Playwright отчет
npm run clean:playwright-report

# Очистить всё
npm run clean:all
```

---

## 🔧 Кастомные команды

Вы можете установить окружение через переменную `BASE_URL`:

```bash
# Для macOS/Linux
BASE_URL=https://custom-url.com npx playwright test

# Для Windows (PowerShell)
$env:BASE_URL="https://custom-url.com"; npx playwright test

# Для Windows (CMD)
set BASE_URL=https://custom-url.com && npx playwright test
```

---

## 📝 Примеры использования

### Сценарий 1: Быстрая проверка на PROD
```bash
npm run test:prod:chrome
```

### Сценарий 2: Полное тестирование TEST стенда
```bash
npm run test:test:clean
npm run allure:serve
```

### Сценарий 3: Отладка конкретного теста на TEST
```bash
npm run test:test:headed -- tests/email-verification.spec.ts
```

### Сценарий 4: Запуск email-verification тестов на PROD и TEST
```bash
# На PROD
npm run test:prod -- tests/email-verification.spec.ts

# На TEST
npm run test:test -- tests/email-verification.spec.ts
```

---

## ⚙️ Как это работает

1. **playwright.config.ts** считывает переменную окружения `BASE_URL`
2. Если `BASE_URL` не установлена, используется `https://www.rgs.ru` по умолчанию
3. Все тесты используют относительные пути (например, `/feedback`)
4. Playwright автоматически добавляет `baseURL` к относительным путям

---

## 🚀 Быстрая справка

| Команда | Описание |
|---------|----------|
| `npm test` | Запуск на PROD (по умолчанию) |
| `npm run test:prod` | Явный запуск на PROD |
| `npm run test:test` | Запуск на TEST стенде |
| `npm run test:test:chrome` | Запуск в Chrome на TEST |
| `npm run test:test:headed` | Запуск с видимым браузером на TEST |
| `npm run allure:serve` | Просмотр отчета Allure |

---

## 📞 Поддержка

При возникновении проблем проверьте:
1. Доступность окружения (PROD или TEST)
2. Правильность URL в команде
3. Наличие VPN/прокси если требуется доступ к TEST стенду
