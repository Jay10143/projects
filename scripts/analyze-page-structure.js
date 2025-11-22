const { chromium } = require('@playwright/test');

/**
 * Скрипт для анализа структуры страниц и получения точных локаторов
 */

async function analyzePage(url, pageName) {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  console.log(`\n📊 Анализ страницы: ${pageName}`);
  console.log(`🔗 URL: ${url}\n`);
  
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(2000);
    
    const structure = {};
    
    // Анализируем заголовки
    const h1Elements = await page.locator('h1').all();
    structure.h1 = [];
    for (let i = 0; i < Math.min(h1Elements.length, 5); i++) {
      const h1 = h1Elements[i];
      const text = await h1.textContent().catch(() => '');
      const classes = await h1.getAttribute('class').catch(() => '');
      const id = await h1.getAttribute('id').catch(() => '');
      structure.h1.push({ text: text?.trim(), class: classes, id });
    }
    
    // Анализируем формы
    const forms = await page.locator('form').all();
    structure.forms = [];
    for (let i = 0; i < Math.min(forms.length, 3); i++) {
      const form = forms[i];
      const classes = await form.getAttribute('class').catch(() => '');
      const id = await form.getAttribute('id').catch(() => '');
      const inputs = await form.locator('input:not([type="hidden"])').count();
      structure.forms.push({ class: classes, id, inputsCount: inputs });
    }
    
    // Анализируем кнопки
    const buttons = await page.locator('button, a[role="button"]').all();
    structure.buttons = [];
    for (let i = 0; i < Math.min(buttons.length, 5); i++) {
      const btn = buttons[i];
      const text = await btn.textContent().catch(() => '');
      const classes = await btn.getAttribute('class').catch(() => '');
      const type = await btn.getAttribute('type').catch(() => '');
      structure.buttons.push({ text: text?.trim(), class: classes, type });
    }
    
    // Анализируем ссылки
    const links = await page.locator('a[href]').all();
    structure.linksCount = links.length;
    structure.topLinks = [];
    for (let i = 0; i < Math.min(links.length, 5); i++) {
      const link = links[i];
      const text = await link.textContent().catch(() => '');
      const href = await link.getAttribute('href').catch(() => '');
      const classes = await link.getAttribute('class').catch(() => '');
      structure.topLinks.push({ text: text?.trim(), href, class: classes });
    }
    
    // Анализируем карточки/продукты
    const cards = await page.locator('[class*="card"], [class*="product"], [class*="item"]').all();
    structure.cardsCount = cards.length;
    if (cards.length > 0) {
      const firstCard = cards[0];
      const classes = await firstCard.getAttribute('class').catch(() => '');
      structure.cardClass = classes;
    }
    
    // Анализируем баннеры
    const banners = await page.locator('[class*="banner"], [class*="slider"], [class*="carousel"]').all();
    structure.bannersCount = banners.length;
    if (banners.length > 0) {
      const firstBanner = banners[0];
      const classes = await firstBanner.getAttribute('class').catch(() => '');
      structure.bannerClass = classes;
    }
    
    // Выводим результат
    console.log('✅ Структура страницы:');
    console.log(JSON.stringify(structure, null, 2));
    console.log('\n' + '='.repeat(80) + '\n');
    
    return structure;
    
  } catch (error) {
    console.error(`❌ Ошибка анализа ${pageName}:`, error.message);
    return null;
  } finally {
    await browser.close();
  }
}

async function main() {
  console.log('🚀 Начинаем анализ структуры сайта РГС...\n');
  
  const pages = [
    { url: 'https://www.rgs.ru/', name: 'Главная страница' },
    { url: 'https://www.rgs.ru/about/kontakty', name: 'Контакты' },
    { url: 'https://www.rgs.ru/auto/osago', name: 'ОСАГО' },
    { url: 'https://www.rgs.ru/about/dokumenty/pravila-strakhovaniya-i-strakhovye-tarify', name: 'Правила страхования' },
  ];
  
  const results = {};
  
  for (const pageInfo of pages) {
    const structure = await analyzePage(pageInfo.url, pageInfo.name);
    if (structure) {
      results[pageInfo.name] = structure;
    }
  }
  
  // Сохраняем результаты
  const fs = require('fs');
  fs.writeFileSync(
    './scripts/page-structures.json',
    JSON.stringify(results, null, 2)
  );
  
  console.log('✅ Анализ завершен! Результаты сохранены в scripts/page-structures.json');
}

main().catch(console.error);

