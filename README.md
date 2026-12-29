# lil collect

## Настройка Layero

Для локальной разработки заполните `.env` по образцу `.env.example`.
В production запускайте `npm run build` и `node .output/server/index.mjs`.
Собранный сервер читает переменные окружения процесса. Локальный файл `.env` не публикуется.

| Переменная | Назначение |
| --- | --- |
| `NUXT_PUBLIC_LAYERO_URL` | Базовый URL Data API с именем базы, без `/rest/v1` |
| `NUXT_PUBLIC_LAYERO_KEY` | Публичный ключ Data API |
| `NUXT_SERVICE_LAYERO_KEY` | Служебный ключ, доступный только серверу. Для работы сайта не требуется |
| `NUXT_DEEPSEEK_API_KEY` | Серверный ключ генерации рекомендаций |

При сборке на Layero публичные значения также берутся из пары `VITE_LAYERO_DATA_URL` и
`VITE_LAYERO_DATA_KEY` или `NEXT_PUBLIC_LAYERO_DATA_URL` и `NEXT_PUBLIC_LAYERO_DATA_KEY`.
Переменные Nuxt имеют приоритет при запуске.

Для работы приложения нужны таблицы `collections`, `items`, `news`, `profiles` с политиками
доступа, авторизация по почте и публичный бакет `collection-images` с правом загрузки
для авторизованных пользователей. В настройках авторизации разрешите возврат на
`/login` и `/reset-password` своего домена.

В каталоге `layero/` лежат миграции для существующих таблиц. Файл
`profile_public_fields.sql` добавляет список открытых полей профиля и функцию
`get_public_profile`. Деплой приложения не выполняет эти SQL-файлы.

Для галерей, профилей и подписок примените следующие миграции к существующей базе после `profile_public_fields.sql` и `collection_likes.sql`. Обновлённый `news_editor.sql` нужно выполнить повторно, чтобы редактор сохранял все фотографии.

```powershell
npx layero db sql collect --file layero/profile_interests.sql
npx layero db sql collect --file layero/news_editor.sql
npx layero db sql collect --file layero/collector_features.sql
```

## Личные сообщения

После `admin_users.sql` и миграций профиля примените `layero/messages.sql`. При первой установке чат выключен в базе. Повторный запуск миграции сохраняет выбранный режим. Включение выполняется владельцем после проверки применимых требований к хранению и обработке сообщений, уведомлениям и работе с жалобами.

```sql
update public.chat_settings set enabled = true where singleton;
```

Значение `false` отключает пользовательские операции и сохраняет историю. Администраторы из `user_directory_admins` рассматривают жалобы на `/admin/reports`. Они получают только сообщения, на которые поступили жалобы. Блокировка собеседника прекращает обмен в обе стороны. Ограничение отправителя администратором действует во всех диалогах. Удаление профиля каскадно удаляет его сообщения и связанные с ними жалобы. Проверьте соответствие этого поведения применимым срокам хранения перед запуском.

Look at the [Nuxt documentation](https://nuxt.com/docs/getting-started/introduction) to learn more.

## Setup

Make sure to install dependencies:

```bash
# npm
npm install

# pnpm
pnpm install

# yarn
yarn install

# bun
bun install
```

## Development Server

Start the development server on `http://localhost:3000`:

```bash
# npm
npm run dev

# pnpm
pnpm dev

# yarn
yarn dev

# bun
bun run dev
```

## Production

Build the application for production:

```bash
# npm
npm run build

# pnpm
pnpm build

# yarn
yarn build

# bun
bun run build
```

Locally preview production build:

```bash
# npm
npm run preview

# pnpm
pnpm preview

# yarn
yarn preview

# bun
bun run preview
```

Check out the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.
