# 🚀 Инструкция по настройке GitLab репозитория

## Шаги для публикации проекта на GitLab

### 1. Создание репозитория на GitLab

1. Войдите в ваш GitLab аккаунт
2. Создайте новый проект:
   - Нажмите "New project" или "Создать проект"
   - Выберите "Create blank project" или "Создать пустой проект"
   - Укажите название проекта (например: `rgs-smoke-tests`)
   - Выберите видимость (Private/Internal/Public)
   - Нажмите "Create project"

### 2. Добавление удаленного репозитория

После создания репозитория на GitLab, скопируйте URL вашего репозитория (HTTPS или SSH).

#### Для HTTPS:
```bash
git remote add origin https://gitlab.com/ваш-username/rgs-smoke-tests.git
```

#### Для SSH (если настроен):
```bash
git remote add origin git@gitlab.com:ваш-username/rgs-smoke-tests.git
```

### 3. Отправка кода на GitLab

```bash
# Переименуем ветку в main (если нужно)
git branch -M main

# Отправляем код на GitLab
git push -u origin main
```

### 4. Настройка CI/CD в GitLab

Проект уже содержит файл `.gitlab-ci.yml` с настройками CI/CD.

#### Требования:
- GitLab Runner с поддержкой Docker
- Docker образ `mcr.microsoft.com/playwright:v1.40.0-focal` будет загружен автоматически

#### Что делает CI/CD:
- ✅ Запускает smoke-тесты в Chromium
- ✅ Запускает smoke-тесты в WebKit (Safari)
- ✅ Генерирует Allure отчеты
- ✅ Сохраняет артефакты тестов на 30 дней

### 5. Просмотр результатов

После запуска pipeline:
- Перейдите в **CI/CD > Pipelines** для просмотра статуса
- Перейдите в **CI/CD > Jobs** для просмотра логов
- Загрузите артефакты для просмотра Allure отчетов

### 6. Настройка расписания (опционально)

Для автоматического запуска тестов по расписанию:
1. Перейдите в **CI/CD > Schedules**
2. Нажмите "New schedule"
3. Настройте расписание (например: каждые 6 часов)
4. Выберите ветку `main`
5. Сохраните расписание

## 🔧 Дополнительные настройки

### Переменные окружения (если нужны)

Если потребуется настроить переменные окружения:
1. Перейдите в **Settings > CI/CD > Variables**
2. Добавьте необходимые переменные:
   - `BASE_URL` (если отличается от дефолтного)
   - `TEST_TIMEOUT` (если нужен другой timeout)

### Настройка уведомлений

1. Перейдите в **Settings > Integrations**
2. Настройте уведомления о результатах тестов (email, Slack, и т.д.)

## 📝 Полезные команды

```bash
# Проверка удаленного репозитория
git remote -v

# Просмотр веток
git branch -a

# Обновление кода с GitLab
git pull origin main

# Создание новой ветки для разработки
git checkout -b feature/new-tests

# Отправка новой ветки
git push -u origin feature/new-tests
```

## 🐛 Troubleshooting

### Ошибка при push
```bash
# Проверьте подключение к GitLab
git remote -v

# Обновите URL если нужно
git remote set-url origin https://gitlab.com/ваш-username/rgs-smoke-tests.git
```

### CI/CD не запускается
- Убедитесь, что файл `.gitlab-ci.yml` находится в корне проекта
- Проверьте наличие активного GitLab Runner
- Проверьте права доступа к репозиторию

### Проблемы с Docker образом
- Runner должен поддерживать Docker
- Убедитесь, что используется правильный тег (например: `docker`)

## ✅ Готово!

После выполнения этих шагов ваш проект будет доступен на GitLab и автоматически запускать тесты при каждом push в main ветку.

