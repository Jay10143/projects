# 🔧 Решение проблем при push на GitLab

## ❌ Ошибка 403: "You are not allowed to upload code"

Эта ошибка означает, что ваш токен не имеет прав на запись в репозиторий.

### Решение 1: Проверьте права токена

1. Убедитесь, что токен создан с правом `write_repository`
2. Создайте новый токен, если текущий не имеет нужных прав:
   - **User Settings** → **Access Tokens**
   - Создайте новый токен с правами:
     - ✅ `write_repository` (обязательно!)
     - ✅ `read_repository`

### Решение 2: Проверьте права доступа к репозиторию

1. Откройте репозиторий: https://webpractik.gitlab.yandexcloud.net/webpractik/qa-department/projects/rgs-site
2. Перейдите в **Settings** → **Members**
3. Убедитесь, что у вас есть роль с правами на запись (Developer, Maintainer, или Owner)
4. Если у вас роль Guest или Reporter - обратитесь к администратору проекта

### Решение 3: Используйте SSH (если настроен)

Если у вас настроен SSH ключ в GitLab:

```bash
# Проверьте SSH ключи
cat ~/.ssh/id_rsa.pub

# Если ключ есть, используйте SSH URL:
git remote set-url origin git@webpractik.gitlab.yandexcloud.net:webpractik/qa-department/projects/rgs-site.git
git push -u origin main
```

### Решение 4: Проверьте формат URL

Убедитесь, что URL репозитория правильный. Иногда путь может отличаться:

```bash
# Проверьте текущий remote
git remote -v

# Если нужно, обновите URL
git remote set-url origin https://webpractik.gitlab.yandexcloud.net/webpractik/qa-department/projects/rgs-site.git
```

## ❌ Ошибка: "remote: You are not allowed to push code to this project"

Эта ошибка означает, что у вас нет прав на push в этот проект.

**Решение:**
- Обратитесь к владельцу проекта (Maintainer или Owner)
- Попросите повысить вашу роль в проекте до Developer или выше
- Перейдите в **Settings** → **Members** и проверьте вашу текущую роль

## ❌ Ошибка: "fatal: unable to access"

Проверьте:
1. Правильность URL репозитория
2. Доступность GitLab сервера
3. Правильность токена (возможно, токен истек или был отозван)

## ✅ Проверка текущего статуса

```bash
# Проверьте настройки remote
git remote -v

# Проверьте доступ к репозиторию (чтение)
git ls-remote origin

# Проверьте локальные коммиты
git log --oneline

# Проверьте ветки
git branch -a
```

## 📞 Если ничего не помогает

1. Проверьте настройки токена в GitLab
2. Создайте новый токен с полными правами
3. Обратитесь к администратору GitLab проекта

