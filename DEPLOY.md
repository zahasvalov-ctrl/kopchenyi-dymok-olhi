# Деплой «Копченый Дымок Ольхи»

## 1. Локальный запуск

1. Установите Node.js 20+ и Git.
2. Скопируйте файл настроек: `copy .env.example .env` (PowerShell: `Copy-Item .env.example .env`).
3. Создайте базу в Supabase: [supabase.com](https://supabase.com) → New project → задайте пароль БД.
4. В Supabase откройте **Connect** и скопируйте строку PostgreSQL. В `.env` заполните `DATABASE_URL` и `DIRECT_URL`. Для Prisma подходит URI с `sslmode=require`; для пулера можно использовать `DATABASE_URL`, а прямой URI оставить в `DIRECT_URL`.
5. Выполните:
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
4. Каталог использует seed-ссылки Unsplash. В панели администратора можно указывать прямые ссылки. Серверный API также умеет принимать файл изображения (`JPG`, `PNG`, `WEBP`, до 5 МБ) через поле `file`; перед подключением собственной формы добавьте проверку типа/размера на клиенте и сервере.

## 3. Письма о заказах

### Gmail SMTP

1. В аккаунте Gmail включите двухэтапную аутентификацию.
2. Google Account → Security → App passwords → создайте пароль для приложения.
3. Заполните `SMTP_USER`, `SMTP_PASSWORD`, оставьте `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_SECURE=true`.
4. Получатель писем — `ADMIN_EMAIL=...`. Публичный email в подвале задаётся отдельно через `NEXT_PUBLIC_CONTACT_EMAIL`.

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
- [ ] Товар добавляется в корзину, количество сохраняется после обновления.
- [ ] Гость оформляет самовывоз и доставку; адрес обязателен для доставки.
- [ ] Цена заказа считается сервером, а не берётся из браузера.
- [ ] Заказ появляется в базе и в `/admin/orders`.
- [ ] SMTP-письмо приходит на адрес из `ADMIN_EMAIL`; при выключенном SMTP заказ всё равно создаётся.
- [ ] Кнопки МАКС копируют текст и открывают ссылку, WhatsApp получает URL-кодированный текст.
- [ ] Регистрация и вход по телефону работают; номер нормализуется в формат `79826616285`.
- [ ] `/admin` закрыт для обычного пользователя, API `/api/admin/*` тоже возвращает 403.
- [ ] Администратор может менять статусы, товары, категории и открывать историю покупателей.
- [ ] Старый заказ сохраняет снимки названия, цены и единицы товара.
- [ ] `/robots.txt` закрывает `/admin` и `/profile`, OpenGraph отображает название магазина.
