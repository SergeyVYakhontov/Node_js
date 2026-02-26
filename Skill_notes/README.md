# Название проекта

Итоговая дипломная работа SkillNotes ("Сервис заметок").

## О проекте

Веб-приложение SkillNotes предназначено для ведения персональных заметок. Приложение позволяет добавлять и редактировать заметки, искать заметки по диапазону дат, архивировать временно ненужные или удалять их. Сами заметки редактируются в формате Markdown и отображаются как отформатированный текст.

## Технологии

*   **Node.js** - среда выполнения JavaScript
*   **Express.js** - веб-фреймворк для Node.js
*   **MongoDB** - база данных для хранения заметок
*   **Svelte** - компонентный фронтенд-фреймворк и язык программирования на основе JavaScript
*   **Nunjucks** - шаблонизатор для JavaScript 

## Инструменты для разработки
*   **Node.js** - среда выполнения JavaScript
*   **ESLint** - средство проверки кода
*   **Prettier** - средство форматирования кода

## Развертывание приложения на виртуальном сервере

1.  **Установите на сервере следующее ПО:**
    ```bash
    node.js версии 20.20.0
    npm версии 10.8.2
    ```
    
2.  **Клонируйте репозиторий:**
    ```bash
    mkdir skillnotes
    cd skillnotes
    git clone https://gitlab.skillbox.ru/iakhontov_sergei/course_node.git
    ```

3.  **Установите зависимости:**
    ```bash
    npm install --production
    ```

4.  **Создайте БД MongoDB "notes":**\
    [Install MongoDB, create user and DB](https://www.mongodb.com/)

5.  **Настройте переменные окружения:**\
    Создайте файл `.env` в корне проекта и добавьте необходимые переменные:
    ```dotenv
    DB_URL=mongodb://notes:<pswd>@localhost:27017/?authMechanism=DEFAULT
    DB_NAME=notes
    HTTP_SERVER_URL=http://localhost (адрес express-сервера)
    WEB_APP_SERVER=https://91-229-10-247.regru.cloud (используется для входа через GitHub)
    HTTP_SERVER_PORT=3000 (порт express-сервера)
    WEB_APP_PORT=443 (используется для входа через GitHub)
    GITHUB_CLIENT_ID=<CLIENT_ID>
    GITHUB_CLIENT_SECRET=<CLIENT_SECRET>
    SESSION_SECRET=<SESSION_SECRET>
    ```
    *Убедитесь, что вы добавили `.env` в ваш `.gitignore`.*

6.  **Перейдите в директорию проекта и выполните построение проекта:**
    ```bash
    npm run build
    ```

## Запуск приложения

1.  **Настройте на сервере <code>HTTP-сервер NGINX</code> для работы приложения с протоколом htttps:**\
    [Setp NGINX](https://nginx.org/en/docs/)

2.  **Запустите сервер:**
    ```bash
    npm start
    ```
    при этом запустится команда <code>migrate-mongo up</code>, которая создает наборы данных
3.  **Откройте приложение в браузере:**\
    <code>https://91-229-10-247.regru.cloud</code>
