# ФЗ — Форма следует за функцией

[Открыть сайт](https://krznlz.github.io/main_project/) · [Пройти бриф на React](https://krznlz.github.io/main_project/brief.html) · [Репозиторий](https://github.com/krznlz/main_project)

Учебный сайт проектного бюро для курса UX/UI-дизайна Школы дизайна НИУ ВШЭ. Задача бюро — помочь заказчику определить, с какого этапа начать проект, показать работы команды и собрать исходные данные для первого разговора.

## Как посмотреть проект

На [главной](https://krznlz.github.io/main_project/) выберите этап работы, изучите пример из портфолио и нажмите **«Обсудить задачу»** в шапке или подвале. Бриф откроется поверх текущей страницы.

| Раздел | Содержание |
| --- | --- |
| [Главная](https://krznlz.github.io/main_project/index.html) | Направления работы, этапы проектирования, география, интерактивная прогулка |
| [Услуги](https://krznlz.github.io/main_project/services.html) | [Мастер-план](https://krznlz.github.io/main_project/master-plan.html), [эскизная](https://krznlz.github.io/main_project/sketch.html), [проектная](https://krznlz.github.io/main_project/project.html) и [рабочая документация](https://krznlz.github.io/main_project/working.html) |
| [Проекты](https://krznlz.github.io/main_project/projects.html) | 11 карточек, фильтры по направлениям, плитка и список, [портфолио в PDF](https://krznlz.github.io/main_project/FZ-portfolio.pdf) |
| [Команда](https://krznlz.github.io/main_project/team.html) | Специалисты бюро и [пример профиля главного архитектора](https://krznlz.github.io/main_project/architect.html) |
| [Бриф](https://krznlz.github.io/main_project/brief.html) | Пошаговая форма, экран завершения и контакты |

### Три проекта с индивидуальной вёрсткой

- [Развитие исторического центра Улан-Удэ и набережной Селенги](https://krznlz.github.io/main_project/petlya-selengi.html) — совмещение слоёв карты, транспортные связи и чертежи кварталов.
- [Группа жилых домов на Ольховом проспекте](https://krznlz.github.io/main_project/olha.html) — устройство двора и вечерний маршрут от улицы до входа в дом.
- [Инженерные сети подземной автостоянки на Песчаном проспекте](https://krznlz.github.io/main_project/dunes.html) — расположение корпусов, вентиляция, пожаротушение и водоснабжение.

В учебной версии эти три карточки ведут на соответствующие страницы. Остальные восемь открывают случайный проект из этой тройки. Карточки сотрудников ведут на один демонстрационный профиль. Материалы портфолио относятся к вымышленным объектам.

Сборка также создаёт восемь страниц по шаблонам. Их можно открыть напрямую по имени из [списка проектов](src/pages/project-list.json) с расширением `.html` или по ссылкам ниже.

[Деловой квартал](https://krznlz.github.io/main_project/vershina.html) · [Дом с лоджиями](https://krznlz.github.io/main_project/belye-terrasy.html) · [Бывший аэропорт](https://krznlz.github.io/main_project/letnoe-pole.html) · [Закрытый двор](https://krznlz.github.io/main_project/medny-dvor.html) · [Квартал на пересечении улиц](https://krznlz.github.io/main_project/mys.html) · [Торговая галерея](https://krznlz.github.io/main_project/shkala.html) · [Район со школой](https://krznlz.github.io/main_project/sosnovaya-pad.html) · [Дворовые сады](https://krznlz.github.io/main_project/lipovaya-rosha.html)

## Интерактивный компонент на React

[BriefApp.jsx](src/javascripts/components/BriefApp.jsx) управляет ответами и переходами. [BriefHeader.jsx](src/javascripts/components/BriefHeader.jsx) показывает прогресс, [BriefModal.jsx](src/javascripts/components/BriefModal.jsx) отвечает за контакты и завершение. [brief-open.js](src/javascripts/brief-open.js) загружает компонент при открытии диалога. Для прямой ссылки есть отдельная точка входа [brief-react.jsx](src/javascripts/brief-react.jsx).

1. Выберите готовый вариант задачи или введите свой в поле «Другая задача».
2. Опишите объект или участок.
3. Укажите требования и ограничения.
4. Уточните срок.
5. Выберите материалы или добавьте ссылки.
6. Заполните контакты и нажмите «Далее». Появится экран «Готово!».

«Назад» сохраняет ответы в рамках открытого брифа. «Связаться без брифа» открывает контакты. Из диалога можно выйти по Esc. При закрытии введённые данные сбрасываются.

**Это учебный прототип.** Форма работает в браузере. Серверной отправки и загрузки файлов нет, на шаге с материалами отображаются только имена выбранных файлов. Контактные данные демонстрационные. Для проверки используйте вымышленные значения.

## Локальный запуск

Понадобятся Git, Node.js и npm. Сборка проверена на Node.js 24 и npm 11.

```sh
git clone https://github.com/krznlz/main_project.git
cd main_project
npm ci
npm start
```

Webpack Dev Server откроет браузер. Адрес сервера будет в терминале, обычно это [localhost:8080](http://localhost:8080/). Остановить сервер можно сочетанием Ctrl+C.

### Сборка и проверка перед публикацией

```sh
npm run build
npm run check
```

Первая команда собирает сайт в `docs/`. Вторая проверяет наличие 21 HTML-страницы, внутренние ссылки, якоря и пути к ресурсам HTML и CSS с учётом подпапки `/main_project/`. Проверка не запускает браузер. Команда `npm run watch` в этом проекте выполняет разовую сборку для разработки в `dev_build/`.

В браузере проверьте меню, фильтры, PDF, переходы между проектами и оба варианта завершения брифа. Пройдите форму с клавиатуры и проверьте возврат фокуса. Сравните страницы при ширине 390, 1440 и 1920 px, а также между этими значениями.

## Как устроен код

Основа сайта — HTML, CSS и JavaScript. Визуализации используют SVG и Canvas. Бриф написан на React 19. Сборка использует Webpack 5, Babel и PostCSS.

| Путь | Назначение |
| --- | --- |
| [src/](src/) | Главная, команда, профиль архитектора и общий подвал |
| [src/pages/](src/pages/) | Шаблоны услуг и портфолио, данные в JSON, страница брифа |
| [src/javascripts/](src/javascripts/) | Навигация, анимации, карты и компоненты брифа |
| [src/stylesheets/](src/stylesheets/) | Общая сетка, типографика, цвета и стили разделов |
| [src/assets/](src/assets/) | Шрифты, изображения, графика и PDF |
| [config/](config/) | Точки входа, генерация страниц, типографика и проверка ссылок |
| [docs/](docs/) | Результат сборки для GitHub Pages |

## Дизайн и разработка

[Макеты и компоненты в Figma](https://www.figma.com/design/jRwPH55l27gwuTJOdLr38I/) · [Бриф](https://www.figma.com/design/jRwPH55l27gwuTJOdLr38I/?node-id=690-6728) · [Правила работы с кодом](AGENTS.md)

Часть адаптивных макетов ещё в работе. Актуальные переходы и анимации можно посмотреть на опубликованном сайте. ChatGPT и Codex использовались для подготовки иллюстраций, вёрстки страниц, реализации брифа и анимаций, проверки сборки и навигации.
