import { linksNuget } from '../data/figures';

// Reviewed descriptions of utility, keyed by employer. The first list follows
// experience.js. The second follows the English HH descriptions (one-based
// references reuse a benefit where both sources describe the same work).
export const benefits = {
  artbridge: [
    [
      'Customers could use new features on the gift store website.',
      'Покупателям стали доступны новые возможности интернет-магазина подарков.',
    ],
    [
      'The store could update its catalogue from Excel instead of retyping prices.',
      'Магазин смог обновлять каталог из Excel без ручного ввода цен.',
    ],
  ],
  asgardro: [
    [
      'The server team shared one codebase and release process.',
      'У команды сервера появилась общая кодовая база и процесс выпуска версий.',
    ],
    ['Players gained new quests and server features.', 'Игрокам стали доступны новые задания и возможности сервера.'],
    ['Anti-cheat checks helped protect fair play.', 'Защита от читов помогала обеспечивать честную игру.'],
    ['Helped refresh the community website.', 'Участвовал в обновлении сайта игрового сообщества.'],
  ],
  alponline: [
    [
      'Agencies could search hundreds of millions of tours in under 0.1 seconds.',
      'Агентства могли искать среди сотен миллионов туров менее чем за 0,1 секунды.',
    ],
    [
      'Agencies could compare normalized offers across tour operators.',
      'Агентства получили возможность сравнивать предложения туроператоров в едином формате.',
    ],
    [
      'The search engine and agencies could share a consistent catalogue of tours.',
      'Агентства и поисковая система получили единый каталог туров.',
    ],
    [
      'Travel agents could search and book tours in one web interface.',
      'Турагенты могли искать и бронировать туры в одном веб-интерфейсе.',
    ],
  ],
  pegas: [
    [
      'Tour operators could price, find and book trips in one system.',
      'Туроператор смог объединить расчёт цен, поиск и бронирование в одной системе.',
    ],
    [
      'Staff could work across languages with access appropriate to their roles.',
      'Сотрудники могли работать на разных языках с доступом по ролям.',
    ],
    [
      'Staff could access the same travel services from desktop and web clients.',
      'Сотрудники могли работать с сервисами через настольные и веб-приложения.',
    ],
  ],
  linksplatform: [
    [
      'Coordinated an international team and release process for 80+ repositories.',
      'Организовал работу международной команды и выпуск версий для более чем 80 репозиториев.',
    ],
    [
      `Provided reusable associative database engines with ${linksNuget.en} NuGet downloads.`,
      `Создал переиспользуемые движки ассоциативных баз данных (${linksNuget.ru} загрузок из NuGet).`,
    ],
    [
      'Gave developers a common format for exchanging linked data with Links Notation.',
      'Дал разработчикам единый формат обмена связанными данными Links Notation.',
    ],
    [
      'Enabled teams to reuse code across programming languages through rule-based translation.',
      'С помощью трансляторов на основе правил обеспечил перенос кода между языками.',
    ],
    [
      'Automated community workflows including GitHub registration and repository creation.',
      'Автоматизировал работу сообщества, включая регистрацию на GitHub и создание репозиториев.',
    ],
    [
      'Made web content available for analysis in associative storage.',
      'Обеспечил загрузку веб-страниц в ассоциативное хранилище для анализа.',
    ],
  ],
  termika: [
    [
      'Supported production oversight at Rosneft with a reporting system.',
      'Обеспечил поддержку производственного контроля в Роснефти с помощью системы отчётности.',
    ],
    [
      'Kept the OLIMPOKS employee certification system up to date.',
      'Поддерживал и развивал систему аттестации сотрудников ОЛИМПОКС.',
    ],
    [
      'Tested how the training system handled load using Selenium.',
      'Проверял работу системы обучения под нагрузкой с помощью Selenium.',
    ],
  ],
  elar: [
    [
      'Connected Gazprombank’s document workflow to the Saperion archive.',
      'Связал документооборот Газпромбанка с архивом Saperion.',
    ],
    [
      'Enabled automated intake of recognized documents and compression of archived PDFs.',
      'Обеспечил автоматический импорт распознанных документов и сжатие PDF.',
    ],
    [
      'Maintained access to records through the AIS Archive system for state archives.',
      'Поддерживал доступ к документам государственных архивов через АИС «Архив».',
    ],
    [
      'Automated activity classification for patent registration at FIPS.',
      'Автоматизировал классификацию видов деятельности для регистрации патентов в ФИПС.',
    ],
  ],
  abracar: [
    [
      'Connected owners and renters on the web, iOS and Android through ShakeApp.',
      'Обеспечил взаимодействие владельцев и арендаторов через ShakeApp в браузере, на iOS и Android.',
    ],
    [
      'Provided the marketplace with shared data access and file storage.',
      'Обеспечил площадке единый доступ к данным и хранилище файлов.',
    ],
    [
      'Made deployments repeatable and services observable with CI/CD and monitoring.',
      'Обеспечил воспроизводимое развёртывание и мониторинг сервисов с помощью CI/CD и средств наблюдения.',
    ],
  ],
  'deep-foundation': [
    [
      'Coordinated distributed engineering delivery through shared reviews, tests and CI/CD.',
      'Организовал работу распределённой команды с общим процессом проверки кода, тестами и CI/CD.',
    ],
    [
      'Gave developers one data layer with configurable permissions and isolated execution.',
      'Обеспечил разработчикам единый слой данных с гибкими правами и изолированным исполнением кода.',
    ],
    [
      'Made 330+ packages accessible to Deep developers through npm integration.',
      'Открыл разработчикам Deep доступ к более чем 330 пакетам через интеграцию с npm.',
    ],
    [
      'Made relationships between data visible in the Deep interface.',
      'Сделал связи между данными наглядными в интерфейсе Deep.',
    ],
    [
      'Demonstrated applications of Deep in analytics, automation and conversational interfaces.',
      'Показал применение Deep для аналитики, автоматизации и диалоговых интерфейсов.',
    ],
    [
      'Enabled users to search legislation from Telegram using full-text and vector search.',
      'Предоставил пользователям Telegram полнотекстовый и векторный поиск по законодательству.',
    ],
    [
      'Helped developers learn Deep through articles and training videos.',
      'Помогал разработчикам осваивать Deep с помощью статей и обучающих видео.',
    ],
  ],
  'deep-gpt': [
    [
      'Brought multiple AI models, media generation and payments together in Telegram.',
      'Объединил доступ к моделям ИИ, генерацию медиа и оплату в Telegram.',
    ],
    [
      'Enabled clients to switch model providers through one OpenAI-compatible API.',
      'Обеспечил смену провайдеров моделей через единый API, совместимый с OpenAI.',
    ],
  ],
  kaiten: [
    [
      'Coordinated planning, reviews and delivery for five senior developers.',
      'Организовал планирование, проверку кода и выпуск изменений для пяти старших разработчиков.',
    ],
    [
      'Enabled Kaiten users to connect Yandex.Disk through an add-on.',
      'Дал пользователям Kaiten возможность подключить Яндекс.Диск через дополнение.',
    ],
    [
      'Helped teams migrate from ClickUp by converting their data to Kaiten’s import format.',
      'Упростил перенос данных из ClickUp в формат импорта Kaiten.',
    ],
    [
      'Supported mobile access and billing for a high-load service.',
      'Поддерживал мобильный доступ и биллинг высоконагруженного сервиса.',
    ],
    [
      'Equipped developers with internal tools for day-to-day engineering work.',
      'Обеспечил разработчиков внутренними инструментами для повседневной работы.',
    ],
  ],
  'link-foundation': [
    [
      'Made Links Theory results independently checkable with Rocq and Lean proofs.',
      'Обеспечил независимую проверку результатов теории связей в Rocq и Lean.',
    ],
    [
      'Gave developers tools for runtime imports, command execution and link queries.',
      'Предоставил разработчикам средства загрузки модулей, выполнения команд и запросов к связям.',
    ],
  ],
  'link-assistant': [
    [
      'Enabled automated delivery from GitHub issues through tests and pull request review with Hive Mind.',
      'Автоматизировал путь от задачи GitHub до тестирования и проверки пул-реквеста в Hive Mind.',
    ],
    [
      'Provided a common interface for running agents and routing requests across models.',
      'Обеспечил единый интерфейс запуска агентов и маршрутизации запросов между моделями.',
    ],
    [
      'Provided tools for market research and automated trading.',
      'Создал инструменты исследования рынка и автоматизации торговли.',
    ],
  ],
  capico: [
    [
      'Enabled grid trading on ByBit and BitGet using Rust services.',
      'Обеспечил сеточную торговлю на ByBit и BitGet с помощью сервисов на Rust.',
    ],
    [
      'Integrated TradingView charts into the trading workflow.',
      'Встроил графики TradingView в рабочий процесс трейдера.',
    ],
    ['Kept service delivery running through GitLab CI/CD.', 'Поддерживал выпуск сервисов через GitLab CI/CD.'],
  ],
  evirma: [
    [
      'Enabled AI-assisted delivery of PHP and Go services with Claude Code and Codex.',
      'Внедрил разработку сервисов PHP и Go с помощью Claude Code и Codex.',
    ],
    [
      'Gave developers and AI agents resettable test environments through CI/CD automation.',
      'Предоставил команде и ИИ-агентам тестовые среды с автоматическим сбросом через CI/CD.',
    ],
    [
      'Automated the response to Sentry errors with AI-assisted fixes.',
      'Автоматизировал обработку ошибок Sentry с помощью ИИ.',
    ],
    [
      'Centralized AI provider access and usage monitoring for staff and autonomous agents.',
      'Объединил доступ к провайдерам ИИ и мониторинг использования для сотрудников и агентов.',
    ],
    [
      'Enabled campaign scheduling and automated data collection from Wildberries.',
      'Обеспечил планирование рекламных кампаний и автоматический сбор данных Wildberries.',
    ],
  ],
};

