# TZ TEAM Website

Перед змінами прочитай [Constitution](.specify/memory/constitution.md).
Для великих змін (зміна правил калькулятора, API заявок або кількох екранів) використовуй навички Codex у такій послідовності:

1. `$speckit-specify` — опиши сценарії та критерії приймання.
2. `$speckit-plan` — заповни Constitution Check і визнач перевірки.
3. `$speckit-tasks` — розбий роботу на кроки з перевірками.
4. `$speckit-implement` — виконай кроки та зафіксуй результати у PR.

Для локальної правки тексту, стилю чи ізольованої помилки без зміни
контрактів достатньо цільової перевірки й короткого опису в PR.
Не створюй для цього окремих специфікацій.

Навички вже в репозиторії. Для обслуговування CLI можна встановити через
`uv tool install specify-cli --from git+https://github.com/github/spec-kit.git@v1.5.1`.
Перевір середовище через `specify check` і `specify integration list`.

Для контексту поточних рішень відкрий PROJECT_CONTEXT.md. Для дизайну й медіа дивись DESIGN_SYSTEM.md і IMAGE_GUIDELINES.md, для пошуку SEO_STRATEGY.md. ROADMAP.md містить незавершені ідеї, а не автоматичне доручення їх реалізувати.
