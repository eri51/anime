<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:project-rules -->

## Правила проекта «Кадротека»

Устойчивые пожелания пользователя фиксируются здесь, в этом блоке, а не остаются только в контексте одного диалога. Блок находится вне управляемых блоков Next.js — Next его не перезаписывает. Архитектурный план лежит в `PLAN.md`, инженерные принципы и источники — в `NOTES.md`.

### Визуальный язык

- **Никаких рисованных персонажей, лиц и человеческих фигур** — ни в карточках, ни на фонах, ни на обложках, ни в эмблемах, ни в декоративных элементах. Вместо портретов — абстрактные эмблемы/сигналы, типографика, геометрия и символы.
- **Меньше SVG и декоративной иллюстрации — по всему проекту, а не только в «Фрирен».** Не использовать в фонах, обложках, печатях и секциях цветы, тропинки, траву, птиц, холмы, пейзажи, кирпичные стены и подобный сюжетный декор. Обложки всех тайтлов, фоны, поля и печати делать на типографике, цветовых полях, CSS-градиентах, CSS-паттернах и простой геометрии. Исключения: уже одобренные карточки персонажей (эмблемы/сигналы) и утилитарная favicon-иконка; их не переделывать без отдельной просьбы.
- Не использовать официальные кадры, арты и изображения персонажей. Вся графика — собственная, на CSS/HTML; SVG остаётся только в одобренных карточках и утилитарных иконках.
- Не переделывать то, о чём не просили. Если пользователь говорит «в остальном всё нормально», уже принятые визуальные решения не трогать.
- У каждого экспоната своя сцена и своя механика. Общий шаблон страницы тайтла не вводить; общими остаются только данные, движок колоды, навигация, motion-токены и утилиты.
- Глобальный акцент сайта — лавандовый (`--site-accent: #b6a0ff`): логотип, печать, кнопки, маркиза и фокус. Авторские палитры экспонатов задаются их манифестами и меняются только по отдельной просьбе.
- Интерфейс, тексты и ответы пользователю — на русском, если не попросили иначе.
- Для светлых тем проверять контраст мелкого текста; текстовые цвета можно затемнять локально в CSS, не меняя арт-палитру манифеста.

### Стек и код

- Next.js App Router, TypeScript strict, Motion, Sass + CSS Modules. Без UI-китов.
- Колоды и слайдеры — только через `src/components/kit/deck` (`useDeck` + `Deck`), не создавать параллельные движки.
- Контент — типизированные манифесты в `src/content/titles/*.ts`. Сервер, БД, CMS и авторизацию не добавлять без явной просьбы.
- Анимации уважают `prefers-reduced-motion`; интерактив доступен с клавиатуры; у колоды есть live-регион.
- Страницы экспонатов регистрируются в `SCENES` (см. `src/app/title/[slug]/page.tsx`) и генерируются статически.

### Процесс

- После визуальных изменений обновлять затронутые скриншоты в `docs/screenshots` и при необходимости README.
- Перед завершением задачи запускать `npm run typecheck` и `npm run build`; при запущенном сервере — ещё `npm run verify:ui`.
- Коммиты и push — только по явной просьбе пользователя.
- Новые устойчивые предпочтения пользователя сразу дописывать в этот блок.

<!-- END:project-rules -->
