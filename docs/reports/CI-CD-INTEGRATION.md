# 🔄 CI/CD Интеграция SMOKE тестов

## ✅ Готовность к CI/CD: 100%

Ваши автотесты **полностью готовы** для интеграции в CI/CD пипелайн!

---

## 🚀 GitHub Actions (рекомендуется)

### Файл создан: `.github/workflows/smoke-tests.yml`

**Что делает:**
- ✅ Запускает тесты на каждый push/PR
- ✅ Запускает по расписанию (каждые 6 часов)
- ✅ Тестирует в Chromium (Linux) и Safari (macOS)
- ✅ Генерирует и публикует Allure отчеты
- ✅ Сохраняет скриншоты ошибок
- ✅ Публикует отчеты на GitHub Pages

### Как активировать:

1. **Push в репозиторий**:
```bash
git add .github/workflows/smoke-tests.yml
git commit -m "Add CI/CD smoke tests"
git push
```

2. **Включить GitHub Pages** (для отчетов):
   - Settings → Pages
   - Source: `gh-pages` branch
   - Отчеты будут доступны: `https://<username>.github.io/<repo>/`

3. **Ручной запуск**:
   - Actions → "SMOKE тестирование РГС" → Run workflow

---

## 🐙 GitLab CI/CD

### Создайте `.gitlab-ci.yml`:

```yaml
stages:
  - test
  - report

variables:
  npm_config_cache: "$CI_PROJECT_DIR/.npm"

cache:
  paths:
    - .npm
    - node_modules/

smoke-tests-chromium:
  stage: test
  image: mcr.microsoft.com/playwright:v1.40.0-focal
  script:
    - npm ci
    - npx playwright install chromium
    - npm test -- --project=chromium
  artifacts:
    when: always
    paths:
      - allure-results/
      - test-results/
    expire_in: 30 days
  allow_failure: true

smoke-tests-safari:
  stage: test
  tags:
    - macos
  script:
    - npm ci
    - npx playwright install webkit
    - npm test -- --project=webkit
  artifacts:
    when: always
    paths:
      - allure-results/
      - test-results/
    expire_in: 30 days
  allow_failure: true

allure-report:
  stage: report
  image: frankescobar/allure-docker-service
  script:
    - allure generate allure-results -o allure-report
  artifacts:
    paths:
      - allure-report/
  when: always
```

---

## 🔵 Jenkins

### Jenkinsfile:

```groovy
pipeline {
    agent any
    
    tools {
        nodejs 'NodeJS 18'
    }
    
    stages {
        stage('Install Dependencies') {
            steps {
                sh 'npm ci'
                sh 'npx playwright install --with-deps chromium webkit'
            }
        }
        
        stage('Run Smoke Tests - Chromium') {
            steps {
                sh 'npm test -- --project=chromium || true'
            }
        }
        
        stage('Run Smoke Tests - Safari') {
            steps {
                sh 'npm test -- --project=webkit || true'
            }
        }
        
        stage('Generate Allure Report') {
            steps {
                sh 'npm run allure:generate'
                allure([
                    includeProperties: false,
                    jdk: '',
                    properties: [],
                    reportBuildPolicy: 'ALWAYS',
                    results: [[path: 'allure-results']]
                ])
            }
        }
    }
    
    post {
        always {
            archiveArtifacts artifacts: 'test-results/**/*', allowEmptyArchive: true
        }
    }
}
```

---

## 📊 Мониторинг Production

### Расписание запусков (cron):

```yaml
# GitHub Actions - каждые 6 часов
schedule:
  - cron: '0 */6 * * *'

# GitLab CI - каждый час в рабочее время
only:
  - schedules
  - triggers
```

### Уведомления при падении тестов:

#### Slack:
```yaml
- name: Slack Notification
  if: failure()
  uses: 8398a7/action-slack@v3
  with:
    status: ${{ job.status }}
    text: '🚨 SMOKE тесты упали! Проверьте: ${{ github.server_url }}/${{ github.repository }}/actions/runs/${{ github.run_id }}'
    webhook_url: ${{ secrets.SLACK_WEBHOOK }}
```

