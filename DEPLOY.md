# Деплой «Копченый Дымок Ольхи»

Для автономной витрины скопируйте только `dymokolhi.html` и при необходимости переименуйте в `index.html`. В файл встроены стили, сценарии и иллюстрации. Покупатель отправляет подготовленный текст через почту или MAX. Для базы заказов, личных кабинетов и панели управления нужен весь проект Next.js. На действующем сайте заменять главную страницу этим файлом не нужно.

## 1. Локальный запуск

1. Установите Node.js 20+ и Git.
2. Скопируйте файл настроек: `copy .env.example .env` (PowerShell: `Copy-Item .env.example .env`).
3. Создайте базу в Supabase: [supabase.com](https://supabase.com) → New project → задайте пароль БД.
4. В Supabase откройте **Connect** и скопируйте строку PostgreSQL. В `.env` заполните `DATABASE_URL` и `DIRECT_URL`. Для Prisma подходит URI с `sslmode=require`; для пулера можно использовать `DATABASE_URL`, а прямой URI оставить в `DIRECT_URL`.
5. Заполните `JWT_SECRET`, `ADMIN_PHONE` и `ADMIN_PASSWORD`. Для новой базы выполните:
   ```bash
   npm install
   npx prisma generate
   npm run db:push
   npm run db:seed
   npm run dev
   ```
6. Откройте `http://localhost:3000`. Данные первого администратора берутся из `ADMIN_PHONE`, `ADMIN_PASSWORD`; после первого входа смените пароль и не публикуйте `.env`.

## 2. Картинки через Supabase Storage

1. В Supabase → **Storage** создайте bucket `product-images` и включите Public bucket.
2. В Project Settings → API скопируйте Project URL в `SUPABASE_URL`, а `service_role` key — в `SUPABASE_SERVICE_ROLE_KEY`. Этот ключ бывает только на сервере и не должен начинаться с `NEXT_PUBLIC_`.
3. В `.env` укажите `SUPABASE_STORAGE_BUCKET=product-images`.
4. Примерные изображения из Unsplash и Wikimedia Commons хранятся в `public`, источники и лицензии указаны в подвале. В панели администратора можно указывать прямые ссылки или загружать фотографии (`JPG`, `PNG`, `WEBP`, до 5 МБ).

## 3. Письма о заказах

### Gmail SMTP

1. В аккаунте Gmail включите двухэтапную аутентификацию.
2. Google Account → Security → App passwords → создайте пароль для приложения.
3. Заполните `SMTP_USER`, `SMTP_PASSWORD`, оставьте `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_SECURE=true`.
4. Получатель писем — `ADMIN_EMAIL=...`. Публичные ссылки и контакты находятся в `src/lib/contact.ts`.

Если SMTP недоступен, заказ всё равно сохраняется в БД; ошибка письма пишется в серверный лог.

### Resend

Для Resend создайте API key и домен отправителя. В текущей версии используется Nodemailer SMTP; для Resend можно подключить SMTP-данные Resend к тем же `SMTP_*` переменным.

## 4. GitHub и Vercel

Для `dymokolhi.ru` Vercel собирает ветку `main` репозитория `zahasvalov-ctrl/kopchenyi-dymok-olhi-vercel-2026`. Изменения в `zahasvalov-ctrl/kopchenyi-dymok-olhi` сами по себе на сайт не попадают. Сверяйте коммит в Deployments после публикации. Для коммерческой эксплуатации нужен подходящий тариф: Hobby предназначен для личных или некоммерческих проектов.

1. Создайте пустой репозиторий на GitHub.
2. В папке проекта:
   ```bash
   git init
   git add .
   git commit -m "Первый релиз магазина"
   git branch -M main
   git remote add origin https://github.com/ВАШ_ЛОГИН/ВАШ_РЕПОЗИТОРИЙ.git
   git push -u origin main
   ```
3. На [vercel.com](https://vercel.com) нажмите Add New → Project → Import Git Repository.
4. В Settings → Environment Variables добавьте все переменные из `.env`, кроме локальных секретов. Для `NEXT_PUBLIC_SITE_URL` укажите адрес Vercel или будущего домена.
5. Deploy. После деплоя один раз выполните миграцию локально с production `DATABASE_URL`: `npx prisma db push`, затем `npm run db:seed` (либо выполните команды в Vercel/CI).
6. В Vercel включите Redeploy после добавления переменных.

## 5. Собственный домен и HTTPS

### Vercel

1. В Vercel → Domains подключите `dymokolhi.ru` к Production. Для `www.dymokolhi.ru` выберите 308 на `dymokolhi.ru`.
2. В редакторе DNS Timeweb сверяйте A корневого домена и CNAME `www` с рекомендациями Vercel именно для этого проекта. Отключите конфликтующие записи старого хостинга, включая AAAA. Сохраните почтовые MX и TXT.
3. Дождитесь обновления DNS и выпуска сертификатов Vercel для обоих имён. Проверьте переход с `https://www.dymokolhi.ru/profile` на `https://dymokolhi.ru/profile`.
4. Для Production задайте `NEXT_PUBLIC_SITE_URL=https://dymokolhi.ru`, запустите новую сборку и проверьте `/robots.txt` и `/sitemap.xml`.

### VPS (альтернатива)

Для VPS используйте Node.js + PM2 и Nginx. DNS:
- `A`, имя `@`, значение публичного IPv4 VPS;
- `A`, имя `www`, значение того же IPv4 (или `CNAME www → вашдомен.ru`).

Проксируйте Nginx на `127.0.0.1:3000`, затем получите сертификат `sudo certbot --nginx -d вашдомен.ru -d www.вашдомен.ru`.

## 6. Чеклист после запуска

- [ ] Открывается главная страница на телефоне и десктопе.
- [ ] Категории, поиск и сортировка меняют каталог.
- [ ] Товар добавляется в корзину, вес сохраняется после обновления.
- [ ] Гость оформляет самовывоз и доставку; адрес обязателен для доставки.
- [ ] Цена заказа считается сервером, а не берётся из браузера.
- [ ] Заказ появляется в базе и в `/admin/orders`.
- [ ] SMTP-письмо приходит на адрес из `ADMIN_EMAIL`; при выключенном SMTP заказ всё равно создаётся.
- [ ] Кнопки MAX открывают профиль в новой вкладке, текст заказа можно скопировать.
- [ ] Регистрация и вход по телефону работают; номер нормализуется в формат `7XXXXXXXXXX`.
- [ ] `/admin` закрыт для обычного пользователя, API `/api/admin/*` тоже возвращает 403.
- [ ] Администратор может менять статусы, товары, категории и открывать историю покупателей.
- [ ] Старый заказ сохраняет снимки названия, цены и единицы товара.
- [ ] `/robots.txt` закрывает `/admin` и `/profile`, OpenGraph отображает название магазина.

## 7. Заказы по весу

Цены в панели магазина задаются в рублях за килограмм. Для старых записей «за 100 г» приложение пересчитывает цену при чтении. Для товара со старой ценой за штуку или упаковку укажите цену за килограмм в панели товаров, чтобы он появился в каталоге. Витрина показывает только категории с товарами. Исторические заказы сохраняются.

Миграция БД и повторный seed при обновлении не нужны. В новых строках заказа `unit` равно `г`, `quantity` содержит целое число граммов, `priceAtOrder` — цену за кг. Для API используются `weightKg`, `pricePerKg` и `lineTotal` в рублях. Суммы округляются до копеек для каждой строки. Запуск тестов — `npm test`.
