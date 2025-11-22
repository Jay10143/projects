#!/bin/bash
# Скрипт для запуска тестов и генерации Allure отчета

cd "/Users/alekseikovalev/new project"

echo "🚀 Запуск тестов в браузере (headed режим)..."
npm test -- --headed --workers=1

echo ""
echo "📊 Генерация Allure отчета..."
npm run allure:generate

echo ""
echo "✅ Отчет готов! Откройте его командой: npm run allure:open"
echo "   Или просмотрите в браузере: allure-report/index.html"

