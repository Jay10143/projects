# 🚀 Инструкция по настройке GitLab репозитория

## Шаги для публикации проекта на GitLab

### 1. Репозиторий уже создан ✅

Репозиторий: https://webpractik.gitlab.yandexcloud.net/webpractik/qa-department/projects/rgs-site

Удаленный репозиторий уже настроен в локальном проекте.

### 2. Создание токена доступа (Personal Access Token)

Для аутентификации в GitLab на Yandex Cloud нужен токен доступа:

1. Войдите в GitLab: https://webpractik.gitlab.yandexcloud.net
2. Перейдите в **User Settings > Access Tokens** (или **Preferences > Access Tokens**)
3. Создайте новый токен:
   - **Token name**: `rgs-smoke-tests-push`
   - **Expiration date**: установите срок действия (например, через 1 год)
   - **Select scopes**: отметьте `write_repository` и `read_repository`
4. Нажмите **Create personal access token**
5. **Важно!** Скопируйте токен сразу - он больше не будет показан

### 3. Добавление удаленного репозитория

Удаленный репозиторий уже настроен:
```bash
git remote -v
```

Если нужно настроить заново:
```bash
git remote add origin https://webpractik.gitlab.yandexcloud.net/webpractik/qa-department/projects/rgs-site.git
```

### 4. Отправка кода на GitLab

```bash
# Отправляем код на GitLab
# При запросе Username: введите ваш GitLab username
# При запросе Password: введите токен доступа (НЕ пароль!)

git push -u origin main
```

**Альтернатива**: Можно использовать токен в URL (менее безопасно):
```bash
git push https://oauth2:ВАШ_ТОКЕН@webpractik.gitlab.yandexcloud.net/webpractik/qa-department/projects/rgs-site.git main
```

### 5. Настройка CI/CD в GitLab

Проект уже содержит файл `.gitlab-ci.yml` с настройками CI/CD.

#### Требования:
- GitLab Runner с поддержкой Docker
- Docker образ `mcr.microsoft.com/playwright:v1.40.0-focal` будет загружен автоматически

#### Что делает CI/CD:
- ✅ Запускает smoke-тесты в Chromium
- ✅ Запускает smoke-тесты в WebKit (Safari)
- ✅ Генерирует Allure отчеты
- ✅ Сохраняет артефакты тестов на 30 дней

### 6. Просмотр результатов

После запуска pipeline:
- Перейдите в **CI/CD > Pipelines** для просмотра статуса
- Перейдите в **CI/CD > Jobs** для просмотра логов
- Загрузите артефакты для просмотра Allure отчетов

### 7. Настройка расписания (опционально)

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

