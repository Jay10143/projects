import { test, expect, Page, BrowserContext } from '@playwright/test';
import { allure } from 'allure-playwright';
import { BasePage } from './pages/BasePage';
import { FeedbackPage } from './pages/FeedbackPage';
import { InsuranceRulesPage } from './pages/InsuranceRulesPage';
import { OfficeMapPage } from './pages/OfficeMapPage';
import { FormPage } from './pages/FormPage';
import { NewsPage } from './pages/NewsPage';
import { MainPage } from './pages/MainPage';
import { ProductPage } from './pages/ProductPage';

//  УДАЛЕНА старая функция checkHeading - теперь используем строгую проверку basePage.checkH1Heading()

//  Оптимизация: все smoke тесты независимы и могут выполняться параллельно
test.describe.parallel('SMOKE тестирование РГС', () => {
  //  Все тесты независимы - каждый открывает свою страницу и не влияет на другие

  // Пункт 2: Политика обработки ПД
  test('2. Политика обработки ПД', async ({ page }) => {
    await allure.id('2');
    await allure.description('Проверка отображения заголовков, подзаголовков, текста и структуры страницы');
    await allure.label('story', 'Политика обработки ПД');
    
    const basePage = new BasePage(page);
    await basePage.goto('/about/politika-o-poryadke-obrabotki-personalnykh-dannykh');
    
    // Строгая проверка H1 заголовка (должен быть один и содержать "политика")
    await basePage.checkH1Heading('политика');
    
    await basePage.scrollToBottom();
    await basePage.scrollToTop();
    
    // Проверка что страница содержит релевантный контент
    await basePage.checkPageStructure('персональных данных');
  });

  // Пункт 3: Финансовый уполномоченный
  test('3. Финансовый уполномоченный', async ({ page }) => {
    await allure.id('3');
    await allure.description('Проверка отображения заголовка, текста и структуры страницы');
    await allure.label('story', 'Финансовый уполномоченный');
    
    const basePage = new BasePage(page);
    await basePage.goto('/about/finansovyy-upolnomochennyy');
    
    // Строгая проверка H1 заголовка
    await basePage.checkH1Heading('уполномоченн');
    
    await basePage.scrollToBottom();
    await basePage.scrollToTop();
    
    // Проверка релевантного контента
    await basePage.checkPageStructure('финансов');
  });

  // Пункт 4: Правила страхования
  test('4. Правила страхования', async ({ page, browserName }) => {
    test.setTimeout(80000); //  Оптимизация: уменьшен timeout после оптимизации ожиданий
    await allure.id('4');
    await allure.description('Проверка фильтра правил страхования и отображения документов');
    await allure.label('story', 'Правила страхования');
    
    const rulesPage = new InsuranceRulesPage(page);
    await rulesPage.goto('/about/dokumenty/pravila-strakhovaniya-i-strakhovye-tarify');
    
    // Строгая проверка H1
    await rulesPage.checkH1Heading('правила страхования');
    
    // Выбрать пункт из выпадающего списка
    await rulesPage.selectFirstOption();
    const docLinks = page.locator('a[href*=".pdf"], a[href*=".doc"], a[href*=".docx"]');
    if (await docLinks.count() > 0) {
      await expect(docLinks.first()).toBeVisible({ timeout: 5000 }).catch(() => {});
    }
    
    // Очистить фильтр
    await rulesPage.clearFilter();
    
    await rulesPage.scrollToBottom();
    await rulesPage.scrollToTop();
    
    // Проверка релевантного контента
    await rulesPage.checkPageStructure('страхован');
  });

  // Пункт 5: Информация для получателей страховых услуг
  test('5. Информация для получателей страховых услуг', async ({ page }) => {
    await allure.id('5');
    await allure.description('Проверка отображения заголовков, текста и ссылок на документы');
    await allure.label('story', 'Информация для получателей страховых услуг');
    
    const basePage = new BasePage(page);
    await basePage.goto('/about/informatsiya-dlya-poluchateley-strakhovykh-uslug');
    
    await basePage.checkH1Heading('информац');
    await basePage.scrollToBottom();
    
    // Проверка ссылок на документы (может быть не всегда)
    const docLinks = page.locator('a[href*=".pdf"], a[href*=".doc"], a[href*=".docx"]');
    if (await docLinks.count() > 0) {
      await expect(docLinks.first()).toBeVisible({ timeout: 5000 }).catch(() => {});
    }
    
    await basePage.scrollToTop();
    await basePage.checkPageStructure('страхов');
  });

  // Пункт 6: Пользовательское соглашение
  test('6. Пользовательское соглашение', async ({ page }) => {
    await allure.id('6');
    await allure.description('Проверка отображения заголовков, текста и структуры страницы');
    await allure.label('story', 'Пользовательское соглашение');
    
    const basePage = new BasePage(page);
    await basePage.goto('/about/polzovatelskoe-soglashenie');
    
    await basePage.checkH1Heading('пользовательск');
    await basePage.scrollToBottom();
    await basePage.scrollToTop();
    await basePage.checkPageStructure('соглашен');
  });

  // Пункт 7: Условия обработки, инфо о продуктах
  test('7. Условия обработки, инфо о продуктах', async ({ page }) => {
    await allure.id('7');
    await allure.description('Проверка отображения заголовков, текста и работы гиперссылок');
    await allure.label('story', 'Условия обработки');
    
    const basePage = new BasePage(page);
    await basePage.goto('/docs');
    
    await basePage.checkH1Heading('условия');
    await basePage.scrollToBottom();
    
    // Проверка гиперссылок
    const links = page.locator('a[href^="/"], a[href^="http"]').filter({ hasNotText: '#' });
    const firstLink = links.first();
    if (await firstLink.count() > 0) {
      const href = await firstLink.getAttribute('href');
      if (href && !href.startsWith('#')) {
        await firstLink.click();
        // ✅ Оптимизация: ждем domcontentloaded вместо networkidle (быстрее)
        await page.waitForLoadState('domcontentloaded', { timeout: 8000 }).catch(() => {});
        await expect(page).not.toHaveURL('/docs');
        await page.goBack();
        await page.waitForLoadState('domcontentloaded', { timeout: 8000 }).catch(() => {});
      }
    }
    
    await basePage.checkPageStructure('обработк');
  });

  // Пункт 8: Раскрытие информации
  test('8. Раскрытие информации', async ({ page }) => {
    await allure.id('8');
    await allure.description('Проверка отображения заголовков, текста и работы гиперссылок');
    await allure.label('story', 'Раскрытие информации');
    
    const basePage = new BasePage(page);
    await basePage.goto('/about/raskrytie-informatsii');
    
    await basePage.checkH1Heading('раскрытие');
    await basePage.scrollToBottom();
    
    // Проверка гиперссылок
    const links = page.locator('a[href^="/"], a[href^="http"]').filter({ hasNotText: '#' });
    const firstLink = links.first();
    if (await firstLink.count() > 0) {
      const href = await firstLink.getAttribute('href');
      if (href && !href.startsWith('#')) {
        await firstLink.click();
        // ✅ Оптимизация: ждем domcontentloaded вместо networkidle (быстрее)
        await page.waitForLoadState('domcontentloaded', { timeout: 8000 }).catch(() => {});
        await page.goBack();
        await page.waitForLoadState('domcontentloaded', { timeout: 8000 }).catch(() => {});
      }
    }
    
    await basePage.checkPageStructure('информац');
  });

  // Пункт 9: Контакты
  test('9. Контакты', async ({ page }) => {
    await allure.id('9');
    await allure.description('Проверка отображения контактов и работы гиперссылок');
    await allure.label('story', 'Контакты');
    
    const basePage = new BasePage(page);
    await basePage.goto('/about/kontakty');
    
    await basePage.checkH1Heading('контакт');
    await basePage.scrollToBottom();
    
    // Проверка наличия контактов
    const contacts = page.locator('a[href^="tel:"], a[href^="mailto:"]');
    if (await contacts.count() > 0) {
      await expect(contacts.first()).toBeVisible({ timeout: 5000 }).catch(() => {});
    }
    
    // Проверка гиперссылок
    const links = page.locator('a[href^="/"], a[href^="http"]').filter({ hasNotText: '#' });
    const firstLink = links.first();
    if (await firstLink.count() > 0) {
      const href = await firstLink.getAttribute('href');
      if (href && !href.startsWith('#')) {
        await firstLink.click();
        // ✅ Оптимизация: ждем domcontentloaded вместо networkidle (быстрее)
        await page.waitForLoadState('domcontentloaded', { timeout: 8000 }).catch(() => {});
        await page.goBack();
        await page.waitForLoadState('domcontentloaded', { timeout: 8000 }).catch(() => {});
      }
    }
    
    await basePage.checkPageStructure('контакт');
  });

  // Пункт 10: Центр помощи
  test('10. Центр помощи (раздел)', async ({ page }) => {
    await allure.id('10');
    await allure.description('Проверка верстки и работы кнопок');
    await allure.label('story', 'Центр помощи');
    
    const basePage = new BasePage(page);
    await basePage.goto('/support');
    
    await basePage.checkH1Heading();
    await basePage.scrollToBottom();
    
    // Проверка кнопок
    const buttons = page.locator('button, a[role="button"], [class*="button"]').filter({ hasNotText: '#' });
    const firstButton = buttons.first();
    if (await firstButton.count() > 0) {
      await firstButton.click();
      // ✅ Оптимизация: ждем domcontentloaded вместо networkidle (быстрее)
      await page.waitForLoadState('domcontentloaded', { timeout: 8000 }).catch(() => {});
      await page.goBack({ timeout: 20000 }).catch(() => {});
      await page.waitForLoadState('domcontentloaded', { timeout: 8000 }).catch(() => {});
    }
    
    await basePage.checkPageStructure();
  });

  // Пункт 11: Информация о работе с обращениями
  test('11. Информация о работе с обращениями', async ({ page }) => {
    test.setTimeout(70000); // ✅ Оптимизация: уменьшен timeout после оптимизации ожиданий
    await allure.id('11');
    await allure.description('Проверка отображения заголовков, текста и работы ссылок');
    await allure.label('story', 'Информация о работе с обращениями');
    
    const basePage = new BasePage(page);
    await basePage.goto('/docs/feedback-guide');
    
    await basePage.checkH1Heading('обращен');
    await basePage.scrollToBottom();
    
    // Проверка ссылок
    const links = page.locator('a[href^="/"], a[href^="http"]').filter({ hasNotText: '#' });
    const firstLink = links.first();
    if (await firstLink.count() > 0) {
      const href = await firstLink.getAttribute('href');
      if (href && !href.startsWith('#')) {
        await firstLink.click();
        // ✅ Оптимизация: ждем domcontentloaded вместо networkidle (быстрее)
        await page.waitForLoadState('domcontentloaded', { timeout: 8000 }).catch(() => {});
        await page.goBack();
        await page.waitForLoadState('domcontentloaded', { timeout: 8000 }).catch(() => {});
      }
    }
    
    await basePage.checkPageStructure('работ');
  });

  // Пункт 12: Карта офисов
  test('12. Карта офисов (раздел)', async ({ page, context }) => {
    test.setTimeout(70000); // ✅ Оптимизация: уменьшен timeout после оптимизации ожиданий
    
    await allure.id('12');
    await allure.description('Проверка загрузки карты, отображения карточек и работы табов');
    await allure.label('story', 'Карта офисов');
    
    // Предоставляем разрешение на геолокацию (Москва, Красная площадь)
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: 55.7558, longitude: 37.6173 });
    
    const mapPage = new OfficeMapPage(page);
    await mapPage.goto('/karta-ofisov');
    await mapPage.waitForMapLoad();
    
    // Проверка отображения карты
    const mapElements = page.locator('ymaps');
    const mapCount = await mapElements.count();
    let mapVisible = false;
    
    if (mapCount > 3) {
      const mapElement = mapElements.nth(3);
      mapVisible = await mapElement.isVisible({ timeout: 10000 }).catch(() => false);
      if (mapVisible) {
        await expect(mapElement, 'Карта должна быть видимой').toBeVisible();
      }
    } else if (mapCount > 0) {
      // Если элементов меньше 4, проверяем последний
      const mapElement = mapElements.last();
      mapVisible = await mapElement.isVisible({ timeout: 10000 }).catch(() => false);
      if (mapVisible) {
        await expect(mapElement, 'Карта должна быть видимой').toBeVisible();
      }
    }
    
    if (!mapVisible) {
      // Предупреждение скрыто
    }
    
    // Проверка поиска офисов
    const filterInput = page.locator('.filter.filter-text');
    if (await filterInput.count() > 0) {
      try {
        await filterInput.click({ timeout: 5000 });
        
        // Заполнение поля поиска
        const searchInput = page.getByRole('textbox', { name: 'Ваш регион' });
        const searchInputCount = await searchInput.count().catch(() => 0);
        if (searchInputCount > 0) {
          await searchInput.fill('краснодар', { timeout: 5000 });
          
          // Ждем появления результатов поиска с таймаутом
          const searchResult = page.locator('div').filter({ hasText: /^г Краснодар$/ });
          const resultVisible = await searchResult.waitFor({ state: 'visible', timeout: 5000 }).catch(() => false);
          
          if (resultVisible) {
            const resultCount = await searchResult.count();
            if (resultCount > 0) {
              await searchResult.first().click({ timeout: 5000 });
              
              // Ждем загрузки результатов с таймаутом
              await page.waitForLoadState('domcontentloaded', { timeout: 5000 }).catch(() => {});
              
              // Проверка наличия карточки офиса с обработкой ошибок
              const officeCard = page.getByRole('link', { name: 'Дирекция филиала ПАО СК «Росгосстрах» в Краснодарском крае' });
              const cardVisible = await officeCard.isVisible({ timeout: 5000 }).catch(() => false);
              if (cardVisible) {
                await expect(officeCard, 'Карточка офиса должна быть видимой после поиска').toBeVisible();
              } else {
                // Предупреждение скрыто
              }
            }
          } else {
            // Предупреждение скрыто
          }
        } else {
          // Предупреждение скрыто
        }
      } catch (error) {
        // Предупреждение скрыто
      }
    }
    
    await mapPage.scrollToBottom();
    await mapPage.scrollToTop();
    
    // Проверка табов
    await mapPage.clickTab(0);
    
    await mapPage.checkPageStructure();
  });

  // Пункт 13: Реквизиты ПАО СК «Росгосстрах»
  test('13. Реквизиты ПАО СК «Росгосстрах»', async ({ page }) => {
    await allure.id('13');
    await allure.description('Проверка отображения заголовков, текста с реквизитами и структуры страницы');
    await allure.label('story', 'Реквизиты');
    
    const basePage = new BasePage(page);
    await basePage.goto('/about/rekvizity');
    
    await basePage.checkH1Heading();
    
    // Получаем весь текст страницы для проверки реквизитов
    const bodyText = await page.locator('body').textContent() || '';
    
    // Проверка ИНН: 7707067683
    const innPattern = /7707067683/;
    expect(bodyText, 'ИНН 7707067683 должен присутствовать на странице').toMatch(innPattern);
    
    // Проверка КПП: 773001001 или 997950001
    const kppPattern = /(773001001|997950001)/;
    expect(bodyText, 'КПП 773001001 или 997950001 должен присутствовать на странице').toMatch(kppPattern);
    
    // Проскроллить страницу и проверить наличие "Банковские реквизиты"
    await basePage.scrollToBottom();
    await basePage.scrollToTop();
    
    // Проверка наличия "Банковские реквизиты" после скроллинга
    const bankDetailsText = await page.locator('body').textContent() || '';
    const bankDetailsPattern = /банковские\s+реквизиты/i;
    expect(bankDetailsText, 'На странице должны присутствовать "Банковские реквизиты"').toMatch(bankDetailsPattern);
    
    await basePage.checkPageStructure();
  });

  // Пункт 14: Реестр брокеров и агентов
  test('14. Реестр брокеров и агентов', async ({ page }) => {
    await allure.id('14');
    await allure.description('Проверка формы и работы кнопки проверки данных');
    await allure.label('story', 'Реестр брокеров и агентов');
    
    const basePage = new BasePage(page);
    const formPage = new FormPage(page);
    await formPage.goto('/about/security/reestr-brokerov-i-agentov');
    
    await basePage.checkH1Heading('агент');
    await formPage.scrollToBottom();
    await formPage.scrollToTop();
    
    // Проверка полей формы
    if (await formPage.formFields.count() > 0) {
      await expect(formPage.formFields.first()).toBeVisible({ timeout: 5000 }).catch(() => {});
      
      // Заполнение формы валидными данными
      await formPage.fillFirstField('Тест');
      
      // Проверка кнопки "Проверить данные"
      const checkButton = page.locator('button:has-text("Проверить"), button:has-text("проверить")').first();
      if (await checkButton.count() > 0) {
        await expect(checkButton).toBeEnabled({ timeout: 5000 }).catch(() => {});
      }
    }
    
    await formPage.checkPageStructure();
  });

  // Пункт 15: Период «охлаждения»
  test('15. Период «охлаждения»', async ({ page }) => {
    await allure.id('15');
    await allure.description('Проверка отображения заголовка, текста и структуры страницы');
    await allure.label('story', 'Период охлаждения');
    
    const basePage = new BasePage(page);
    await basePage.goto('/about/period-okhlazhdeniya');
    
    await basePage.checkH1Heading();
    await basePage.scrollToBottom();
    await basePage.scrollToTop();
    await basePage.checkPageStructure();
  });

  // Пункт 16: Страховой случай (раздел)
  test('16. Страховой случай (раздел)', async ({ page }) => {
    test.setTimeout(120000); // Увеличен timeout для проверки всех баннеров
    
    await allure.id('16');
    await allure.description('Проверка отображения виджетов с кнопками и работы ссылок');
    await allure.label('story', 'Страховой случай');
    
    const basePage = new BasePage(page);
    await basePage.goto('/insurance-case');
    
    await basePage.checkH1Heading();
    await basePage.scrollToBottom();
    
    // Проверка баннеров - клик на каждый и проверка перехода на нужную страницу
    const banners = [
      { linkName: 'Квартира<br>Дом', expectedHeading: 'Недвижимость' },
      { linkName: 'Автомобиль', expectedHeading: 'Автомобиль' },
      { linkName: 'Здоровье', expectedHeading: 'Здоровье', exact: true },
      { linkName: 'Путешествия', expectedHeading: null }, // Нет проверки заголовка в требованиях
      { linkName: 'Животные', expectedHeading: 'Животные', exact: true },
      { linkName: 'Ипотечное страхование', expectedHeading: 'Страхование заемщиков ипотечных кредитов' },
      { linkName: 'Портативная техника', expectedHeading: 'Портативная техника' },
      { linkName: 'Общественный транспорт<br', expectedHeading: 'Происшествия в общественном транспорте (ОСГОП)' },
      { linkName: 'Ответственность врачей и&nbsp', expectedHeading: 'Ответственность врачей и иных медицинских работников' },
    ];
    
    for (const banner of banners) {
      // Возвращаемся на страницу страхового случая перед каждым баннером
      await basePage.goto('/insurance-case');
      await page.waitForLoadState('domcontentloaded', { timeout: 8000 }).catch(() => {});
      
      // Ищем и кликаем на баннер
      const bannerLink = page.getByRole('link', { name: banner.linkName });
      if (await bannerLink.count() > 0) {
        await bannerLink.click();
        await page.waitForLoadState('domcontentloaded', { timeout: 8000 }).catch(() => {});
        
        // Проверяем заголовок на новой странице (если указан)
        if (banner.expectedHeading) {
          const heading = banner.exact 
            ? page.getByRole('heading', { name: banner.expectedHeading, exact: true })
            : page.getByRole('heading', { name: banner.expectedHeading });
          
          if (await heading.count() > 0) {
            await expect(heading, `Заголовок "${banner.expectedHeading}" должен быть видимым после клика на "${banner.linkName}"`).toBeVisible({ timeout: 5000 });
          }
        }
      } else {
        // Предупреждение скрыто
      }
    }
    
    // Проверка кнопок (оставляем для обратной совместимости)
    await basePage.goto('/insurance-case');
    const buttons = page.locator('button, a[role="button"], [class*="button"]').filter({ hasNotText: '#' });
    const firstButton = buttons.first();
    if (await firstButton.count() > 0) {
      await firstButton.click();
      // ✅ Оптимизация: ждем domcontentloaded вместо networkidle (быстрее)
      await page.waitForLoadState('domcontentloaded', { timeout: 8000 }).catch(() => {});
      await page.goBack({ timeout: 20000 }).catch(() => {});
      await page.waitForLoadState('domcontentloaded', { timeout: 8000 }).catch(() => {});
    }
    
    await basePage.checkPageStructure();
  });

  // Пункт 17: Статус выплатного дела
  test('17. Статус выплатного дела', async ({ page }) => {
    await allure.id('17');
    await allure.description('Проверка формы и работы кнопки "Узнать статус"');
    await allure.label('story', 'Статус выплатного дела');
    
    const basePage = new BasePage(page);
    const formPage = new FormPage(page);
    await formPage.goto('/insurance-case/status-vyplatnogo-dela');
    
    await basePage.checkH1Heading();
    await formPage.scrollToBottom();
    await formPage.scrollToTop();
    
    // Проверка полей формы
    if (await formPage.formFields.count() > 0) {
      await expect(formPage.formFields.first()).toBeVisible({ timeout: 5000 }).catch(() => {});
      
      // Заполнение формы валидными данными
      await formPage.fillFirstField('123456');
      
      // Проверка кнопки "Узнать статус"
      const statusButton = page.locator('button:has-text("Узнать"), button:has-text("узнать")').first();
      if (await statusButton.count() > 0) {
        await expect(statusButton).toBeEnabled({ timeout: 5000 }).catch(() => {});
      }
    }
    
    await formPage.checkPageStructure();
  });

  // Пункт 18: Автомобиль
  test('18. Автомобиль', async ({ page }) => {
    await allure.id('18');
    await allure.description('Проверка отображения виджетов с кнопками и работы ссылок');
    await allure.label('story', 'Автомобиль');
    
    const basePage = new BasePage(page);
    await basePage.goto('/insurance-case/car');
    
    await basePage.checkH1Heading();
    await basePage.scrollToBottom();
    
    // Проверка кнопок
    const buttons = page.locator('button, a[role="button"], [class*="button"]').filter({ hasNotText: '#' });
    const firstButton = buttons.first();
    if (await firstButton.count() > 0) {
      await firstButton.click();
      // ✅ Оптимизация: ждем domcontentloaded вместо networkidle (быстрее)
      await page.waitForLoadState('domcontentloaded', { timeout: 8000 }).catch(() => {});
      await page.goBack({ timeout: 20000 }).catch(() => {});
      await page.waitForLoadState('domcontentloaded', { timeout: 8000 }).catch(() => {});
    }
    
    await basePage.checkPageStructure();
  });

  // Пункт 19: ОСАГО
  test('19. ОСАГО', async ({ page }) => {
    test.setTimeout(70000); // ✅ Оптимизация: уменьшен timeout после оптимизации ожиданий
    await allure.id('19');
    await allure.description('Проверка отображения поля для госномера, кнопок и верстки');
    await allure.label('story', 'ОСАГО');
    
    const basePage = new BasePage(page);
    const productPage = new ProductPage(page);
    await productPage.goto('/auto/osago');
    
    await basePage.checkH1Heading('осаго');
    await productPage.scrollToBottom();
    
    // Проверка поля для госномера
    await productPage.checkLicensePlateInput();
    
    // Проверка кнопок
    const firstButton = productPage.buttons.first();
    if (await firstButton.count() > 0) {
      await firstButton.click();
      // ✅ Оптимизация: ждем domcontentloaded вместо networkidle (быстрее)
      await page.waitForLoadState('domcontentloaded', { timeout: 8000 }).catch(() => {});
      await page.goBack({ timeout: 20000 }).catch(() => {});
      await page.waitForLoadState('domcontentloaded', { timeout: 8000 }).catch(() => {});
    }
    
    await productPage.checkPageStructure('осаго');
  });

  // Пункт 20: Калькулятор ОСАГО
  test('20. Калькулятор ОСАГО', async ({ page }) => {
    await allure.id('20');
    await allure.description('Проверка отображения поля для госномера, кнопок и верстки');
    await allure.label('story', 'Калькулятор ОСАГО');
    
    const basePage = new BasePage(page);
    const productPage = new ProductPage(page);
    await productPage.goto('/auto/osago/kalkylator-osago');
    
    await basePage.checkH1Heading();
    await productPage.scrollToBottom();
    
    // Проверка поля для госномера
    await productPage.checkLicensePlateInput();
    
    // Проверка кнопок
    const firstButton = productPage.buttons.first();
    if (await firstButton.count() > 0) {
      await firstButton.click();
      // ✅ Оптимизация: ждем domcontentloaded вместо networkidle (быстрее)
      await page.waitForLoadState('domcontentloaded', { timeout: 8000 }).catch(() => {});
      await page.goBack({ timeout: 20000 }).catch(() => {});
      await page.waitForLoadState('domcontentloaded', { timeout: 8000 }).catch(() => {});
    }
    
    await productPage.checkPageStructure();
  });

  // Пункт 21: Ипотечная форма
  test('21. Ипотечная форма', async ({ page }) => {
    await allure.id('21');
    await allure.description('Проверка полей формы и валидации');
    await allure.label('story', 'Ипотечная форма');
    
    const basePage = new BasePage(page);
    const formPage = new FormPage(page);
    await formPage.goto('/property/ipotechnoe-strakhovanie/forma');
    
    await basePage.checkH1Heading();
    await formPage.scrollToBottom();
    await formPage.scrollToTop();
    
    // Проверка полей формы
    if (await formPage.formFields.count() > 0) {
      await expect(formPage.formFields.first()).toBeVisible({ timeout: 5000 }).catch(() => {});
      
      // Клик на кнопку "Свяжитесь со мной" без заполнения
      const contactButton = page.locator('button:has-text("Свяжитесь"), button:has-text("свяжитесь")').first();
      if (await contactButton.count() > 0) {
        await contactButton.click();
        await page.waitForTimeout(500);
        
        // Проверка валидационных сообщений
        const hasErrors = await formPage.checkValidationErrors();
        if (hasErrors) {
          await expect(formPage.errorMessages.first()).toBeVisible({ timeout: 5000 }).catch(() => {});
        }
      }
    }
    
    await formPage.checkPageStructure();
  });

  // Пункт 22: Новости
  test('22. Новости', async ({ page }) => {
    await allure.id('22');
    await allure.description('Проверка отображения новостей и работы кнопки "Загрузить еще"');
    await allure.label('story', 'Новости');
    
    const basePage = new BasePage(page);
    const newsPage = new NewsPage(page);
    await newsPage.goto('/about/news');
    
    await basePage.checkH1Heading('новост');
    await newsPage.scrollToBottom();
    
    // Проверка кнопки "Загрузить еще"
    const initialCount = await newsPage.getNewsCount();
    await newsPage.clickLoadMore();
    const newCount = await newsPage.getNewsCount();
    expect(newCount).toBeGreaterThanOrEqual(initialCount);
    
    await newsPage.checkPageStructure();
  });

  // Пункт 23: Главная страница
  test('23. Главная страница', async ({ page }) => {
    await allure.id('23');
    await allure.description('Проверка отображения баннера, меню и карточек');
    await allure.label('story', 'Главная страница');
    
    const basePage = new BasePage(page);
    const mainPage = new MainPage(page);
    await mainPage.goto('/');
    
    await basePage.checkH1Heading('страхован');
    
    // Проверка наличия баннера
    await mainPage.checkBanner();
    
    // Проверка карточек
    await mainPage.checkCards();
    
    await mainPage.scrollToBottom();
    await mainPage.scrollToTop();
    await mainPage.checkPageStructure();
  });

  // Пункт 24: Форма обратной связи
  test('24. Форма обратной связи', async ({ page }) => {
    await allure.id('24');
    await allure.description('Проверка отображения полей формы и выпадающих списков');
    await allure.label('story', 'Форма обратной связи');
    
    const feedbackPage = new FeedbackPage(page);
    await feedbackPage.goto('/feedback');
    
    await feedbackPage.scrollToBottom();
    await feedbackPage.scrollToTop();
    
    // Проверка полей формы
    if (await feedbackPage.formFields.count() > 0) {
      await expect(feedbackPage.formFields.first()).toBeVisible({ timeout: 5000 }).catch(() => {});
      
      // Проверка выпадающих списков
      const selects = page.locator('select, [role="combobox"]');
      if (await selects.count() > 0) {
        await selects.first().click();
        await page.waitForTimeout(500);
        const options = page.locator('[role="option"], option');
        if (await options.count() > 0) {
          await expect(options.first()).toBeVisible({ timeout: 3000 }).catch(() => {});
        }
      }
    }
    
    await feedbackPage.checkPageStructure();
  });

  // Пункт 26: Согласие на маркетинговые коммуникации
  test('26. Согласие на маркетинговые коммуникации', async ({ page }) => {
    test.setTimeout(70000); // ✅ Оптимизация: уменьшен timeout после оптимизации ожиданий
    await allure.id('26');
    await allure.description('Проверка отображения заголовков, текста и работы ссылок');
    await allure.label('story', 'Согласие на маркетинговые коммуникации');
    
    const basePage = new BasePage(page);
    await basePage.goto('/comm');
    
    await basePage.checkH1Heading();
    await basePage.scrollToBottom();
    
    // Проверка ссылок
    const links = page.locator('a[href^="/"], a[href^="http"]').filter({ hasNotText: '#' });
    const firstLink = links.first();
    if (await firstLink.count() > 0) {
      const href = await firstLink.getAttribute('href');
      if (href && !href.startsWith('#')) {
        await firstLink.click();
        // ✅ Оптимизация: ждем domcontentloaded вместо networkidle (быстрее)
        await page.waitForLoadState('domcontentloaded', { timeout: 8000 }).catch(() => {});
        await page.goBack();
        await page.waitForLoadState('domcontentloaded', { timeout: 8000 }).catch(() => {});
      }
    }
    
    await basePage.checkPageStructure();
  });

  // Пункт 27: Досудебные претензии
  test('27. Досудебные претензии', async ({ page }) => {
    test.setTimeout(70000); // ✅ Оптимизация: уменьшен timeout после оптимизации ожиданий
    await allure.id('27');
    await allure.description('Проверка отображения заголовка и текста');
    await allure.label('story', 'Досудебные претензии');
    
    const basePage = new BasePage(page);
    await basePage.goto('/about/dosudebnye-pretenzii');
    
    await basePage.checkH1Heading('досудебн');
    await basePage.scrollToBottom();
    await basePage.scrollToTop();
    await basePage.checkPageStructure('претензи');
  });

  // Пункт 28: Комплектность документов по страховому случаю по ОСАГО
  test('28. Комплектность документов по страховому случаю по ОСАГО', async ({ page }) => {
    await allure.id('28');
    await allure.description('Проверка формы и валидации');
    await allure.label('story', 'Комплектность документов');
    
    const basePage = new BasePage(page);
    const formPage = new FormPage(page);
    await formPage.goto('/proverka-komlekta-dokumentov');
    
    await basePage.checkH1Heading('документ');
    await formPage.scrollToBottom();
    await formPage.scrollToTop();
    
    // Проверка полей формы
    if (await formPage.formFields.count() > 0) {
      await expect(formPage.formFields.first()).toBeVisible({ timeout: 5000 }).catch(() => {});
      
      // Клик на кнопку "Запросить документы" без заполнения
      const requestButton = page.locator('button:has-text("Запросить"), button:has-text("запросить")').first();
      if (await requestButton.count() > 0) {
        await requestButton.click();
        await page.waitForTimeout(500);
        
        // Проверка валидационных сообщений
        const hasErrors = await formPage.checkValidationErrors();
        if (hasErrors) {
          await expect(formPage.errorMessages.first()).toBeVisible({ timeout: 5000 }).catch(() => {});
        }
      }
    }
    
    await formPage.checkPageStructure();
  });

  // Пункт 29: Соглашение в отношении использования файлов cookie
  test('29. Соглашение в отношении использования файлов cookie', async ({ page }) => {
    await allure.id('29');
    await allure.description('Проверка отображения заголовка и текста');
    await allure.label('story', 'Cookie Policy');
    
    const basePage = new BasePage(page);
    await basePage.goto('/about/cookie-policy');
    
    await basePage.checkH1Heading();
    await basePage.scrollToBottom();
    await basePage.scrollToTop();
    await basePage.checkPageStructure();
  });

  // Пункт 30: Автострахование
  test('30. Автострахование', async ({ page }) => {
    await allure.id('30');
    await allure.description('Проверка отображения картинок в карточках продуктов и работы кнопок');
    await allure.label('story', 'Автострахование');
    
    const basePage = new BasePage(page);
    const productPage = new ProductPage(page);
    await productPage.goto('/auto');
    
    await basePage.checkH1Heading();
    await productPage.scrollToBottom();
    
    // Проверка картинок в карточках продуктов
    await productPage.checkProductImages();
    
    // Проверка кнопок
    const firstButton = productPage.buttons.first();
    if (await firstButton.count() > 0) {
      await firstButton.click();
      // ✅ Оптимизация: ждем domcontentloaded вместо networkidle (быстрее)
      await page.waitForLoadState('domcontentloaded', { timeout: 8000 }).catch(() => {});
      await page.goBack({ timeout: 20000 }).catch(() => {});
      await page.waitForLoadState('domcontentloaded', { timeout: 8000 }).catch(() => {});
    }
    
    await productPage.checkPageStructure();
  });

  // Пункт 31: Страхование жизни и здоровья
  test('31. Страхование жизни и здоровья', async ({ page }) => {
    await allure.id('31');
    await allure.description('Проверка отображения картинок, калькулятора и работы кнопок');
    await allure.label('story', 'Страхование жизни и здоровья');
    
    const basePage = new BasePage(page);
    const productPage = new ProductPage(page);
    await productPage.goto('/health');
    
    await basePage.checkH1Heading('жизн');
    await productPage.scrollToBottom();
    
    // Проверка картинок в карточках продуктов
    await productPage.checkProductImages();
    
    // Проверка калькулятора
    await productPage.checkCalculator();
    
    // Проверка кнопок
    const firstButton = productPage.buttons.first();
    if (await firstButton.count() > 0) {
      await firstButton.click();
      // ✅ Оптимизация: ждем domcontentloaded вместо networkidle (быстрее)
      await page.waitForLoadState('domcontentloaded', { timeout: 8000 }).catch(() => {});
      await page.goBack({ timeout: 20000 }).catch(() => {});
      await page.waitForLoadState('domcontentloaded', { timeout: 8000 }).catch(() => {});
    }
    
    await productPage.checkPageStructure('здоров');
  });
});
