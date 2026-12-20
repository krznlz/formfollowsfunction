# ФЗ — Форма следует за функцией

[Открыть сайт](https://krznlz.github.io/main_project/) · [Пройти бриф на React](https://krznlz.github.io/main_project/brief.html) · [Репозиторий](https://github.com/krznlz/main_project)

| Раздел | Содержание |
| --- | --- |
| [Главная](https://krznlz.github.io/main_project/index.html) | Направления работы, этапы проектирования, география, интерактивная прогулка |
| [Услуги](https://krznlz.github.io/main_project/services.html) | [Мастер-план](https://krznlz.github.io/main_project/master-plan.html), [эскизная](https://krznlz.github.io/main_project/sketch.html), [проектная](https://krznlz.github.io/main_project/project.html) и [рабочая документация](https://krznlz.github.io/main_project/working.html) |
| [Проекты](https://krznlz.github.io/main_project/projects.html) | 11 карточек, фильтры по направлениям, плитка и список, [портфолио в PDF](https://krznlz.github.io/main_project/FZ-portfolio.pdf) |
| [Команда](https://krznlz.github.io/main_project/team.html) | Специалисты бюро и [пример профиля главного архитектора](https://krznlz.github.io/main_project/architect.html) |
| [Бриф](https://krznlz.github.io/main_project/brief.html) | Пошаговая форма, экран завершения и контакты |

## Интерактивный компонент на React

[BriefApp.jsx](src/javascripts/components/BriefApp.jsx) управляет ответами и переходами. [BriefHeader.jsx](src/javascripts/components/BriefHeader.jsx) показывает прогресс, [BriefModal.jsx](src/javascripts/components/BriefModal.jsx) отвечает за контакты и завершение. [brief-open.js](src/javascripts/brief-open.js) загружает компонент при открытии диалога. Для прямой ссылки есть отдельная точка входа [brief-react.jsx](src/javascripts/brief-react.jsx).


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

ChatGPT и Codex использовались для подготовки иллюстраций, вёрстки страниц, реализации брифа и анимаций, проверки сборки и навигации.
