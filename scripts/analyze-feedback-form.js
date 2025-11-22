const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  try {
    console.log('Загружаю страницу /feedback...');
    await page.goto('https://www.rgs.ru/feedback', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(3000);
    
    // Анализируем структуру формы email
    const emailInputs = await page.locator('input[type="email"], input[placeholder*="mail" i], input[name*="mail" i], .input-field input').all();
    console.log(`\n📧 Найдено полей ввода email: ${emailInputs.length}`);
    
    for (let i = 0; i < emailInputs.length; i++) {
      const input = emailInputs[i];
      const isVisible = await input.isVisible();
      const placeholder = await input.getAttribute('placeholder').catch(() => 'нет');
      const name = await input.getAttribute('name').catch(() => 'нет');
      const classList = await input.getAttribute('class').catch(() => 'нет');
      
      console.log(`\nПоле ${i + 1}:`);
      console.log(`  Видимо: ${isVisible}`);
      console.log(`  Placeholder: ${placeholder}`);
      console.log(`  Name: ${name}`);
      console.log(`  Class: ${classList}`);
    }
    
    // Ищем кнопку "Получить код"
    console.log('\n🔘 Поиск кнопки "Получить код"...');
    const buttons = await page.locator('button, div[class*="button"], div[class*="confirmation"]').all();
    console.log(`Найдено кнопок/элементов: ${buttons.length}`);
    
    for (let i = 0; i < buttons.length; i++) {
      const btn = buttons[i];
      const text = await btn.textContent().catch(() => '');
      const classList = await btn.getAttribute('class').catch(() => 'нет');
      const isVisible = await btn.isVisible();
      
      if (text.toLowerCase().includes('код') || text.toLowerCase().includes('получить')) {
        console.log(`\nКнопка ${i + 1}:`);
        console.log(`  Текст: "${text.trim()}"`);
        console.log(`  Class: ${classList}`);
        console.log(`  Видимо: ${isVisible}`);
      }
    }
    
    // Проверяем наличие секции "Контакты"
    console.log('\n📋 Поиск секции "Контакты"...');
    const allText = await page.locator('h1, h2, h3, h4, h5, h6, span, div[class*="heading"], div[class*="title"]').all();
    for (let i = 0; i < Math.min(allText.length, 50); i++) {
      const el = allText[i];
      const text = await el.textContent().catch(() => '');
      if (text.toLowerCase().includes('контакт')) {
        const isVisible = await el.isVisible();
        console.log(`Элемент: "${text.trim()}" (видимо: ${isVisible})`);
      }
    }
    
    console.log('\n✅ Анализ завершен. Проверьте браузер.');
    await page.waitForTimeout(10000);
    
  } catch (error) {
    console.error('❌ Ошибка:', error.message);
  } finally {
    await browser.close();
  }
})();

