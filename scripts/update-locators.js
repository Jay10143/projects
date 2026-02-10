#!/usr/bin/env node

/**
 * 🔄 Система автоматической актуализации локаторов
 * 
 * Запускайте этот скрипт периодически для проверки актуальности локаторов
 * Он проверит все Page Objects и предупредит если локаторы устарели
 */

const { chromium } = require('@playwright/test');
const fs = require('fs');

async function checkLocators() {
  
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  const results = {
    updated: new Date().toISOString(),
    pages: {}
  };
  
  // Проверяем основные страницы
  const pagesToCheck = [
    { url: 'https://www.rgs.ru/', name: 'MainPage', locators: {
      'slider': '.slider-navigation, .slider',
      'menuButton': 'button.action-item:has-text("Меню")',
      'loginButton': 'button.action-item:has-text("Войти")',
    }},
    { url: 'https://www.rgs.ru/auto/osago', name: 'ProductPage (ОСАГО)', locators: {
      'mainTitle': 'h1.osago-hero__title, h1.title--h1',
      'sectionTitles': '.section-basic__title',
      'slider': '.slider',
    }},
    { url: 'https://www.rgs.ru/about/kontakty', name: 'Контакты', locators: {
      'h1': 'h1.title--h1',
      'links': 'a.action-item',
    }}
  ];
  
  for (const pageInfo of pagesToCheck) {
    
    try {
      await page.goto(pageInfo.url, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await page.waitForTimeout(2000);
      
      const pageResults = {};
      
      for (const [name, locator] of Object.entries(pageInfo.locators)) {
        try {
          const elements = await page.locator(locator).all();
          const found = elements.length > 0;
          pageResults[name] = {
            locator,
            found,
            count: elements.length,
            status: found ? '✅' : '❌'
          };
          
        } catch (e) {
          pageResults[name] = {
            locator,
            found: false,
            error: e.message,
            status: '❌'
          };
        }
      }
      
      results.pages[pageInfo.name] = pageResults;
      
    } catch (error) {
      console.error(`   ❌ Ошибка загрузки страницы: ${error.message}\n`);
      results.pages[pageInfo.name] = { error: error.message };
    }
  }
  
  await browser.close();
  
  // Сохраняем результаты
  fs.writeFileSync(
    './scripts/locators-health.json',
    JSON.stringify(results, null, 2)
  );
  
  
  // Подводим итоги
  let totalChecks = 0;
  let failedChecks = 0;
  
  for (const [pageName, pageResults] of Object.entries(results.pages)) {
    if (pageResults.error) continue;
    
    for (const [locatorName, locatorResult] of Object.entries(pageResults)) {
      totalChecks++;
      if (!locatorResult.found) {
        failedChecks++;
      }
    }
  }
  
  
  if (failedChecks > 0) {
    process.exit(1);
  } else {
  }
}

checkLocators().catch(console.error);