const community = [
  'Kept the community informed through social media and direct conversations.',
  'Поддерживал связь с сообществом через соцсети и прямое общение.',
];
const libraries = [
  'Provided libraries for developers to reuse across applications.',
  'Создал библиотеки для повторного использования в приложениях.',
];
const theory = [
  'Developed theoretical foundations for associative data models.',
  'Развивал теоретическую основу ассоциативных моделей данных.',
];
const research = [
  'Explored design options through research and experiments.',
  'Исследовал варианты устройства системы с помощью экспериментов.',
];
export const hhBenefits = {
  evirma: [
    [
      'Helped the team adopt AI-assisted workflows with Hive Mind and coaching.',
      'Помог команде внедрить ИИ в рабочий процесс с помощью Hive Mind и консультаций.',
    ],
    [
      'Provided test sandboxes, automated Sentry fixes and centralized AI access alongside PHP and Go product delivery.',
      'Обеспечил тестовые среды, автоматическое исправление ошибок Sentry и единый доступ к ИИ при разработке на PHP и Go.',
    ],
  ],
  capico: [
    ['Applied AI to product development.', 'Применял ИИ для развития продукта.'],
    [
      'Enabled grid trading on two exchanges and improved the trading terminal interface.',
      'Обеспечил сеточную торговлю на двух биржах и улучшил интерфейс терминала.',
    ],
  ],
  kaiten: [
    [
      'Gave engineers draft fixes for Sentry reports and automated merge conflict handling for frequent human and AI changes.',
      'Обеспечил подготовку исправлений по отчётам Sentry и автоматизировал разрешение конфликтов при частых слияниях правок команды и ИИ.',
    ],
    1,
    [
      'Supported business workflows on Kaiten and contributed to mobile access on iOS and Android.',
      'Поддерживал бизнес-процессы в Kaiten и участвовал в развитии приложений для iOS и Android.',
    ],
    [
      'Expanded billing filters and export fields for reporting.',
      'Расширил фильтры и набор полей выгрузки для отчётности в биллинге.',
    ],
    2,
    3,
  ],
  'deep-foundation': [
    1,
    community,
    [
      'Built a shared environment for data-driven cross-platform applications.',
      'Создавал общую среду для кроссплатформенных приложений на основе данных.',
    ],
    ['Designed a common architecture for the Deep ecosystem.', 'Разрабатывал единую архитектуру экосистемы Deep.'],
    [
      'Enabled flexible access control through Hasura and PostgreSQL.',
      'Обеспечил гибкое управление доступом через Hasura и PostgreSQL.',
    ],
    [
      'Enabled isolated event handling in multiple programming languages.',
      'Обеспечил изолированную обработку событий на разных языках программирования.',
    ],
    3,
    [
      'Packaged data and behavior for reuse across the Deep ecosystem.',
      'Подготовил пакеты данных и поведения для повторного использования в Deep.',
    ],
    [
      'Enabled S3-compatible file storage through Hasura Storage and MinIO.',
      'Обеспечил хранение файлов через Hasura Storage и MinIO с поддержкой S3.',
    ],
    libraries,
    theory,
    7,
    4,
    research,
    null,
    ['Demonstrated GPT-4o conversations in Discord.', 'Показал возможности общения с GPT-4o в Discord.'],
    [
      'Made frequent topics in RSS news visible in a word cloud.',
      'Визуализировал частые темы новостей RSS в облаке слов.',
    ],
    [
      'Demonstrated unified collection of device sensor data with Deep.Memo.',
      'Показал единый сбор данных датчиков устройств в Deep.Memo.',
    ],
    [
      'Prototyped an online representative for users in Deep.Me.',
      'Создал прототип интернет-представителя пользователя в Deep.Me.',
    ],
    [
      'Demonstrated community accounting with smart contracts in Deep.Chain.',
      'Показал учёт в сообществе через смарт-контракты Deep.Chain.',
    ],
    [
      'Enabled JavaScript execution from Discord in a demo bot.',
      'Реализовал выполнение JavaScript из Discord в демонстрационном боте.',
    ],
    6,
    ['Demonstrated access to GPT-4o via Telegram in Deep.GPT.', 'Показал доступ к GPT-4o через Telegram в Deep.GPT.'],
    [
      'Demonstrated voice and text shopping assistance with GPT-4o.',
      'Показал голосовую и текстовую помощь покупателям с GPT-4o.',
    ],
  ],
  abracar: [
    [
      'Connected private owners with renters of cars and apartments through ShakeApp.',
      'Связал владельцев автомобилей и квартир с арендаторами через ShakeApp.',
    ],
  ],
  linksplatform: [
    1,
    community,
    2,
    4,
    5,
    6,
    libraries,
    theory,
    3,
    ['Made link networks easier to explore visually.', 'Обеспечил наглядное исследование сетей связей.'],
    research,
    [
      'Illustrated platform capabilities through demonstration projects.',
      'Показал возможности платформы на демонстрационных проектах.',
    ],
  ],
  elar: [
    1,
    [
      'Automated intake of OCR-processed documents including invoices.',
      'Автоматизировал импорт распознанных документов, включая счета.',
    ],
    3,
    [
      'Supported compact document storage with PDF compression.',
      'Обеспечил компактное хранение документов за счёт сжатия PDF.',
    ],
    4,
  ],
  termika: [1],
  pegas: [
    1,
    2,
    ['Enabled cost calculation for tours, hotels and flights.', 'Обеспечил расчёт цен на туры, проживание и перелёты.'],
    [
      'Enabled individuals and companies to find and book tours.',
      'Обеспечил поиск и бронирование туров для частных лиц и компаний.',
    ],
  ],
  alponline: [4, 2, 1, 3],
  asgardro: [
    [
      'Coordinated server development and supported protection of the game environment.',
      'Координировал разработку сервера и обеспечивал защиту игровой среды.',
    ],
  ],
  artbridge: [2],
};

