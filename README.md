# Галерея в облаках

Полностью серверлесс-приложение для загрузки, хранения и просмотра фотографий на базе Yandex Cloud.

---

## Архитектура

**Frontend**: статичная HTML/CSS/JS-страница с формой загрузки и галереей изображений.

**Backend**: единый Cloud Function handler с роутингом для операций GET/POST/DELETE.

**Хранилище метаданных**: Yandex Managed PostgreSQL.

**Хранилище файлов**: Yandex Object Storage (S3-совместимый).

**API Gateway**: маршрутизация HTTP-запросов к Cloud Function с поддержкой CORS.

**Логи и метрики**: Yandex Logging, Yandex Monitoring.

---

## Описание файлов

### Backend

**`backend/package.json`**
Определяет зависимости проекта и метаданные. 

**`backend/src/handler.js`**
Единый обработчик всех API-запросов:
- `GET /api/images` — получение списка изображений с пагинацией, фильтрацией (по автору, категории) и сортировкой
- `POST /api/upload` — загрузка изображения с валидацией API-ключа, проверкой MIME-типа и размера, сохранением в Object Storage и записью метаданных в БД
- `DELETE /api/images/:id` — удаление изображения из Object Storage и БД с валидацией API-ключа

**`backend/src/db/postgres.js`**
Управление пулом соединений PostgreSQL. 
Создаёт единственный экземпляр пула для переиспользования между вызовами функции. 

**`backend/src/utils/cloudStorage.js`**
Утилиты для работы с Yandex Object Storage:
- `uploadStream` — загрузка буфера в бакет с указанием MIME-типа
- `deleteObject` — удаление объекта по ключу

**`backend/env.example`**
Шаблон переменных окружения для Cloud Function. 

### Database

**`database/schema.sql`**
SQL-схема таблицы `images` с полями

### Frontend

**`frontend/public/index.html`**
HTML-структура приложения.

**`frontend/public/app.js`**
JavaScript-логика.

**`frontend/public/styles.css`**
Красота приложения.

### Infrastructure

**`infra/openapi.yaml`**
OpenAPI-спецификация для API Gateway.

**`infra/bucket-cors.json`**
CORS-конфигурация для Object Storage бакета. 
Разрешает GET и HEAD запросы с любых источников для загрузки изображений в браузере.

## Мониторинг

**Логи**: Cloud Functions → выберите функцию → вкладка **Логи**

**Метрики**: Cloud Functions → выберите функцию → вкладка **Мониторинг** 

## Ограничения

- Максимальный размер файла: 10 МБ
- Допустимые форматы: JPEG, PNG, GIF, WebP
- Таймаут функции: 10 секунд
- Пул соединений БД: 10
