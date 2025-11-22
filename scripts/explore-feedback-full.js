const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  try {
    console.log('Загружаю страницу /feedback...');
    await page.goto('https://www.rgs.ru/feedback', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(5000); // Даем больше времени
    
    console.log('\n📄 Прокручиваю страницу вниз...');
    // Медленная прокрутка вниз для загрузки всего контента
    await page.evaluate(async () => {
      await new Promise((resolve) => {
        let totalHeight = 0;
        const distance = 100;
        const timer = setInterval(() => {
          const scrollHeight = document.body.scrollHeight;
          window.scrollBy(0, distance);
          totalHeight += distance;

          if (totalHeight >= scrollHeight) {
            clearInterval(timer);
            resolve();
          }
        }, 100);
      });
    });
    
    await page.waitForTimeout(3000);
    
    console.log('\n📝 Ищу ВСЕ текстовые поля на странице...');
    const allInputs = await page.locator('input, textarea').all();
    console.log(`Найдено всего полей ввода: ${allInputs.length}`);
    
    for (let i = 0; i < allInputs.length; i++) {
      const input = allInputs[i];
      const tagName = await input.evaluate(el => el.tagName);
      const type = await input.getAttribute('type').catch(() => 'нет');
      const placeholder = await input.getAttribute('placeholder').catch(() => 'нет');
      const name = await input.getAttribute('name').catch(() => 'нет');
      const id = await input.getAttribute('id').catch(() => 'нет');
      const classList = await input.getAttribute('class').catch(() => 'нет');
      const isVisible = await input.isVisible();
      
      console.log(`\n[${i + 1}] ${tagName}:`);
      console.log(`  Type: ${type}`);
      console.log(`  Placeholder: ${placeholder}`);
      console.log(`  Name: ${name}`);
      console.log(`  ID: ${id}`);
      console.log(`  Class: ${classList}`);
      console.log(`  Видимо: ${isVisible}`);
    }
    
    console.log('\n\n🔘 Ищу ВСЕ кнопки на странице...');
    const allButtons = await page.locator('button, [role="button"], .button, [class*="btn"]').all();
    console.log(`Найдено кнопок: ${allButtons.length}`);
    
    for (let i = 0; i < Math.min(allButtons.length, 30); i++) {
      const btn = allButtons[i];
      const text = await btn.textContent().catch(() => '');
      const classList = await btn.getAttribute('class').catch(() => 'нет');
      const isVisible = await btn.isVisible();
      
      if (text.trim()) {
        console.log(`\n[${i + 1}] "${text.trim().substring(0, 50)}"`);
        console.log(`  Class: ${classList}`);
        console.log(`  Видимо: ${isVisible}`);
      }
    }
    
    console.log('\n\n📋 Ищу все заголовки на странице...');
    const allHeadings = await page.locator('h1, h2, h3, h4, h5').all();
    console.log(`Найдено заголовков: ${allHeadings.length}`);
    
    for (let i = 0; i < Math.min(allHeadings.length, 20); i++) {
      const heading = allHeadings[i];
      const tagName = await heading.evaluate(el => el.tagName);
      const text = await heading.textContent().catch(() => '');
      const isVisible = await heading.isVisible();
      
      if (text.trim()) {
        console.log(`[${i + 1}] ${tagName}: "${text.trim()}" (видимо: ${isVisible})`);
      }
    }
    
    console.log('\n✅ Анализ завершен. Оставляю браузер открытым на 30 секунд для проверки...');
    await page.waitForTimeout(30000);
    
  } catch (error) {
    console.error('❌ Ошибка:', error.message);
  } finally {
    await browser.close();
  }
})();