// A summary gives an alternative to selecting several detailed statements.
export const summaryBenefits = {
  artbridge: [
    'Gave the gift store an automated way to refresh its online catalogue.',
    'Автоматизировал для магазина подарков обновление онлайн-каталога.',
  ],
  asgardro: [
    'Coordinated development of the game server, its player features and cheat protection.',
    'Организовал разработку игрового сервера, игровых возможностей и защиты от читов.',
  ],
  alponline: [
    'Enabled agencies to search hundreds of millions of tours across operators in one place.',
    'Дал агентствам единый поиск по сотням миллионов туров разных операторов.',
  ],
  pegas: [
    'Connected pricing, availability searches and booking in one multilingual system for the tour operator.',
    'Объединил расчёт цен, поиск и бронирование в многоязычной системе туроператора.',
  ],
  linksplatform: [
    'Worked with an international team to make associative storage, notation and code translation tools available as open source.',
    'Вместе с международной командой открыл доступ к инструментам ассоциативного хранения, нотации и трансляции кода.',
  ],
  termika: [
    'Supported production control and employee certification through development, load tests and maintenance.',
    'Разрабатывал, поддерживал и проверял под нагрузкой системы производственного контроля и аттестации сотрудников.',
  ],
  elar: [
    'Helped archives and patent specialists process documents through import, compression and classification tools.',
    'Упростил обработку документов для архивов и патентных специалистов с помощью импорта, сжатия и классификации.',
  ],
  abracar: [
    'Enabled users to access car and apartment sharing on the web and mobile devices.',
    'Обеспечил доступ к сервису совместного использования автомобилей и квартир через браузер и мобильные приложения.',
  ],
  'deep-foundation': [
    'Contributed to the open-source Deep platform from 2020 and took on full-time technical leadership in September 2022.',
    'Участвовал в открытой разработке Deep с 2020 года, а в сентябре 2022 года перешёл к техническому руководству на полной ставке.',
  ],
  'deep-gpt': [
    'Gave users access to several AI providers through Telegram and offered developers a single compatible API.',
    'Обеспечил пользователям доступ к нескольким поставщикам ИИ через Telegram, а разработчикам — единый совместимый API.',
  ],
  kaiten: [
    'Led five senior engineers delivering add-ons, mobile access, billing and internal developer tools.',
    'Руководил пятью старшими разработчиками дополнений, мобильных приложений, биллинга и внутренних инструментов.',
  ],
  'link-foundation': [
    'Helped developers work with links through a common notation and command-line tools.',
    'Помог разработчикам работать со связями с помощью общей нотации и инструментов командной строки.',
  ],
  'link-assistant': [
    'Enabled teams to coordinate AI agents and route work between models with Hive Mind.',
    'Дал командам возможность координировать ИИ-агентов и распределять работу между моделями с помощью Hive Mind.',
  ],
  capico: [
    'Enabled grid trading on ByBit and BitGet and improved the trading terminal.',
    'Обеспечил сеточную торговлю на ByBit и BitGet и доработал торговый терминал.',
  ],
  evirma: [
    'Equipped developers and agents with automated delivery, test environments, Sentry fixes and access to AI providers.',
    'Обеспечил разработчиков и агентов автоматической доставкой изменений, тестовыми стендами, исправлением ошибок Sentry и доступом к поставщикам ИИ.',
  ],
};
