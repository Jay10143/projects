# 🚀 Быстрая инструкция по push на GitLab

## ✅ Репозиторий настроен

URL репозитория: `https://webpractik.gitlab.yandexcloud.net/webpractik/qa-department/projects/rgs-site`

## 📋 Что нужно сделать

### Шаг 1: Создать Personal Access Token

1. Откройте GitLab: https://webpractik.gitlab.yandexcloud.net
2. Войдите в свой аккаунт
3. Перейдите в **User Settings** → **Access Tokens** 
   (или **Preferences** → **Access Tokens**)
4. Заполните форму:
   - **Token name**: `rgs-smoke-tests-push`
   - **Expiration date**: выберите срок (например, через 1 год)
   - **Select scopes**: отметьте **ОБЯЗАТЕЛЬНО**:
     - ✅ `write_repository` (это критически важно для push!)
     - ✅ `read_repository`
5. Нажмите **Create personal access token**
6. **⚠️ ВАЖНО**: Скопируйте токен сразу - он больше не будет показан!

**⚠️ Если получаете ошибку 403 "You are not allowed to upload code":**
- Убедитесь, что токен создан с правом `write_repository`
- Проверьте права доступа к репозиторию в GitLab (Settings → Members)
- Возможно, нужно создать новый токен с правильными правами

### Шаг 2: Выполнить push

Выполните команду (Git запросит имя пользователя и пароль):

```bash
cd "/Users/alekseikovalev/Desktop/SMOKE.RGS for GitLab"
git push -u origin main
```

**При запросе:**
- **Username**: введите ваш GitLab username
- **Password**: вставьте токен доступа (НЕ пароль!)

### Альтернатива: Использовать токен в URL

Если не хотите вводить credentials каждый раз:

```bash
git push https://oauth2:ВАШ_ТОКЕН@webpractik.gitlab.yandexcloud.net/webpractik/qa-department/projects/rgs-site.git main
```

(Замените `ВАШ_ТОКЕН` на реальный токен)

## ✅ После успешного push

1. Откройте репозиторий в браузере
2. Убедитесь, что все файлы загружены
3. Проверьте, что запустился CI/CD pipeline (в разделе CI/CD > Pipelines)

## 📚 Подробные инструкции

Смотрите файл `GITLAB-SETUP.md` для полной документации.