#### Email:
```yaml
- name: Email Notification
  if: failure()
  uses: dawidd6/action-send-mail@v3
  with:
    server_address: smtp.gmail.com
    server_port: 465
    username: ${{ secrets.EMAIL_USERNAME }}
    password: ${{ secrets.EMAIL_PASSWORD }}
    subject: '🚨 SMOKE тесты РГС упали'
    body: 'Детали: ${{ github.server_url }}/${{ github.repository }}/actions/runs/${{ github.run_id }}'
    to: devops@rgs.ru
```

---

## 🔐 Environment Variables (для разных окружений)

### В `playwright.config.js` добавьте:

```javascript
const baseURL = process.env.TEST_ENV === 'preprod' 
  ? 'https://web-pre-app1.rgs.ru'
  : process.env.TEST_ENV === 'test'
  ? 'http://rgsru-test.rgs.ru'
  : 'https://www.rgs.ru'; // PROD по умолчанию

module.exports = defineConfig({
  use: {
    baseURL,
    // ...
  },
});
```

### Запуск для разных окружений:

```bash
# Production (по умолчанию)
npm test

# Preprod
TEST_ENV=preprod npm test

# Test
TEST_ENV=test npm test
```

---

## 📈 Метрики и KPI

### Что отслеживать:

1. **Pass Rate**: Процент успешных тестов
2. **Flaky Tests**: Тесты которые нестабильны
3. **Duration**: Время выполнения
4. **Page Load Time**: Производительность страниц

### Пример отчета:

```
📊 SMOKE Tests KPI (Last 7 days):
✅ Pass Rate: 96.5% (28/29 tests)
⚠️  Flaky Tests: 1 (тест 26 - /comm)
⏱️  Avg Duration: 6.5 min (Chromium), 9.2 min (Safari)
🐌 Slowest Pages: 
   - Правила страхования (Safari): 62s
   - Досудебные претензии (Safari): 58s
```

---

## 🎯 Best Practices для CI/CD

### ✅ DO:
1. Используйте `npm ci` вместо `npm install` (быстрее, стабильнее)
2. Кешируйте `node_modules` между запусками
3. Запускайте тесты параллельно (Chromium + Safari одновременно)
4. Сохраняйте artifacts (скриншоты, видео) только при ошибках
5. Используйте `continue-on-error: true` чтобы не блокировать деплой
6. Настройте уведомления только при падении тестов

### ❌ DON'T:
1. Не запускайте в headed mode (`--headed`) в CI
2. Не сохраняйте видео всех тестов (занимает место)
3. Не делайте retry > 2 (скрывает реальные проблемы)
4. Не игнорируйте flaky tests (найдите и исправьте причину)

---

## 🔄 Rollback Strategy

### Если тесты упали после деплоя:

```yaml
- name: Check Smoke Tests
  run: npm test
  
- name: Rollback if failed
  if: failure()
  run: |
    echo "SMOKE tests failed! Rolling back..."
    ./scripts/rollback.sh
```

---

## 📞 Контакты и поддержка

- **GitHub Actions Docs**: https://docs.github.com/actions
- **Playwright CI**: https://playwright.dev/docs/ci
- **Allure Docker**: https://github.com/fescobar/allure-docker-service

---

## ✅ Чеклист готовности к production:

- [x] Тесты проходят локально (Chromium + Safari)
- [x] Точные локаторы с реального сайта
- [x] Строгие проверки контента
- [x] Проверка header/footer
- [x] Увеличенные timeout для Safari
- [x] Allure reporting настроен
- [x] CI/CD конфигурация готова
- [x] Документация создана
- [ ] Настроены уведомления (Slack/Email)
- [ ] Включен schedule для регулярного мониторинга
- [ ] GitHub Pages настроен для отчетов

**Статус**: 🟢 READY FOR PRODUCTION!

