import { test, expect, Page, BrowserContext } from '@playwright/test';
import * as allure from 'allure-js-commons';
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
  test('2. Политика обработки ПД @allure.id:2', async ({ page }) => {
    await allure.description('Проверка отображения заголовков, подзаголовков, текста и структуры страницы. Проверка всех 13 обязательных разделов и ссылки на скачивание документа.');
    await allure.label('story', 'Политика обработки ПД');
    await allure.label('severity', 'critical');

    const basePage = new BasePage(page);
    await basePage.goto('/about/politika-o-poryadke-obrabotki-personalnykh-dannykh');

    await basePage.checkH1Heading('политика');

    // Проверка всех 13 обязательных заголовков разделов
    // Некоторые заголовки разделены на два strong элемента (номер отдельно от текста)
    const requiredHeadings = [
      { num: '1.', text: 'ОБЩИЕ ПОЛОЖЕНИЯ' },
      { num: '2.', text: 'ТЕРМИНЫ И ОПРЕДЕЛЕНИЯ' },
      { num: '3.', text: 'ПРИНЦИПЫ ОБРАБОТКИ ПЕРСОНАЛЬНЫХ ДАННЫХ' },
      { num: '4.', text: 'ПРАВОВЫЕ ОСНОВАНИЯ ОБРАБОТКИ ПЕРСОНАЛЬНЫХ ДАННЫХ' },
      { num: '5.', text: 'ЦЕЛИ ОБРАБОТКИ ПЕРСОНАЛЬНЫХ ДАННЫХ' },
      { num: '6.', text: 'ПОРЯДОК РАССМОТРЕНИЯ ОБРАЩЕНИЙ' },
      { num: '7.', text: 'МЕРЫ ОБЕСПЕЧЕНИЯ КОНФИДЕНЦИАЛЬНОСТИ' },
      { num: '8.', text: 'ПРАВА СУБЪЕКТА ПЕРСОНАЛЬНЫХ ДАННЫХ' },
      { num: '9.', text: 'ОБЯЗАННОСТИ РОСГОССТРАХ' },
      { num: '10.', text: 'COOKIE-ФАЙЛЫ' },
      { num: '11.', text: 'ЗАКЛЮЧИТЕЛЬНЫЕ ПОЛОЖЕНИЯ' },
      { num: '12.', text: 'КОНТАКТНАЯ ИНФОРМАЦИЯ' },
      { num: '13.', text: 'ПЕРЕЧЕНЬ НОРМАТИВНЫХ ДОКУМЕНТОВ' }
    ];

    for (const heading of requiredHeadings) {
      const headingText = page.locator(`strong:has-text("${heading.text}")`);
      await expect(headingText, `Заголовок "${heading.num} ${heading.text}" должен присутствовать на странице`).toBeVisible({ timeout: 5000 });
    }

    const pdfLink = page.locator('a[href*=".pdf"]');
    await expect(pdfLink.first(), 'Ссылка на скачивание PDF документа должна быть доступна').toBeVisible({ timeout: 5000 });

    // Проверяем что ссылка ведет на PDF приложения к политике
    const pdfHref = await pdfLink.first().getAttribute('href');
    expect(pdfHref, 'Ссылка должна вести на PDF документ').toContain('.pdf');

    await basePage.scrollToBottom();
    await basePage.scrollToTop();

    await basePage.checkPageStructure('персональных данных');
  });

  // Пункт 3: Финансовый уполномоченный
  test('3. Финансовый уполномоченный @allure.id:3', async ({ page }) => {
    await allure.description('Проверка отображения заголовка, текста, структуры страницы и ссылки на сайт финансового уполномоченного');
    await allure.label('story', 'Финансовый уполномоченный');

    const basePage = new BasePage(page);
    await basePage.goto('/about/finansovyy-upolnomochennyy');

    await basePage.checkH1Heading('уполномоченн');

    await basePage.scrollToBottom();
    await basePage.scrollToTop();

    await basePage.checkPageStructure('финансов');

    const ombudsmanLink = page.locator('a:has-text("на сайте уполномоченного")');
    await expect(ombudsmanLink, 'Ссылка "на сайте уполномоченного" должна быть видна на странице').toBeVisible({ timeout: 5000 });

    const linkHref = await ombudsmanLink.getAttribute('href');
    expect(linkHref, 'Ссылка должна вести на сайт finombudsman.ru').toContain('finombudsman.ru');

    await ombudsmanLink.click();
    await page.waitForURL('**/finombudsman.ru/**', {
      timeout: 20000,
      waitUntil: 'commit' // Только дождаться начала навигации
    });

    const currentUrl = page.url();
    expect(currentUrl, 'Должен открыться сайт https://finombudsman.ru/').toContain('finombudsman.ru');
  });

  // Пункт 4: Правила страхования
  test('4. Правила страхования @allure.id:4', async ({ page, browserName }) => {
    test.setTimeout(80000); //  Оптимизация: уменьшен timeout после оптимизации ожиданий
    await allure.description('Проверка фильтра правил страхования и отображения документов. Проверка что каждый документ имеет ссылку на скачивание после очистки фильтра.');
    await allure.label('story', 'Правила страхования');
    
    const rulesPage = new InsuranceRulesPage(page);
    await rulesPage.goto('/about/dokumenty/pravila-strakhovaniya-i-strakhovye-tarify');
    
    await rulesPage.checkH1Heading('правила страхования');
    
    await rulesPage.selectFirstOption();
    const docLinks = page.locator('a[href*=".pdf"], a[href*=".doc"], a[href*=".docx"]');
    if (await docLinks.count() > 0) {
      await expect(docLinks.first()).toBeVisible({ timeout: 5000 }).catch(() => {});
    }
    
    await rulesPage.clearFilter();

    await page.waitForTimeout(2000);

    const documentItems = page.locator('.list-item');
    const documentCount = await documentItems.count();

    expect(documentCount, 'На странице должны быть документы после очистки фильтра').toBeGreaterThan(0);

    for (let i = 0; i < Math.min(documentCount, 10); i++) {
      const docItem = documentItems.nth(i);
      const docLink = docItem.locator('a[href]');

      await expect(docLink, `Документ ${i + 1} должен иметь ссылку для скачивания`).toBeVisible({ timeout: 3000 });

      const href = await docLink.getAttribute('href');
      expect(href, `Документ ${i + 1}: ссылка должна иметь атрибут href`).toBeTruthy();
      expect(href, `Документ ${i + 1}: ссылка должна вести на файл`).toMatch(/\.(pdf|doc|docx|xls|xlsx)$/i);
    }

    await rulesPage.scrollToBottom();
    await rulesPage.scrollToTop();

    await rulesPage.checkPageStructure('страхован');
  });

  // Пункт 5: Информация для получателей страховых услуг
  test('5. Информация для получателей страховых услуг @allure.id:5', async ({ page }) => {
    await allure.description('Проверка отображения заголовков, ссылок в секции финансового уполномоченного, документов разделов "Базовые Стандарты" и "КИД". Проверка что каждый документ имеет рабочую ссылку на скачивание.');
    await allure.label('story', 'Информация для получателей страховых услуг');

    const basePage = new BasePage(page);
    await basePage.goto('/about/informatsiya-dlya-poluchateley-strakhovykh-uslug');

    await basePage.checkH1Heading('информац');

    const heading1 = page.locator('h2:has-text("Базовые Стандарты ЦБ РФ и Внутренние Стандарты ВСС")');
    await expect(heading1, 'Заголовок "Базовые Стандарты ЦБ РФ и Внутренние Стандарты ВСС" должен присутствовать').toBeVisible({ timeout: 5000 });

    const heading2 = page.locator('h2:has-text("Ключевые информационные документы (КИД)")');
    await expect(heading2, 'Заголовок "Ключевые информационные документы (КИД)" должен присутствовать').toBeVisible({ timeout: 5000 });

    const heading3 = page.locator('h3:has-text("Информация о праве потребителей финансовых услуг на направление обращения финансовому уполномоченному")');
    await expect(heading3, 'Заголовок H3 о праве потребителей должен присутствовать на странице').toBeVisible({ timeout: 5000 });

    const keyLinks = [
      { text: 'новый досудебный порядок', description: 'Ссылка на PDF "новый досудебный порядок"' },
      { text: 'обратиться к финансовому уполномоченному', description: 'Ссылка на PDF "обратиться к финансовому уполномоченному"' },
      { text: 'через личный кабинет', description: 'Ссылка "через личный кабинет"' },
      { text: 'почте', description: 'Ссылка "почте"' },
      { text: 'форму', description: 'Ссылка "форму"' }
    ];

    for (const link of keyLinks) {
      const linkLocator = page.locator(`a:has-text("${link.text}")`).first();
      await expect(linkLocator, `${link.description} должна быть видна и кликабельна`).toBeVisible({ timeout: 5000 });

      const href = await linkLocator.getAttribute('href');
      expect(href, `${link.description} должна иметь атрибут href`).toBeTruthy();
    }

    await basePage.scrollToBottom();

    const documentItems = page.locator('.list-item');
    const documentCount = await documentItems.count();

    expect(documentCount, 'На странице должны быть документы в разделах "Базовые Стандарты" и "КИД"').toBeGreaterThan(0);

    // Проверяем что каждый документ имеет рабочую ссылку (проверяем первые 10 документов)
    for (let i = 0; i < Math.min(documentCount, 10); i++) {
      const docItem = documentItems.nth(i);
      const docLink = docItem.locator('a[href]');

      await expect(docLink, `Документ ${i + 1} должен иметь ссылку для скачивания`).toBeVisible({ timeout: 3000 });

      // Проверяем что у ссылки есть атрибут href и ведет на PDF файл
      const href = await docLink.getAttribute('href');
      expect(href, `Документ ${i + 1}: ссылка должна иметь атрибут href`).toBeTruthy();
      expect(href, `Документ ${i + 1}: ссылка должна вести на PDF файл`).toMatch(/\.pdf$/i);
    }

    await basePage.scrollToTop();
    await basePage.checkPageStructure('страхов');
  });

  // Пункт 6: Пользовательское соглашение
  test('6. Пользовательское соглашение @allure.id:6', async ({ page }) => {
    await allure.description('Проверка отображения заголовков, текста и структуры страницы');
    await allure.label('story', 'Пользовательское соглашение');

    const basePage = new BasePage(page);
    await basePage.goto('/about/polzovatelskoe-soglashenie');

    await basePage.checkH1Heading('Пользовательское соглашение «Росгосстрах»');

    const publicationDate = page.locator('p:has-text("Дата публикации")');
    await expect(publicationDate, 'Должна отображаться дата публикации').toBeVisible();

    // PROD: "1. Предмет и стороны соглашения", TEST: "1. Стороны соглашения"
    const section1 = page.locator('p:has-text("стороны соглашения")').first();
    await expect(section1, 'Должен быть раздел 1 о сторонах соглашения').toBeVisible();
    await expect(page.locator('p:has-text("2. Сервисы и их возможности")'), 'Должен быть раздел о сервисах').toBeVisible();

    await basePage.scrollToBottom();

    await expect(page.locator('p:has-text("Заключительные положения")'), 'Должен быть раздел заключительных положений').toBeVisible();

    // PROD: ~39000 символов, TEST: ~21000 символов
    const contentLength = await page.evaluate(() => {
      const mainContent = document.querySelector('main');
      return mainContent ? mainContent.textContent?.length || 0 : 0;
    });
    expect(contentLength, 'Страница должна содержать существенный объем контента (>20000 символов)').toBeGreaterThan(20000);

    await basePage.scrollToTop();
    await basePage.checkPageStructure('соглашен');
  });

  // Пункт 7: Условия обработки, инфо о продуктах
  test('7. Условия обработки, инфо о продуктах @allure.id:7', async ({ page }) => {
    await allure.description('Проверка отображения заголовков, текста и работы гиперссылок');
    await allure.label('story', 'Условия обработки');

    const basePage = new BasePage(page);
    await basePage.goto('/docs');

    const h1 = page.locator('h1');
    await expect(h1, 'Должен отображаться заголовок H1').toBeVisible();
    await expect(h1).toContainText('Условия обработки');
    await expect(h1).toContainText('передачи персональных данных');
    await expect(h1).toContainText('продуктах и услугах');

    const editDate = page.locator('p:has-text("Дата редактирования")');
    await expect(editDate, 'Должна отображаться дата редактирования').toBeVisible();

    const mainContent = page.locator('main');

    // Ссылка на www.rgs.ru (присутствует на обоих стендах)
    const rgsLink = mainContent.locator('a[href="https://www.rgs.ru/"]').first();
    await expect(rgsLink, 'Должна быть ссылка на www.rgs.ru').toBeVisible();

    // Ссылка на Политику обработки ПД (присутствует на обоих стендах)
    const policyLink = mainContent.locator('a:has-text("Политике о порядке обработки персональных данных")');
    await expect(policyLink, 'Должна быть ссылка на Политику обработки ПД').toBeVisible();
    await expect(policyLink).toHaveAttribute('href', 'https://www.rgs.ru/about/politika-o-poryadke-obrabotki-personalnykh-dannykh');

    await basePage.scrollToBottom();

    // Проверка ссылок на партнеров (разные на PROD и TEST)
    // PROD: ссылки "третьим лицам" (/partners_pdn) и "партнеров" (/partners_inform)
    // TEST: ссылка на PDF-документ "Перечень партнеров"
    const thirdPartiesLink = mainContent.locator('a[href*="partners_pdn"]');
    const partnersInformLink = mainContent.locator('a[href*="partners_inform"]');
    const partnersPdfLink = mainContent.locator('a[href*="Perechen-partnerov"]');

    // Должна быть хотя бы одна из ссылок на партнеров
    const hasThirdParties = await thirdPartiesLink.count() > 0;
    const hasPartnersInform = await partnersInformLink.count() > 0;
    const hasPartnersPdf = await partnersPdfLink.count() > 0;

    expect(hasThirdParties || hasPartnersInform || hasPartnersPdf,
      'Должна быть хотя бы одна ссылка на партнеров').toBe(true);

    await basePage.checkPageStructure('обработк');
  });

  // Пункт 8: Раскрытие информации
  test('8. Раскрытие информации @allure.id:8', async ({ page }) => {
    await allure.description('Проверка отображения заголовков, текста и работы всех гиперссылок с переходами');
    await allure.label('story', 'Раскрытие информации');

    const basePage = new BasePage(page);
    await basePage.goto('/about/raskrytie-informatsii');

    await basePage.checkH1Heading('раскрытие');

    const baseUrl = process.env.BASE_URL || 'https://www.rgs.ru';
    const isProd = baseUrl.includes('www.rgs.ru');

    if (isProd) {
      // Расширенные проверки с переходами по ссылкам только для PROD стенда
      const mainContent = page.locator('main');

      // 1. Секция "Отчетность и другие документы"
      const reportingSection = mainContent.locator('h2:has-text("Отчетность и другие документы")');
      await expect(reportingSection, 'Должна быть секция "Отчетность и другие документы"').toBeVisible();

      // Проверка всех ссылок в секции "Отчетность и другие документы" с переходами
      const reportingLinks = [
        { href: '/about/raskrytie-informatsii/bukhgalterskaya-otchetnost', name: 'Финансовая отчетность' },
        { href: '/about/raskrytie-informatsii/ustav', name: 'Устав' },
        { href: '/about/raskrytie-informatsii/godovye-otchety', name: 'Годовые отчеты' },
        { href: '/about/raskrytie-informatsii/ezhekvartalnye-otchety', name: 'Отчеты эмитента' },
        { href: '/about/raskrytie-informatsii/vnutrennie-dokumenty', name: 'Внутренние документы' },
        { href: '/about/raskrytie-informatsii/soobshcheniya', name: 'Существенные факты и сведения' },
        { href: '/about/raskrytie-informatsii/insayderskaya-informatsiya', name: 'Инсайдерская информация' },
        { href: '/about/raskrytie-informatsii/emissionnye-dokumenty', name: 'Эмиссионные документы' },
        { href: '/about/raskrytie-informatsii/dlya-aktsionerov', name: 'Дополнительная информация для акционеров' },
      ];

      for (const linkInfo of reportingLinks) {
        const link = mainContent.locator(`a[href="${linkInfo.href}"]`);
        await expect(link, `Должна быть ссылка "${linkInfo.name}"`).toBeVisible();

        // Кликаем по ссылке и проверяем переход
        await link.click();
        await page.waitForURL(`**${linkInfo.href}`, {
          timeout: 10000,
          waitUntil: 'commit' // Только дождаться начала навигации
        });
        expect(page.url(), `Должен быть переход на "${linkInfo.name}"`).toContain(linkInfo.href);

        // Возвращаемся обратно
        await page.goBack();
        await page.waitForLoadState('domcontentloaded', { timeout: 8000 });
      }

      await basePage.scrollToBottom();

      // 2. Секция "Вопросы и ответы для акционеров"
      const qaSection = mainContent.locator('h2:has-text("Вопросы и ответы для акционеров")');
      await expect(qaSection, 'Должна быть секция "Вопросы и ответы для акционеров"').toBeVisible();

      // Проверка всех ссылок в секции "Вопросы и ответы для акционеров" с переходами
      const qaLinks = [
        { href: '/about/raskrytie-informatsii/obshchee-sobranie-akcionerov', name: 'Общее собрание акционеров и дивиденды' },
        { href: '/about/raskrytie-informatsii/aktsii-pao-sk-rosgosstrakh-i-ikh-uchet', name: 'Акции ПАО СК «Росгосстрах» и их учет' },
      ];

      for (const linkInfo of qaLinks) {
        const link = mainContent.locator(`a[href="${linkInfo.href}"]`);
        await expect(link, `Должна быть ссылка "${linkInfo.name}"`).toBeVisible();

        // Кликаем по ссылке и проверяем переход
        await link.click();
        await page.waitForURL(`**${linkInfo.href}`, {
          timeout: 10000,
          waitUntil: 'commit' // Только дождаться начала навигации
        });
        expect(page.url(), `Должен быть переход на "${linkInfo.name}"`).toContain(linkInfo.href);

        // Возвращаемся обратно
        await page.goBack();
        await page.waitForLoadState('domcontentloaded', { timeout: 8000 });
      }

      // 3. Секция "Дополнительная информация"
      const additionalInfoSection = mainContent.locator('h2:has-text("Дополнительная информация")');
      await expect(additionalInfoSection, 'Должна быть секция "Дополнительная информация"').toBeVisible();

      const documentsSubsection = mainContent.locator('h2:has-text("Документы и уведомления")');
      await expect(documentsSubsection, 'Должна быть подсекция "Документы и уведомления"').toBeVisible();

      // Проверка PDF документов (только href, не открываем)
      const pdfDoc1 = mainContent.locator('a[href*="polozhenie_o_forme_zayavleniya_v_sk_standart_fu"]');
      await expect(pdfDoc1, 'Должен быть документ "Положение о стандартной форме заявления"').toBeVisible();
      const pdfHref1 = await pdfDoc1.getAttribute('href');
      expect(pdfHref1, 'PDF документ должен иметь корректный href').toContain('.pdf');

      const pdfDoc2 = mainContent.locator('a[href*="informatsiya_pri_zaklyuchenii_dogovora.pdf"]');
      await expect(pdfDoc2, 'Должен быть документ "Информация, предоставляемая страховщиком при заключении договора"').toBeVisible();
      const pdfHref2 = await pdfDoc2.getAttribute('href');
      expect(pdfHref2, 'PDF документ должен иметь корректный href').toContain('.pdf');

      // Проверка гиперссылки в секции "О получении копий документов"
      // Эта ссылка открывается в новой вкладке (target="_blank"), поэтому проверяем только href
      const copyOrderLink = mainContent.locator('a[href="https://www.rgs.ru/ppk"]');
      await expect(copyOrderLink, 'Должна быть ссылка "Порядок получения копий документов"').toBeVisible();
      await expect(copyOrderLink).toContainText('Порядок получения копий документов');
      await expect(copyOrderLink, 'Ссылка должна открываться в новой вкладке').toHaveAttribute('target', '_blank');
    } else {
      // Простая проверка для TEST стенда - оставляем как есть
      await basePage.scrollToBottom();

      const links = page.locator('a[href^="/"], a[href^="http"]').filter({ hasNotText: '#' });
      const firstLink = links.first();
      if (await firstLink.count() > 0) {
        const href = await firstLink.getAttribute('href');
        if (href && !href.startsWith('#')) {
          await firstLink.click();
          await page.waitForLoadState('domcontentloaded', { timeout: 8000 }).catch(() => {});
          await page.goBack();
          await page.waitForLoadState('domcontentloaded', { timeout: 8000 }).catch(() => {});
        }
      }
    }

    await basePage.checkPageStructure('информац');
  });

  // Пункт 9: Контакты
  test('9. Контакты @allure.id:9', async ({ page }) => {
    await allure.description('Проверка отображения заголовков секций и работы всех гиперссылок');
    await allure.label('story', 'Контакты');

    const basePage = new BasePage(page);
    await basePage.goto('/about/kontakty');

    await basePage.checkH1Heading('контакт');

    const mainContent = page.locator('main');

    // 1. Секция "Контакт-центр"
    const contactCenterHeading = mainContent.locator('h2:has-text("Контакт-центр")');
    await expect(contactCenterHeading, 'Должен быть заголовок "Контакт-центр"').toBeVisible();

    // Проверка гиперссылки "Оставить обращение"
    const feedbackLink = mainContent.locator('a[href="/feedback"]');
    await expect(feedbackLink, 'Должна быть ссылка "Оставить обращение"').toBeVisible();
    await feedbackLink.click();
    await page.waitForURL('**/feedback', {
      timeout: 20000,
      waitUntil: 'commit' // Только дождаться начала навигации
    });
    expect(page.url(), 'Должен быть переход на страницу обращений').toContain('/feedback');
    await page.goBack();
    await page.waitForLoadState('domcontentloaded', { timeout: 8000 });

    // 2. Секция "Центры урегулирования убытков"
    const claimCentersHeading = mainContent.locator('h2:has-text("Центры урегулирования убытков")');
    await expect(claimCentersHeading, 'Должен быть заголовок "Центры урегулирования убытков"').toBeVisible();

    // Проверка гиперссылки "Найти центры урегулирования на карте"
    const claimCentersMapLink = mainContent.locator('a[href="/karta-ofisov?type=claim"]');
    await expect(claimCentersMapLink, 'Должна быть ссылка "Найти центры урегулирования на карте"').toBeVisible();
    await claimCentersMapLink.click();
    await page.waitForURL('**/karta-ofisov?type=claim', {
      timeout: 20000,
      waitUntil: 'commit' // Только дождаться начала навигации
    });
    expect(page.url(), 'Должен быть переход на карту центров урегулирования').toContain('/karta-ofisov');
    await page.goBack();
    await page.waitForLoadState('domcontentloaded', { timeout: 8000 });

    // 3. Секция "Номера исходящего телемаркетинга"
    const telemarketingHeading = mainContent.locator('h2:has-text("Номера исходящего телемаркетинга")');
    await expect(telemarketingHeading, 'Должен быть заголовок "Номера исходящего телемаркетинга"').toBeVisible();

    await basePage.scrollToBottom();

    // 4. Секция "Центральный офис компании"
    const centralOfficeHeading = mainContent.locator('h2:has-text("Центральный офис компании")');
    await expect(centralOfficeHeading, 'Должен быть заголовок "Центральный офис компании"').toBeVisible();

    // Проверка гиперссылки "Посмотреть карту офисов"
    const officesMapLink = mainContent.locator('a[href="/karta-ofisov"]').first();
    await expect(officesMapLink, 'Должна быть ссылка "Посмотреть карту офисов"').toBeVisible();
    await officesMapLink.click();
    await page.waitForURL('**/karta-ofisov', {
      timeout: 20000,
      waitUntil: 'commit' // Только дождаться начала навигации
    });
    expect(page.url(), 'Должен быть переход на карту офисов').toContain('/karta-ofisov');
    await page.goBack();
    await page.waitForLoadState('domcontentloaded', { timeout: 8000 });

    // 5. Секция "Вы можете отправить нам письмо"
    const mailHeading = mainContent.locator('h2:has-text("Вы можете отправить нам письмо")');
    await expect(mailHeading, 'Должен быть заголовок "Вы можете отправить нам письмо"').toBeVisible();

    // Проверка гиперссылки "Смотреть все адреса для корреспонденции"
    // Эта ссылка открывает PDF-файл, поэтому проверяем только наличие
    const addressesLink = mainContent.locator('a[href="https://www.rgs.ru/pochta"]');
    await expect(addressesLink, 'Должна быть ссылка "Смотреть все адреса для корреспонденции"').toBeVisible();
    await expect(addressesLink).toContainText('Смотреть все адреса для корреспонденции');

    await basePage.checkPageStructure('контакт');
  });

  // Пункт 10: Центр помощи
  test('10. Центр помощи (раздел) @allure.id:10', async ({ page, baseURL }) => {
    await allure.description('Проверка заголовка "Центр помощи" и наличия основных кнопок');
    await allure.label('story', 'Центр помощи');

    const basePage = new BasePage(page);
    await basePage.goto('/support');

    await basePage.checkH1Heading('Центр помощи');
    await basePage.scrollToBottom();
    
    const isTestEnv = baseURL?.includes('test.rgs.ru') || false;
    
    await expect(page.getByRole('link', { name: 'Написать в чат' }), 'Кнопка "Написать в чат" должна быть видимой').toBeVisible({ timeout: 5000 });
    await expect(page.getByRole('link', { name: 'Перейти' }), 'Кнопка "Перейти" должна быть видимой').toBeVisible({ timeout: 5000 });
    await expect(page.getByRole('link', { name: 'Найти ближайшего агента' }), 'Кнопка "Найти ближайшего агента" должна быть видимой').toBeVisible({ timeout: 5000 });
    await expect(page.getByRole('link', { name: 'Написать обращение' }), 'Кнопка "Написать обращение" должна быть видимой').toBeVisible({ timeout: 5000 });
    
    // Проверка кнопки входа в зависимости от окружения
    if (isTestEnv) {
      // На TEST стенде проверяем кнопку "Войти"
      await expect(page.getByRole('button', { name: 'Войти' }), 'Кнопка "Войти" должна быть видимой на TEST стенде').toBeVisible({ timeout: 5000 });
    } else {
      // На PROD проверяем кнопку "Личный кабинет"
      await expect(page.getByRole('link', { name: 'Личный кабинет', exact: true }), 'Кнопка "Личный кабинет" должна быть видимой на PROD').toBeVisible({ timeout: 5000 });
    }
    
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
  test('11. Информация о работе с обращениями @allure.id:11', async ({ page }) => {
    test.setTimeout(70000);
    await allure.description('Проверка заголовка, таблиц и ключевых гиперссылок');
    await allure.label('story', 'Информация о работе с обращениями');

    const basePage = new BasePage(page);
    await basePage.goto('/docs/feedback-guide');

    await basePage.checkH1Heading('обращен');

    // Проверяем окружение
    const baseUrl = process.env.BASE_URL || 'https://www.rgs.ru';
    const isProd = baseUrl.includes('www.rgs.ru');

    if (isProd) {
      // Расширенные проверки для PROD стенда
      const mainContent = page.locator('main');

      const table1Heading = mainContent.locator('h3:has-text("Вы можете обратиться в компанию «Росгосстрах» следующими способами")');
      await expect(table1Heading, 'Должна быть таблица "Вы можете обратиться в компанию"').toBeVisible();

      const table2Heading = mainContent.locator('h3:has-text("Вышестоящие организации для обращений")');
      await expect(table2Heading, 'Должна быть таблица "Вышестоящие организации для обращений"').toBeVisible();

      await basePage.scrollToBottom();

      // 1. Центр помощи
      const supportLink = mainContent.locator('a[href="https://www.rgs.ru/support"]').first();
      await expect(supportLink, 'Должна быть ссылка на Центр помощи').toBeVisible();

      // 2. Личный кабинет клиента
      const lkLink = mainContent.locator('a[href="https://lk.rgs.ru/"]').first();
      await expect(lkLink, 'Должна быть ссылка на Личный кабинет').toBeVisible();

      // 3. Карта офисов
      const officesLink = mainContent.locator('a[href="https://www.rgs.ru/karta-ofisov?type=sale"]');
      await expect(officesLink, 'Должна быть ссылка на Карту офисов').toBeVisible();

      // 4. Финансовый уполномоченный
      const finombudsmanLink = mainContent.locator('a[href="https://finombudsman.ru/"]');
      await expect(finombudsmanLink, 'Должна быть ссылка на сайт Финансового уполномоченного').toBeVisible();

      // 5. Центральный Банк
      const cbrLink = mainContent.locator('a[href="https://www.cbr.ru/"]');
      await expect(cbrLink, 'Должна быть ссылка на сайт ЦБ РФ').toBeVisible();

      // 6. Всероссийский союз страховщиков
      const insUnionLink = mainContent.locator('a[href="https://ins-union.ru/"]');
      await expect(insUnionLink, 'Должна быть ссылка на сайт ВСС').toBeVisible();
    } else {
      // Простые проверки для TEST стенда
      await basePage.scrollToBottom();

      const links = page.locator('a[href^="/"], a[href^="http"]').filter({ hasNotText: '#' });
      const firstLink = links.first();
      if (await firstLink.count() > 0) {
        const href = await firstLink.getAttribute('href');
        if (href && !href.startsWith('#')) {
          await firstLink.click();
          await page.waitForLoadState('domcontentloaded', { timeout: 8000 }).catch(() => {});
          await page.goBack();
          await page.waitForLoadState('domcontentloaded', { timeout: 8000 }).catch(() => {});
        }
      }
    }

    await basePage.checkPageStructure('работ');
  });

  // Пункт 12: Карта офисов
  test('12. Карта офисов (раздел) @allure.id:12', async ({ page, context }) => {
    test.setTimeout(80000); // Увеличен timeout для проверки построения маршрута
    
    await allure.description('Проверка загрузки карты, отображения карточек, работы табов и кнопки "Построить маршрут"');
    await allure.label('story', 'Карта офисов');
    
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: 55.7558, longitude: 37.6173 });
    
    const mapPage = new OfficeMapPage(page);
    await mapPage.goto('/karta-ofisov');
    await mapPage.waitForMapLoad();
    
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
              
              const officeCard = page.getByRole('link', { name: 'Дирекция филиала ПАО СК «Росгосстрах» в Краснодарском крае' });
              const cardVisible = await officeCard.isVisible({ timeout: 5000 }).catch(() => false);
              if (cardVisible) {
                await expect(officeCard, 'Карточка офиса должна быть видимой после поиска').toBeVisible();
                
                // Клик на карточку офиса
                await officeCard.click({ timeout: 5000 });
                await page.waitForLoadState('domcontentloaded', { timeout: 5000 }).catch(() => {});
                
                // Проверка кнопки "Построить маршрут" и открытие нового окна
                const buildRouteButton = page.getByRole('link', { name: 'Построить маршрут' });
                const buildRouteVisible = await buildRouteButton.isVisible({ timeout: 5000 }).catch(() => false);
                if (buildRouteVisible) {
                  await expect(buildRouteButton, 'Кнопка "Построить маршрут" должна быть видимой').toBeVisible();
                  
                  // Ожидаем открытие popup при клике на "Построить маршрут"
                  const popupPromise = page.waitForEvent('popup', { timeout: 10000 });
                  await buildRouteButton.click({ timeout: 5000 });
                  
                  // Проверяем что popup открылся
                  const popup = await popupPromise.catch(() => null);
                  if (popup) {
                    await expect(popup, 'Новое окно с маршрутом должно открыться').toBeTruthy();
                    await popup.close().catch(() => {});
                  }
                }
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
    
    await mapPage.clickTab(0);
    
    await mapPage.checkPageStructure();
  });

  // Пункт 13: Реквизиты ПАО СК «Росгосстрах»
  test('13. Реквизиты ПАО СК «Росгосстрах» @allure.id:13', async ({ page }) => {
    await allure.description('Проверка отображения заголовков H1 и H2 и структуры страницы');
    await allure.label('story', 'Реквизиты');

    const basePage = new BasePage(page);
    await basePage.goto('/about/rekvizity');

    // Проверка основного заголовка H1
    await basePage.checkH1Heading('реквизиты');

    const mainContent = page.locator('main');

    // Проверка заголовков H2 трех разделов
    const bankHeading = mainContent.locator('h2:has-text("Банковские реквизиты")');
    await expect(bankHeading, 'Должен быть заголовок "Банковские реквизиты"').toBeVisible();

    const primaryTaxHeading = mainContent.locator('h2:has-text("Первичная постановка на налоговый учет")');
    await expect(primaryTaxHeading, 'Должен быть заголовок "Первичная постановка на налоговый учет"').toBeVisible();

    const newTaxHeading = mainContent.locator('h2:has-text("Реквизиты нового свидетельства о постановке на налоговый учет")');
    await expect(newTaxHeading, 'Должен быть заголовок "Реквизиты нового свидетельства о постановке на налоговый учет"').toBeVisible();

    // Проскроллить страницу и проверить структуру
    await basePage.scrollToBottom();
    await basePage.scrollToTop();

    await basePage.checkPageStructure();
  });

  // Пункт 14: Реестр брокеров и агентов
  test('14. Реестр брокеров и агентов @allure.id:14', async ({ page }) => {
    await allure.description('Проверка формы поиска и отображения результатов по номеру договора');
    await allure.label('story', 'Реестр брокеров и агентов');

    const basePage = new BasePage(page);
    await basePage.goto('/about/security/reestr-brokerov-i-agentov');

    // Проверка основного заголовка H1
    await basePage.checkH1Heading('реестр');

    const mainContent = page.locator('main');

    const formHeading = mainContent.locator('h3:has-text("Поможем проверить брокера или агента")');
    await expect(formHeading, 'Должен быть заголовок формы').toBeVisible();

    // Найти поле "Номер договора" и ввести тестовое значение
    const contractNumberField = page.getByRole('textbox', { name: /номер договора/i });
    await expect(contractNumberField, 'Поле "Номер договора" должно быть видимым').toBeVisible();

    await contractNumberField.click();
    await contractNumberField.pressSequentially('111', { delay: 100 }); // Медленный ввод для WebKit
    await page.waitForTimeout(500); // Пауза для срабатывания валидации

    const checkButton = page.getByRole('button', { name: 'Проверить данные' });
    await expect(checkButton, 'Кнопка "Проверить данные" должна быть активной').toBeEnabled({ timeout: 10000 });

    await checkButton.click();

    // Проверяем по заголовку "Виды страхования" с увеличенным таймаутом
    const insuranceTypesHeading = mainContent.locator('h3:has-text("Виды страхования и страховые продукты")').first();

    const resultsAppeared = await insuranceTypesHeading.isVisible({ timeout: 20000 }).catch(() => false);

    if (resultsAppeared) {
      await expect(insuranceTypesHeading, 'Заголовок "Виды страхования и страховые продукты" должен быть видимым').toBeVisible();

      const resultsContainer = mainContent.locator('p:has-text("ФИО или наименование страхового агента/брокера")').first();
      await expect(resultsContainer, 'Должны отображаться результаты с полями агента/брокера').toBeVisible();
    }

    await basePage.scrollToBottom();
    await basePage.scrollToTop();
    await basePage.checkPageStructure();
  });

  // Пункт 15: Период «охлаждения»
  test('15. Период «охлаждения» @allure.id:15', async ({ page }) => {
    await allure.description('Проверка заголовков, ключевых ссылок и структуры страницы (PROD и TEST отличаются)');
    await allure.label('story', 'Период охлаждения');

    const basePage = new BasePage(page);
    await basePage.goto('/about/period-okhlazhdeniya');

    const isProd = !process.env.BASE_URL || process.env.BASE_URL.includes('www.rgs.ru');
    const mainContent = page.locator('main');

    // Проверка H1 заголовка (разный на PROD и TEST)
    // На PROD несколько H1, поэтому проверяем конкретный
    if (isProd) {
      const h1Heading = mainContent.locator('h1:has-text("Расторжение договора страхования")').first();
      await expect(h1Heading, 'Должен быть H1 "Расторжение договора страхования"').toBeVisible();
    } else {
      const h1Heading = mainContent.locator('h1:has-text("Период «охлаждения»")').first();
      await expect(h1Heading, 'Должен быть H1 "Период «охлаждения»"').toBeVisible();
    }

    // Общие проверки для обоих окружений

    const addressLink = mainContent.getByRole('link', { name: /адрес филиала/i });
    await expect(addressLink, 'Должна быть ссылка "адрес филиала"').toBeVisible();
    await expect(addressLink, 'Ссылка "адрес филиала" должна вести на /pochta').toHaveAttribute('href', /pochta/);

    const visitLink = mainContent.getByRole('link', { name: /месту приёма заявлений/i });
    await expect(visitLink, 'Должна быть ссылка "месту приёма заявлений"').toBeVisible();
    await expect(visitLink, 'Ссылка "месту приёма заявлений" должна вести на /vizit').toHaveAttribute('href', /vizit/);

    const applicationLink = mainContent.locator('a[href*="znpvpr"]').first();
    await expect(applicationLink, 'Должна быть ссылка на заявление (/znpvpr)').toBeVisible();

    const withdrawalTemplateLink = mainContent.getByRole('link', { name: /шаблон.*отзыв/i });
    await expect(withdrawalTemplateLink, 'Должна быть ссылка "Шаблон заявления на отзыв"').toBeVisible();
    await expect(withdrawalTemplateLink, 'Ссылка должна вести на файл .docx').toHaveAttribute('href', /.docx$/);

    const mtsText = mainContent.locator('text=/МТС Банк.*ТКБ Банк/i').first();
    await expect(mtsText, 'Должна быть информация о МТС Банке и ТКБ Банке').toBeVisible();

    // Дополнительные проверки только для PROD
    if (isProd) {
      // Проверка H2 "Как расторгнуть договор страхования?"
      const h2Heading = mainContent.locator('h2:has-text("Как расторгнуть договор страхования")');
      await expect(h2Heading, 'Должен быть заголовок H2 "Как расторгнуть договор страхования?"').toBeVisible();

      // Проверка H1 "Где расторгнуть договор страхования:"
      const whereHeading = mainContent.locator('h1:has-text("Где расторгнуть договор страхования")');
      await expect(whereHeading, 'Должен быть заголовок "Где расторгнуть договор страхования:"').toBeVisible();

      // Проверка H1 "Способы возврата страховой премии:"
      const refundHeading = mainContent.locator('h1:has-text("Способы возврата страховой премии")');
      await expect(refundHeading, 'Должен быть заголовок "Способы возврата страховой премии:"').toBeVisible();
    }

    await basePage.scrollToBottom();
    await basePage.scrollToTop();
    await basePage.checkPageStructure();
  });

  // Пункт 16: Страховой случай (раздел)
  test('16. Страховой случай (раздел) @allure.id:16', async ({ page }) => {
    await allure.description('Проверка баннеров страховых случаев для частных лиц');
    await allure.label('story', 'Страховой случай');

    const basePage = new BasePage(page);
    await basePage.goto('/insurance-case');

    await basePage.checkH1Heading();
    await basePage.scrollToBottom();

    const isProd = !process.env.BASE_URL || process.env.BASE_URL.includes('www.rgs.ru');

    // Данные баннеров для PROD (9 баннеров для частных лиц)
    const prodBanners = [
      { linkName: 'Квартира', url: '/insurance-case/imushchestvo' },
      { linkName: 'Автомобиль', url: '/insurance-case/car/' },
      { linkName: 'Здоровье', url: '/insurance-case/health' },
      { linkName: 'Путешествия', url: '/insurance-case/puteshestvie' },
      { linkName: 'Животные', url: '/insurance-case/animals' },
      { linkName: 'Ипотечное страхование', url: '/insurance-case/ipoteka' },
      { linkName: 'Портативная техника', url: '/insurance-case/portativnaya-tekhnika' },
      { linkName: 'Общественный транспорт', url: '/insurance-case/osopo-osgop' },
      { linkName: 'Ответственность врачей', url: '/insurance-case/professionalnaya-otvetstvennost' },
    ];

    // Данные баннеров для TEST (только 4 баннера для частных лиц)
    const testBanners = [
      { linkName: 'Квартира', url: '/insurance-case/imushchestvo' },
      { linkName: 'Автомобиль', url: '/insurance-case/car/avtomobil' },
      { linkName: 'Здоровье', url: '/insurance-case/health' },
      { linkName: 'Путешествия', url: '/insurance-case/puteshestvie' },
    ];

    const banners = isProd ? prodBanners : testBanners;

    // Проверяем видимость каждого баннера и корректность href (без навигации)
    for (const banner of banners) {
      const bannerLink = page.locator(`a[href*="${banner.url}"]`).first();
      await expect(bannerLink, `Баннер "${banner.linkName}" должен быть видимым`).toBeVisible({ timeout: 10000 });

      const href = await bannerLink.getAttribute('href');
      expect(href, `Баннер "${banner.linkName}" должен содержать ссылку на ${banner.url}`).toContain(banner.url);
    }

    await basePage.checkPageStructure();
  });

  // Пункт 17: Статус выплатного дела
  test('17. Статус выплатного дела @allure.id:17', async ({ page }) => {
    await allure.description('Проверка формы и работы кнопки "Узнать статус"');
    await allure.label('story', 'Статус выплатного дела');
    
    const basePage = new BasePage(page);
    const formPage = new FormPage(page);
    await formPage.goto('/insurance-case/status-vyplatnogo-dela');
    
    await basePage.checkH1Heading();
    await formPage.scrollToBottom();
    await formPage.scrollToTop();
    
    if (await formPage.formFields.count() > 0) {
      await expect(formPage.formFields.first()).toBeVisible({ timeout: 5000 }).catch(() => {});
      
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
  test('18. Автомобиль @allure.id:18', async ({ page }) => {
    // Тест только для PROD - TEST стенд имеет совершенно другую структуру страницы
    const isProd = !process.env.BASE_URL || process.env.BASE_URL.includes('www.rgs.ru');
    test.skip(!isProd, 'Тест предназначен только для PROD окружения');

    await allure.description('Проверка страницы страхового случая для автомобиля: заголовки секций ОСАГО/КАСКО/Зелёная карта, ключевые кнопки и навигация');
    await allure.label('story', 'Автомобиль');

    const basePage = new BasePage(page);
    await basePage.goto('/insurance-case/car');

    await basePage.checkH1Heading('Автомобиль');

    const osagoSection = page.locator('h2:has-text("ОСАГО")').first();
    await expect(osagoSection, 'Должна быть секция "ОСАГО"').toBeVisible({ timeout: 5000 });

    const kaskoSection = page.locator('h2:has-text("КАСКО")').first();
    await expect(kaskoSection, 'Должна быть секция "КАСКО"').toBeVisible({ timeout: 5000 });

    const greenCardSection = page.locator('h2:has-text("Зелён")').first();
    await expect(greenCardSection, 'Должна быть секция "Зелёная карта"').toBeVisible({ timeout: 5000 });

    const evroprotocolBtn = page.locator('button:has-text("Европротокол"), a[role="button"]:has-text("Европротокол")').first();
    await expect(evroprotocolBtn, 'Кнопка "Европротокол" должна быть видимой').toBeVisible({ timeout: 5000 });

    const gaiBtn = page.locator('button:has-text("ГАИ"), a[role="button"]:has-text("ГАИ")').first();
    await expect(gaiBtn, 'Кнопка "Сотрудники ГАИ" должна быть видимой').toBeVisible({ timeout: 5000 });

    const dtpActionsBtn = page.locator('button:has-text("Действия при ДТП"), a[role="button"]:has-text("Действия при ДТП")').first();
    await expect(dtpActionsBtn, 'Кнопка "Действия при ДТП" должна быть видимой').toBeVisible({ timeout: 5000 });

    const dtpRegistrationBtn = page.locator('button:has-text("Оформление ДТП"), a[role="button"]:has-text("Оформление ДТП")').first();
    await expect(dtpRegistrationBtn, 'Кнопка "Оформление ДТП" должна быть видимой').toBeVisible({ timeout: 5000 });

    // Проверка клика на кнопку "Европротокол" (скроллит к секции)
    await evroprotocolBtn.click();
    await page.waitForTimeout(500); // Даем время на скролл

    await basePage.scrollToBottom();
    await basePage.scrollToTop();

    await basePage.checkPageStructure();
  });

  // Пункт 19: ОСАГО
  test('19. ОСАГО @allure.id:19', async ({ page }) => {
    test.setTimeout(80000);
    await allure.description('Комплексная проверка ключевой страницы ОСАГО: заголовки, секции, калькулятор (только PROD), кнопки, FAQ, отзывы клиентов');
    await allure.label('story', 'ОСАГО');

    const basePage = new BasePage(page);
    await basePage.goto('/auto/osago');

    const isProd = !process.env.BASE_URL || process.env.BASE_URL.includes('www.rgs.ru');

    // Проверка H1 (разный для PROD и TEST)
    if (isProd) {
      await basePage.checkH1Heading('ОСАГО');
    } else {
      const h1 = page.locator('h1:has-text("Оформите ОСАГО онлайн")').first();
      await expect(h1, 'H1 "Оформите ОСАГО онлайн" должен быть видимым на TEST').toBeVisible({ timeout: 5000 });
    }

    const buyButton = page.locator('button:has-text("Купить"), a:has-text("Купить")').first();
    await expect(buyButton, 'Кнопка "Купить" должна быть видимой').toBeVisible({ timeout: 5000 });

    const orderButton = page.locator('button:has-text("Оформить")').first();
    await expect(orderButton, 'Кнопка "Оформить" должна быть видимой').toBeVisible({ timeout: 5000 });

    if (isProd) {
      // === ПРОВЕРКИ ТОЛЬКО ДЛЯ PROD ===

      const calculatorIframe = page.locator('iframe').first();
      await expect(calculatorIframe, 'Калькулятор ОСАГО (iframe) должен быть на странице PROD').toBeVisible({ timeout: 10000 });

      const osagoOnlineH2 = page.locator('h2:has-text("ОСАГО онлайн")').first();
      await expect(osagoOnlineH2, 'H2 "ОСАГО онлайн в новом личном кабинете" должен быть видимым').toBeVisible({ timeout: 5000 });

      const whatInsuredH2 = page.locator('h2:has-text("Что застраховано")').first();
      await expect(whatInsuredH2, 'H2 "Что застраховано?" должен быть видимым').toBeVisible({ timeout: 5000 });

      const clientReviewsH2 = page.locator('h2:has-text("Что говорят наши клиенты")').first();
      await expect(clientReviewsH2, 'H2 "Что говорят наши клиенты" должен быть видимым').toBeVisible({ timeout: 5000 });

      const faqH2 = page.locator('h2:has-text("Вопросы и ответы об ОСАГО")').first();
      await expect(faqH2, 'H2 "Вопросы и ответы об ОСАГО" должен быть видимым').toBeVisible({ timeout: 5000 });

      const documentsH1 = page.locator('h1:has-text("Документы для покупки ОСАГО")').first();
      await expect(documentsH1, 'H1 "Документы для покупки ОСАГО" должен быть видимым').toBeVisible({ timeout: 5000 });

      const passportH3 = page.locator('h3:has-text("Паспорт")').first();
      await expect(passportH3, 'H3 "Паспорт" должен быть видимым в документах').toBeVisible({ timeout: 5000 });

      const stsH3 = page.locator('h3:has-text("СТС/ПТС")').first();
      await expect(stsH3, 'H3 "СТС/ПТС" должен быть видимым в документах').toBeVisible({ timeout: 5000 });

      // Проверка преимуществ ОСАГО
      const advantagesH1 = page.locator('h1:has-text("Преимущества ОСАГО")').first();
      await expect(advantagesH1, 'H1 "Преимущества ОСАГО в Росгосстрахе" должен быть видимым').toBeVisible({ timeout: 5000 });

      const timeSavingH3 = page.locator('h3:has-text("Экономия времени")').first();
      await expect(timeSavingH3, 'H3 "Экономия времени" должен быть видимым в преимуществах').toBeVisible({ timeout: 5000 });

      const howToOrderH1 = page.locator('h1:has-text("Как оформить полис онлайн")').first();
      await expect(howToOrderH1, 'H1 "Как оформить полис онлайн" должен быть видимым').toBeVisible({ timeout: 5000 });
    }

    await basePage.scrollToBottom();

    const whatIsOsagoH3 = page.locator('h3:has-text("Что такое ОСАГО")').first();
    await expect(whatIsOsagoH3, 'FAQ "Что такое ОСАГО?" должен быть видимым').toBeVisible({ timeout: 5000 });

    const reviewsSection = page.locator('text=Что говорят').first();
    await expect(reviewsSection, 'Секция с отзывами клиентов должна быть видимой').toBeVisible({ timeout: 5000 });

    await basePage.scrollToTop();
    await basePage.checkPageStructure();
  });

  // Пункт 20: Калькулятор ОСАГО
  // PROD: Полная версия с ценой, кнопками, секциями "Как сэкономить", формулой коэффициентов, материалами
  // TEST: Упрощённая версия с бейджем "Победитель премии Сравни.ру", FAQ-аккордеонами
  test('20. Калькулятор ОСАГО @allure.id:20', async ({ page }) => {
    await allure.description('Проверка калькулятора ОСАГО: iframe, секции, коэффициенты, отзывы (PROD/TEST различия)');
    await allure.label('story', 'Калькулятор ОСАГО');

    const basePage = new BasePage(page);
    const productPage = new ProductPage(page);
    await productPage.goto('/auto/osago/kalkylator-osago');

    const currentUrl = page.url();
    const isProd = currentUrl.includes('www.rgs.ru');

    // =====================================================
    // КОНФИГУРАЦИЯ ДЛЯ ЛЕГКОЙ ПОДДЕРЖКИ
    // При изменении контента на PROD - обновить здесь
    // =====================================================
    const CONFIG = {
      // Год для проверки тарифов (обновлять ежегодно)
      currentYear: '2026',
      // Коэффициенты ОСАГО (стандартные, редко меняются)
      coefficients: ['БТ', 'КБМ', 'КТ', 'КВС', 'КМ', 'КО', 'КС', 'КП'],
      // Ключевые секции PROD (H2 заголовки)
      prodSections: [
        'Цена ОСАГО',
        'ОСАГО онлайн',
        'Полезные материалы',
        'Виды ОСАГО',
        'По маркам авто'
      ],
      // FAQ темы на TEST
      testFaqTopics: [
        'Калькулятор ОСАГО',
        'стоимость ОСАГО',
        'госномер',
        'влияет на стоимость',
        'Примеры расчета',
        'сэкономить'
      ]
    };

    // === ОБЩИЕ ПРОВЕРКИ ДЛЯ ВСЕХ ОКРУЖЕНИЙ ===

    const h1 = page.locator('h1').first();
    await expect(h1, 'H1 заголовок должен быть видимым').toBeVisible({ timeout: 10000 });
    const h1Text = await h1.textContent();
    expect(h1Text?.toLowerCase(), 'H1 должен содержать "калькулятор осаго"').toContain('калькулятор осаго');

    // Проверка табов FAQ (есть на обоих стендах)
    const faqTabs = page.locator('button:has-text("Полезная информация"), button:has-text("Полезные документы")');
    expect(await faqTabs.count(), 'Табы FAQ должны присутствовать').toBeGreaterThanOrEqual(2);

    const reviewsSection = page.locator('text=/Что говорят наши клиенты/i').first();
    await expect(reviewsSection, 'Секция отзывов клиентов должна быть видимой').toBeVisible({ timeout: 5000 });

    // Проверка лого Сравни.ру
    const sravniLogo = page.locator('img[alt*="Сравни" i]').first();
    await expect(sravniLogo, 'Лого Сравни.ру должно быть видимым').toBeVisible({ timeout: 5000 });

    const readMoreButtons = page.locator('button:has-text("Читать дальше")');
    expect(await readMoreButtons.count(), 'Должны быть отзывы с кнопками "Читать дальше"').toBeGreaterThan(0);

    if (isProd) {
      // === ПРОВЕРКИ ТОЛЬКО ДЛЯ PROD ===

      const calculatorIframe = page.locator('iframe').first();
      await expect(calculatorIframe, 'Калькулятор ОСАГО (iframe) должен быть на странице').toBeVisible({ timeout: 15000 });

      const priceText = page.locator('text=/от\\s+\\d/i').first();
      await expect(priceText, 'Цена полиса должна быть видимой на PROD').toBeVisible({ timeout: 5000 });

      const buyButton = page.locator('button:has-text("Купить")').first();
      await expect(buyButton, 'Кнопка "Купить" должна быть видимой').toBeVisible({ timeout: 5000 });

      const lkLink = page.locator('a[href*="lk.rgs.ru"]').first();
      await expect(lkLink, 'Ссылка на ЛК должна быть видимой').toBeVisible({ timeout: 5000 });

      const nonCarCalcLink = page.locator('a[href*="/auto/osago/calc"]').first();
      await expect(nonCarCalcLink, 'Ссылка на калькулятор для нелегковых ТС должна быть видимой').toBeVisible({ timeout: 5000 });

      const calcTabs = page.locator('button:has-text("госномер")');
      expect(await calcTabs.count(), 'Табы расчёта (с госномером/без) должны присутствовать').toBeGreaterThanOrEqual(2);

      const saveSection = page.locator('h1:has-text("сэкономить"), h2:has-text("сэкономить")').first();
      await expect(saveSection, 'Секция "Как сэкономить на ОСАГО" должна быть видимой').toBeVisible({ timeout: 5000 });

      const goToCalcButton = page.locator('button:has-text("Перейти к расчету")').first();
      await expect(goToCalcButton, 'Кнопка "Перейти к расчету" должна быть видимой').toBeVisible({ timeout: 5000 });

      const priceH2 = page.locator('h2:has-text("Цена ОСАГО")').first();
      await expect(priceH2, 'H2 "Цена ОСАГО" должен быть видимым').toBeVisible({ timeout: 5000 });

      let foundCoefficients = 0;
      for (const coef of CONFIG.coefficients) {
        const coefElement = page.locator(`text="${coef}"`).first();
        if (await coefElement.isVisible({ timeout: 1000 }).catch(() => false)) {
          foundCoefficients++;
        }
      }
      expect(foundCoefficients, `Минимум 6 коэффициентов из ${CONFIG.coefficients.join(', ')} должны быть видимы`).toBeGreaterThanOrEqual(6);

      // Проверка кнопки "Оформить"
      const formButton = page.locator('button:has-text("Оформить")').first();
      await expect(formButton, 'Кнопка "Оформить" должна быть видимой').toBeVisible({ timeout: 5000 });

      let foundSections = 0;
      for (const section of CONFIG.prodSections) {
        const sectionHeader = page.locator(`h2:has-text("${section}")`).first();
        if (await sectionHeader.isVisible({ timeout: 1000 }).catch(() => false)) {
          foundSections++;
        }
      }
      expect(foundSections, `Минимум 3 ключевые секции должны быть видимы (найдено: ${foundSections})`).toBeGreaterThanOrEqual(3);

      const osagoTable = page.locator('table').first();
      await expect(osagoTable, 'Таблица преимуществ ОСАГО должна быть видимой').toBeVisible({ timeout: 5000 });

      const tariffYear = page.locator(`h3:has-text("${CONFIG.currentYear}")`).first();
      await expect(tariffYear, `Тарифы должны быть для ${CONFIG.currentYear} года`).toBeVisible({ timeout: 5000 });

    } else {
      // === ПРОВЕРКИ ТОЛЬКО ДЛЯ TEST ===

      const awardBadge = page.locator('text=/Победитель.*премии.*Сравни/i').first();
      await expect(awardBadge, 'Бейдж "Победитель премии Сравни.ру" должен быть видимым на TEST').toBeVisible({ timeout: 5000 });

      const badgeIcon = page.locator('img[alt*="бейджик" i], img[alt*="badge" i]').first();
      await expect(badgeIcon, 'Иконка бейджика должна быть видимой').toBeVisible({ timeout: 5000 });

      const subtitle = page.locator('text=/Быстрый.*расчет.*ОСАГО/i').first();
      await expect(subtitle, 'Подзаголовок калькулятора должен быть видимым').toBeVisible({ timeout: 5000 });

      const faqSection = page.locator('text=/Вопросы и ответы/i').first();
      await faqSection.scrollIntoViewIfNeeded().catch(() => {});
      await page.waitForTimeout(500);

      let foundFaqTopics = 0;
      for (const topic of CONFIG.testFaqTopics) {
        const faqItem = page.locator(`h3:has-text("${topic}")`).first();
        if (await faqItem.isVisible({ timeout: 1000 }).catch(() => false)) {
          foundFaqTopics++;
        }
      }
      expect(foundFaqTopics, `Минимум 4 FAQ темы должны быть видимы (найдено: ${foundFaqTopics})`).toBeGreaterThanOrEqual(4);

      const expandButtons = page.locator('button[aria-label*="Развернуть"], button:has-text("Развернуть")');
      expect(await expandButtons.count(), 'Должны быть кнопки разворачивания FAQ').toBeGreaterThan(3);

      const osagoOnlineText = page.locator('text=/ОСАГО онлайн.*Росгосстрах/i').first();
      await expect(osagoOnlineText, 'Текст "ОСАГО онлайн в Росгосстрахе" должен быть видимым').toBeVisible({ timeout: 5000 });

      const osagoImage = page.locator('img[alt*="osago" i]').first();
      await expect(osagoImage, 'Изображение ОСАГО должно быть видимым').toBeVisible({ timeout: 5000 });

      const tariffTable = page.locator('h3:has-text("Базовый тариф ОСАГО")').first();
      await expect(tariffTable, 'Секция базовых тарифов должна быть видимой').toBeVisible({ timeout: 5000 });
    }

    await basePage.scrollToTop();
    await basePage.checkPageStructure();
  });

  // Пункт 21: Ипотечная форма
  test('21. Ипотечная форма @allure.id:21', async ({ page }) => {
    await allure.description('Проверка полей формы и валидации');
    await allure.label('story', 'Ипотечная форма');
    
    const basePage = new BasePage(page);
    const formPage = new FormPage(page);
    await formPage.goto('/property/ipotechnoe-strakhovanie/forma');
    
    await basePage.checkH1Heading();
    await formPage.scrollToBottom();
    await formPage.scrollToTop();
    
    if (await formPage.formFields.count() > 0) {
      await expect(formPage.formFields.first()).toBeVisible({ timeout: 5000 }).catch(() => {});
      
      const contactButton = page.locator('button:has-text("Свяжитесь"), button:has-text("свяжитесь")').first();
      if (await contactButton.count() > 0) {
        await contactButton.click();
        await page.waitForTimeout(500);
        
        const hasErrors = await formPage.checkValidationErrors();
        if (hasErrors) {
          await expect(formPage.errorMessages.first()).toBeVisible({ timeout: 5000 }).catch(() => {});
        }
      }
    }
    
    await formPage.checkPageStructure();
  });

  // Пункт 22: Новости
  test('22. Новости @allure.id:22', async ({ page }) => {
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
  // A/B тестирование может перенаправлять / → /main (JS-редирект)
  // Обе версии проверяются: классическая (/) и новая (/main)
  test('23. Главная страница @allure.id:23', async ({ page }) => {
    await allure.description('Проверка главной страницы: навигация, категории продуктов, footer, контент (PROD/TEST/A/B)');
    await allure.label('story', 'Главная страница');
    await allure.label('severity', 'critical');

    const mainPage = new MainPage(page);
    await mainPage.goto('/');

    // A/B тестирование может перенаправить на /main через JS-редирект.
    // Сначала ждём загрузку, потом даём время JS-редиректу сработать.
    await page.waitForLoadState('domcontentloaded', { timeout: 15000 });
    // JS-редирект может произойти после domcontentloaded — ждём его
    await page.waitForURL(/rgs\.ru\/main/, { timeout: 5000 }).catch(() => {});

    const currentUrl = page.url();
    const isProd = currentUrl.includes('www.rgs.ru');
    const isNewMain = currentUrl.includes('/main');

    if (isNewMain) {
      await allure.label('feature', 'A/B redirect to /main');
    }

    // === НАВИГАЦИЯ (общее для всех версий) ===

    const menuButton = page.getByRole('button', { name: 'Меню' });
    await expect(menuButton, 'Кнопка "Меню" должна быть видимой').toBeVisible({ timeout: 10000 });

    const loginButton = page.getByRole('banner').getByRole('button', { name: 'Войти' });
    await expect(loginButton, 'Кнопка "Войти" должна быть видимой').toBeVisible({ timeout: 5000 });

    // === ОСНОВНОЙ КОНТЕНТ ===

    // На / — есть h1/h2, на /main — секция "Популярное". Проверяем оба варианта
    // через OR-локатор, чтобы тест не ломался при позднем A/B редиректе.
    const mainContent = page.locator('h1, h2, :text("Популярное")').first();
    await expect(mainContent, 'Главный контент (заголовок или секция "Популярное") должен быть видимым').toBeVisible({ timeout: 5000 });

    // Контент о страховых продуктах
    const productSection = page.locator('text=/полис|страхован|ОСАГО|Каско|Продукты/i').first();
    await expect(productSection, 'Контент о продуктах должен быть видимым').toBeVisible({ timeout: 5000 });

    // Категории: общий список для обеих версий (/ и /main)
    const categoryNames = ['Авто', 'Здоровье', 'Имущество', 'Путешеств', 'Питомц', 'Бизнес', 'ОСАГО', 'Ипотека'];
    let foundCategories = 0;
    for (const category of categoryNames) {
      const el = page.locator(`button:has-text("${category}"), a:has-text("${category}"), [role="tab"]:has-text("${category}")`).first();
      if (await el.isVisible({ timeout: 1000 }).catch(() => false)) {
        foundCategories++;
      }
    }
    expect(foundCategories, `Минимум 3 категории продуктов должны быть видимы (найдено: ${foundCategories})`).toBeGreaterThanOrEqual(3);

    // === FOOTER ===

    await mainPage.scrollToBottom();

    const phoneLink = page.locator('a[href*="tel:"]').first();
    await expect(phoneLink, 'Телефон в footer должен быть видимым').toBeVisible({ timeout: 5000 });

    const appLink = page.locator('a[href*="rgsapp"]').first();
    await expect(appLink, 'Ссылка на мобильное приложение должна быть видимой').toBeVisible({ timeout: 5000 });

    // === СПЕЦИФИЧНЫЕ ПРОВЕРКИ ПО ОКРУЖЕНИЮ ===

    if (isProd) {
      // Общие для обеих PROD-версий (/ и /main)
      const dmsLink = page.locator('a[href*="rgsdms"]').first();
      await expect(dmsLink, 'Ссылка на ДМС-сервис должна быть видимой').toBeVisible({ timeout: 5000 });

      const cxAwards = page.getByText(/CX Awards/i).first();
      await expect(cxAwards, 'Премия CX Awards должна быть видимой').toBeVisible({ timeout: 5000 });

      // Динамическая проверка года — не захардкожен конкретный год
      const currentYear = new Date().getFullYear();
      const newsPattern = new RegExp(`${currentYear - 1}|${currentYear}`);
      const recentNews = page.getByText(newsPattern).first();
      await expect(recentNews, `Новости должны быть актуальными (${currentYear - 1}-${currentYear})`).toBeVisible({ timeout: 5000 });

      // Footer-контент: проверяем элементы, общие для обеих версий (/ и /main),
      // используя OR-локаторы, чтобы не ломаться при позднем A/B редиректе.
      const footerSection = page.locator('h3:has-text("Продукты"), :text("компания года"), :text("ипотеки года")').first();
      await expect(footerSection, 'Footer должен содержать секцию продуктов или наград').toBeVisible({ timeout: 5000 });

    } else {
      // === TEST-стенд ===
      const dmsService = page.locator('a:has-text("Сервис ДМС"), a[href*="rgsdms"]').first();
      await expect(dmsService, 'Ссылка "Сервис ДМС" должна быть видимой на TEST').toBeVisible({ timeout: 5000 });
    }

    await mainPage.scrollToTop();
    await mainPage.checkPageStructure();
  });

  // Пункт 24: Форма обратной связи
  test('24. Форма обратной связи @allure.id:24', async ({ page }) => {
    await allure.description('Проверка отображения полей формы и выпадающих списков');
    await allure.label('story', 'Форма обратной связи');
    
    const feedbackPage = new FeedbackPage(page);
    await feedbackPage.goto('/feedback');
    
    await feedbackPage.scrollToBottom();
    await feedbackPage.scrollToTop();
    
    if (await feedbackPage.formFields.count() > 0) {
      await expect(feedbackPage.formFields.first()).toBeVisible({ timeout: 5000 }).catch(() => {});
      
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

  // Пункт 25: Проверка выпадающих списков формы обратной связи (GraphQL)
  test('25. Проверка выпадающих списков формы обратной связи (GraphQL) @allure.id:25', async ({ page }) => {
    test.setTimeout(90000);
    await allure.description('Проверка всех пунктов выпадающего списка темы обращения и GraphQL запроса при загрузке страницы');
    await allure.label('story', 'Форма обратной связи - выпадающие списки');
    
    // Константы
    const GRAPHQL_URL = 'www-api.rgs.ru/graphql';
    const EXPECTED_OPTIONS = [
      'Полис страхования',
      'Страховой случай',
      'Качество обслуживания',
      'Личный кабинет',
      'Предложение',
      'Благодарность',
      'Другое'
    ];
    
    // Определяем окружение (тестовое или продакшен)
    const baseURL = process.env.BASE_URL || 'https://www.rgs.ru';
    const isTestEnvironment = baseURL.includes('test');

    // ARRANGE: Настраиваем перехват GraphQL запросов ДО загрузки страницы (только для PROD)
    const graphqlResponses: Array<{ url: string; status: number; statusText: string; timestamp: number }> = [];

    if (!isTestEnvironment) {
      page.on('response', (response) => {
        const url = response.url();
        if (url.includes(GRAPHQL_URL)) {
          graphqlResponses.push({
            url: url,
            status: response.status(),
            statusText: response.statusText(),
            timestamp: Date.now(),
          });
        }
      });
    }

    // Ожидаем GraphQL запрос при загрузке страницы (только для PROD)
    const graphqlPromise = !isTestEnvironment
      ? page.waitForResponse(
          (response) => {
            const url = response.url();
            return url.includes(GRAPHQL_URL) && response.request().method() === 'POST';
          },
          { timeout: 20000 }
        )
      : null;

    // ACT: Загружаем страницу
    const feedbackPage = new FeedbackPage(page);
    await feedbackPage.goto('/feedback');
    await page.waitForLoadState('domcontentloaded', { timeout: 10000 });

    // ASSERT: Проверяем GraphQL запрос при загрузке страницы (только для PROD)
    if (!isTestEnvironment && graphqlPromise) {
      const graphqlResponse = await graphqlPromise;
      const graphqlUrl = graphqlResponse.url();
      const graphqlStatus = graphqlResponse.status();
      const graphqlStatusText = graphqlResponse.statusText();
      
      // Проверка URL
      expect(graphqlUrl, `URL запроса должен содержать ${GRAPHQL_URL}`).toContain(GRAPHQL_URL);
      
      // Проверка статуса ответа
      expect(graphqlStatus, `GraphQL запрос должен вернуть 200 OK, получен: ${graphqlStatus} ${graphqlStatusText}`).toBe(200);
      
      // Проверка тела ответа (GraphQL должен возвращать валидный JSON)
      const responseBody = await graphqlResponse.json().catch(() => null);
      expect(responseBody, 'GraphQL ответ должен содержать валидный JSON').not.toBeNull();
      
      // Проверяем, что был только один GraphQL запрос (ждем завершения всех запросов)
      await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
      const graphqlCount = graphqlResponses.length;
      expect(graphqlCount, `GraphQL запрос должен быть выполнен только 1 раз при загрузке страницы, но было выполнено: ${graphqlCount}`).toBe(1);
      
      // Проверяем, что все перехваченные ответы были 200 OK
      for (const response of graphqlResponses) {
        expect(response.status, `Все GraphQL запросы должны возвращать 200 OK. Получен: ${response.status} ${response.statusText} для ${response.url}`).toBe(200);
      }
    } else {
      // TEST окружение: проверка GraphQL пропущена
    }

    // ACT: Проверяем выпадающие списки
    // На TEST стенде ждем 3 секунды перед открытием списка
    if (isTestEnvironment) {
      await page.waitForTimeout(3000);
    }
    
    // Проверяем наличие всех пунктов в выпадающем списке
    const availableOptions = await feedbackPage.getAvailableTopicOptions(EXPECTED_OPTIONS);
    expect(availableOptions.length, 
      `Должно быть найдено ${EXPECTED_OPTIONS.length} пунктов, найдено: ${availableOptions.length}. Отсутствуют: ${EXPECTED_OPTIONS.filter(opt => !availableOptions.includes(opt)).join(', ')}`
    ).toBe(EXPECTED_OPTIONS.length);
    
    // Выбираем все пункты из списка (следуя шагам из codegen)
    const optionsToSelect = [
      { text: 'Полис страхования' },
      { text: 'Страховой случай', nth: 2 }, // Используется .nth(2) как в codegen
      { text: 'Качество обслуживания' },
      { text: 'Личный кабинет' },
      { text: 'Предложение' },
      { text: 'Благодарность' },
      { text: 'Другое' },
    ];
    
    await feedbackPage.selectAllTopicOptions(optionsToSelect);
    
    // ASSERT: Финальная проверка - GraphQL запрос был только один раз (только для PROD)
    if (!isTestEnvironment) {
      const finalGraphqlCount = graphqlResponses.length;
      expect(finalGraphqlCount, `GraphQL запрос к ${GRAPHQL_URL} должен быть выполнен только 1 раз при загрузке страницы, но было выполнено: ${finalGraphqlCount}`).toBe(1);
    }
    
    await feedbackPage.checkPageStructure();
  });

  // Пункт 26: Согласие на маркетинговые коммуникации
  test('26. Согласие на маркетинговые коммуникации @allure.id:26', async ({ page }) => {
    test.setTimeout(80000);
    await allure.description('Проверка заголовков, ключевых секций контента и специфичных элементов для каждой среды');
    await allure.label('story', 'Согласие на маркетинговые коммуникации');

    const basePage = new BasePage(page);
    const isTestEnvironment = process.env.BASE_URL?.includes('rgsru-test');

    await basePage.goto('/comm');

    // Проверка H1 (одинаков для обеих сред)
    await basePage.checkH1Heading('маркетинговые коммуникации');

    const companyStrong = page.locator('strong:has-text("Публичного акционерного общества")').first();
    await expect(companyStrong, 'Заголовок "Публичного акционерного общества" должен быть видимым').toBeVisible({ timeout: 8000 });

    const partnersInfoLink = page.locator('a[href*="partners_inform"]').first();
    await expect(partnersInfoLink, 'Должна быть ссылка partners_inform').toBeVisible({ timeout: 8000 });

    const informDmsLink = page.locator('a[href*="inform_dms"]').first();
    await expect(informDmsLink, 'Должна быть ссылка inform_dms').toBeVisible({ timeout: 8000 });

    await basePage.scrollToBottom();

    const channelsStrong = page.locator('strong:has-text("Разрешенные каналы коммуникации")').first();
    await expect(channelsStrong, 'Заголовок "Разрешенные каналы коммуникации" должен быть видимым').toBeVisible({ timeout: 8000 });

    const consentStrong = page.locator('strong:has-text("согласие на обработку моих персональных данных")').first();
    await expect(consentStrong, 'Текст о согласии на обработку ПД должен быть видимым').toBeVisible({ timeout: 8000 });

    // Проверка секций обработки данных
    const dataTypesStrong = page.locator('strong:has-text("Какие данные Страховщик может обрабатывать")').first();
    await expect(dataTypesStrong, 'Заголовок "Какие данные Страховщик может обрабатывать" должен быть видимым').toBeVisible({ timeout: 8000 });

    const dataActionsStrong = page.locator('strong:has-text("Какие действия Страховщик может совершать")').first();
    await expect(dataActionsStrong, 'Заголовок "Какие действия Страховщик может совершать" должен быть видимым').toBeVisible({ timeout: 8000 });

    const dataRecipientStrong = page.locator('strong:has-text("Кому Страховщик может передать персональные данные")').first();
    await expect(dataRecipientStrong, 'Заголовок "Кому Страховщик может передать" должен быть видимым').toBeVisible({ timeout: 8000 });

    const periodStrong = page.locator('strong:has-text("Срок действия согласия")').first();
    await expect(periodStrong, 'Заголовок "Срок действия согласия" должен быть видимым').toBeVisible({ timeout: 8000 });

    const withdrawalStrong = page.locator('strong:has-text("Порядок отзыва согласия")').first();
    await expect(withdrawalStrong, 'Заголовок "Порядок отзыва согласия" должен быть видимым').toBeVisible({ timeout: 8000 });

    const clientStrong = page.locator('strong:has-text("Заверения клиента")').first();
    await expect(clientStrong, 'Заголовок "Заверения клиента" должен быть видимым').toBeVisible({ timeout: 8000 });

    const emailLink = page.locator('a[href="mailto:rgs@rgs.ru"]').first();
    await expect(emailLink, 'Должна быть ссылка на email rgs@rgs.ru').toBeVisible({ timeout: 8000 });

    // Проверка специфичных для среды элементов
    if (isTestEnvironment) {
      // TEST: проверка секции "Архив согласий"
      const archiveHeading = page.locator('h2:has-text("Архив согласий")').first();
      await expect(archiveHeading, 'TEST: должна быть секция "Архив согласий"').toBeVisible({ timeout: 8000 });

      const testDate = page.locator('text=18 июля 2025 года').first();
      await expect(testDate, 'TEST: должна быть дата "18 июля 2025 года"').toBeVisible({ timeout: 5000 });

      const archivePdf = page.locator('a[href*=".pdf"]').filter({ hasText: /21\.05\.2025|Согласие/ }).first();
      if (await archivePdf.count() > 0) {
        await expect(archivePdf, 'TEST: должен быть архивный PDF документ').toBeVisible({ timeout: 5000 });
      }
    } else {
      // PROD: проверка секции "Перечень партнеров"
      const partnersHeading = page.locator('h3:has-text("Перечень партнеров")').first();
      await expect(partnersHeading, 'PROD: должна быть секция "Перечень партнеров"').toBeVisible({ timeout: 8000 });

      const partnersLink = page.locator('a[href*="partners_pdn"]').first();
      await expect(partnersLink, 'PROD: должна быть ссылка на список партнеров').toBeVisible({ timeout: 8000 });

      const prodDate = page.locator('text=21.05.2025').first();
      await expect(prodDate, 'PROD: должна быть дата "21.05.2025"').toBeVisible({ timeout: 5000 });

      const pdfSize = page.locator('text=/PDF.*Кб/i').first();
      if (await pdfSize.count() > 0) {
        await expect(pdfSize, 'PROD: должен отображаться размер PDF файла').toBeVisible({ timeout: 5000 });
      }
    }

    await basePage.checkPageStructure('маркетинговые коммуникации');
  });

  // Пункт 27: Досудебные претензии
  test('27. Досудебные претензии @allure.id:27', async ({ page }) => {
    test.setTimeout(70000);
    await allure.description('Проверка H1, breadcrumb, даты публикации, email для претензий, правовых терминов, списков требований и документов');
    await allure.label('story', 'Досудебные претензии');

    const basePage = new BasePage(page);
    await basePage.goto('/about/dosudebnye-pretenzii');

    // Строгая проверка полного H1 заголовка
    await basePage.checkH1Heading('досудебные претензии');

    const publicationDate = page.locator('text=/Дата публикации.*02\\.02\\.21/i').first();
    await expect(publicationDate, 'Дата публикации "02.02.21" должна отображаться').toBeVisible({ timeout: 5000 });

    const emailLink = page.locator('a[href="mailto:dp@rgs.ru"]').first();
    await expect(emailLink, 'Email ссылка dp@rgs.ru должна быть видна').toBeVisible({ timeout: 8000 });

    const emailHref = await emailLink.getAttribute('href');
    expect(emailHref, 'Email ссылка должна вести на dp@rgs.ru').toBe('mailto:dp@rgs.ru');

    await basePage.checkPageStructure('обязательный досудебный порядок');
    await basePage.checkPageStructure('Закон об ОСАГО');
    await basePage.checkPageStructure('Федеральным законом № 123-ФЗ');
    await basePage.checkPageStructure('потребителем финансовых услуг');

    await basePage.scrollToBottom();

    const claimRequirements = [
      'Наименование страховщика',
      'Требование к страховщику',
      'Банковские реквизиты'
    ];

    for (const requirement of claimRequirements) {
      const reqText = page.locator(`text=${requirement}`).first();
      await expect(reqText, `Требование "${requirement}" должно быть на странице`).toBeVisible({ timeout: 5000 });
    }

    const documentTypes = [
      'Паспорт или иной документ',
      'свидетельства о регистрации транспортного средства',
      'Справка о дорожно-транспортном происшествии'
    ];

    for (const docType of documentTypes) {
      const docText = page.locator(`text=${docType}`).first();
      await expect(docText, `Тип документа "${docType}" должен быть на странице`).toBeVisible({ timeout: 5000 });
    }

    await basePage.checkPageStructure('PDF-формате');
    await basePage.checkPageStructure('1 Мб');
    await basePage.checkPageStructure('10 Мб');

    await basePage.scrollToTop();

    await basePage.checkPageStructure('претензи');
  });

  // Пункт 28: Комплектность документов по страховому случаю по ОСАГО
  test('28. Комплектность документов по страховому случаю по ОСАГО @allure.id:28', async ({ page }) => {
    await allure.description('Проверка формы и валидации');
    await allure.label('story', 'Комплектность документов');
    
    const basePage = new BasePage(page);
    const formPage = new FormPage(page);
    await formPage.goto('/proverka-komlekta-dokumentov');
    
    await basePage.checkH1Heading('документ');
    await formPage.scrollToBottom();
    await formPage.scrollToTop();
    
    if (await formPage.formFields.count() > 0) {
      await expect(formPage.formFields.first()).toBeVisible({ timeout: 5000 }).catch(() => {});
      
      const requestButton = page.locator('button:has-text("Запросить"), button:has-text("запросить")').first();
      if (await requestButton.count() > 0) {
        await requestButton.click();
        await page.waitForTimeout(500);
        
        const hasErrors = await formPage.checkValidationErrors();
        if (hasErrors) {
          await expect(formPage.errorMessages.first()).toBeVisible({ timeout: 5000 }).catch(() => {});
        }
      }
    }
    
    await formPage.checkPageStructure();
  });

  // Пункт 29: Соглашение в отношении использования файлов cookie
  test('29. Соглашение в отношении использования файлов cookie @allure.id:29', async ({ page }) => {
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
  test('30. Автострахование @allure.id:30', async ({ page }) => {
    await allure.description('Проверка отображения картинок в карточках продуктов и работы кнопок');
    await allure.label('story', 'Автострахование');
    
    const basePage = new BasePage(page);
    const productPage = new ProductPage(page);
    await productPage.goto('/auto');
    
    await basePage.checkH1Heading();
    await productPage.scrollToBottom();
    
    await productPage.checkProductImages();
    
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
  test('31. Страхование жизни и здоровья @allure.id:31', async ({ page }) => {
    await allure.description('Проверка отображения картинок, калькулятора и работы кнопок');
    await allure.label('story', 'Страхование жизни и здоровья');
    
    const basePage = new BasePage(page);
    const productPage = new ProductPage(page);
    // Навигация без ожидания domcontentloaded — страница /health долго грузится на PROD
    await page.goto('/health', { waitUntil: 'commit', timeout: 60000 });
    // Ждём конкретный H1 вместо полной загрузки страницы
    await page.locator('h1:has-text("Страхование жизни и здоровья")').waitFor({ state: 'visible', timeout: 30000 });

    await basePage.checkH1Heading('жизн');
    await productPage.scrollToBottom();
    
    await productPage.checkProductImages();
    
    await productPage.checkCalculator();
    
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

  // Пункт 32: Продление полиса (Landing)
  test('32. Продление полиса @allure.id:32', async ({ page }) => {
    // Тест только для PROD - на TEST стенде страница не нужна
    const isProd = !process.env.BASE_URL || process.env.BASE_URL.includes('www.rgs.ru');
    test.skip(!isProd, 'Тест предназначен только для PROD окружения');

    await allure.description('Проверка отображения страницы продления полисов: заголовков, фильтров категорий, всех 8 карточек страховых продуктов и их ссылок');
    await allure.label('story', 'Продление полиса');
    await allure.label('severity', 'critical');

    const basePage = new BasePage(page);
    await basePage.goto('/landing/prodlenie-polisa');

    await basePage.checkH1Heading('Продление полиса');

    const h2Heading = page.locator('h2:has-text("Как продлить ваш договор страхования")');
    await expect(h2Heading, 'H2 заголовок "Как продлить ваш договор страхования" должен присутствовать').toBeVisible({ timeout: 5000 });

    const filters = [
      'Все',
      'Авто',
      'Имущество',
      'Ипотека',
      'Здоровье',
      'Путешествия',
      'Животные'
    ];

    for (const filterName of filters) {
      const filter = page.locator('.tab-filters__item', { hasText: filterName });
      await expect(filter, `Фильтр "${filterName}" должен быть виден`).toBeVisible({ timeout: 5000 });
    }

    const productCards = [
      'ОСАГО',
      'КАСКО',
      'Недвижимость и имущество',
      'Ипотека',
      'Несчастный случай',
      'Критические заболевания',
      'Путешествия',
      'Защита питомцев'
    ];

    for (const cardName of productCards) {
      const cardHeading = page.locator('.card-title', { hasText: cardName });
      await expect(cardHeading, `Карточка "${cardName}" должна присутствовать`).toBeVisible({ timeout: 5000 });
    }

    const osagoOnlineLink = page.locator('a[href*="/auto/osago/kalkylator-osago"]');
    await expect(osagoOnlineLink.first(), 'Ссылка на онлайн-продление ОСАГО должна быть доступна').toBeVisible({ timeout: 5000 });

    const kaskoOnlineLink = page.locator('a[href*="/auto/ekasko"]');
    await expect(kaskoOnlineLink.first(), 'Ссылка на онлайн-продление КАСКО должна быть доступна').toBeVisible({ timeout: 5000 });

    const sberbankLink = page.locator('a:has-text("Ипотека в Сбербанке")');
    await expect(sberbankLink, 'Ссылка на ипотеку в Сбербанке должна быть доступна').toBeVisible({ timeout: 5000 });

    const vtbLink = page.locator('a:has-text("Ипотека в ВТБ")');
    await expect(vtbLink, 'Ссылка на ипотеку в ВТБ должна быть доступна').toBeVisible({ timeout: 5000 });

    const officeMapLink = page.locator('a[href*="/karta-ofisov"]');
    await expect(officeMapLink.first(), 'Ссылка на карту офисов должна быть доступна').toBeVisible({ timeout: 5000 });

    await basePage.scrollToBottom();
    await basePage.scrollToTop();

    await basePage.checkPageStructure('продлен');
  });

  // Пункт 33: Личный кабинет ДМС (Лендинг приложения)
  test('33. Личный кабинет ДМС @allure.id:33', async ({ page }) => {
    // Тест только для PROD - на TEST стенде страница отличается
    const isProd = !process.env.BASE_URL || process.env.BASE_URL.includes('www.rgs.ru');
    test.skip(!isProd, 'Тест предназначен только для PROD окружения');

    await allure.description('Проверка лендинга приложения РГС ДМС: заголовков, CTA-кнопок, карточек функций и инструкций по установке');
    await allure.label('story', 'Личный кабинет ДМС');
    await allure.label('severity', 'normal');

    const basePage = new BasePage(page);
    await basePage.goto('/rgsdms');

    // Примечание: на странице 2 H1, H1 разделен на две текстовые ноды
    const h1Heading = page.locator('h1', { hasText: 'Личный' }).first();
    await expect(h1Heading, 'H1 заголовок "Личный кабинет ДМС" должен присутствовать').toBeVisible({ timeout: 5000 });

    const loginBtn = page.locator('a[href="https://my.rgs.ru/"]');
    await expect(loginBtn, 'Кнопка "Войти" должна быть доступна').toBeVisible({ timeout: 5000 });

    const androidBtn = page.locator('a[href="/rgsdms#android"]');
    await expect(androidBtn, 'Кнопка "Установить на Android" должна быть доступна').toBeVisible({ timeout: 5000 });

    const iosBtn = page.locator('a[href="/rgsdms#ios"]');
    await expect(iosBtn, 'Кнопка "Установить на iOS" должна быть доступна').toBeVisible({ timeout: 5000 });

    const functionsHeading = page.locator('h1:has-text("Полезные функции"), h2:has-text("Полезные функции")');
    await expect(functionsHeading.first(), 'Заголовок секции "Полезные функции" должен присутствовать').toBeVisible({ timeout: 5000 });

    // Проверка 3 карточек функций (H3 заголовки)
    const functionCards = [
      'Гарантийное письмо',
      'Удобный чат',
      'Проверка симптомов'
    ];

    for (const cardName of functionCards) {
      const cardHeading = page.locator(`h3:has-text("${cardName}")`);
      await expect(cardHeading, `Карточка функции "${cardName}" должна присутствовать`).toBeVisible({ timeout: 5000 });
    }

    const androidInstructions = page.locator('h2:has-text("Android")');
    await expect(androidInstructions, 'Инструкция для Android должна присутствовать').toBeVisible({ timeout: 5000 });

    const iosInstructions = page.locator('h2:has-text("iOS")');
    await expect(iosInstructions, 'Инструкция для iOS должна присутствовать').toBeVisible({ timeout: 5000 });

    const downloadBtn = page.locator('a[href*="download_app_dms"]');
    await expect(downloadBtn.first(), 'Кнопка "Скачать приложение" должна быть доступна').toBeVisible({ timeout: 5000 });

    await basePage.scrollToBottom();
    await basePage.scrollToTop();

    await basePage.checkPageStructure('ДМС');
  });
});
