# Техническое задание: Lokio Button Group Card

**Целевая версия:** 1.0.1  
**Тип:** самостоятельная пользовательская карточка Home Assistant Lovelace  
**Назначение документа:** достаточная постановка задачи для реализации с нуля, проверки совместимости и дальнейшей поддержки разработчиком или моделью ИИ.

Документ описывает фактический контракт исходного компонента v1.0.1 и принятые требования к дизайну Lokio. То, что не реализовано, обозначено отдельно; не добавлять функции и не менять внешнюю компоновку без отдельного согласования.

## 1. Цель и критерии

Нужно создать универсальный компонент группы кнопок с взаимоисключающим визуальным выбором, для сцен, скриптов и обычных действий HA. Установка через HACS; использование в любом дашборде, на планшете, телефоне и ПК. Никаких вспомогательных сущностей HA, интеграций, серверных частей, сторонних библиотек или вложенных custom cards.

Основные принципы:

- Количество кнопок определяется конфигурацией, количество колонок настраивается отдельно.
- Каждая кнопка имеет независимые имя, MDI-иконку, идентификатор и действие.
- В одной группе не более одного активного элемента (вначале допустимо ни одного).
- Активность — локальный выбор, а не фактическое состояние сцены, скрипта или света.
- Выбор сохраняется после перезагрузки через localStorage, если включено запоминание.
- Стиль — компактные полупрозрачные кнопки Lokio, согласованные с Footer, без общей рамки; активная иконка золотая и опциональная золотая полоска под надписью.
- Цвета, размеры, фон, отступы, тень, рамка и индикатор управляются CSS-переменными тем; сохранять единую систему имён обеих тем.
- Без анимаций, transition, transform, will-change, backdrop-filter, CSS filter и blur. Причина: ранее эти изменения могли провоцировать артефакты Android WebView. Не менять размеры и геометрию родительского дашборда.

## 2. Состав репозитория и контракт доставки

```text
lokio-button-group-card/
├── lokio-button-group-card.js
├── hacs.json
├── README.md
├── TECHNICAL_SPEC.md
└── examples/
    ├── living-room.yaml
    ├── lokio.yaml
    └── lokio-dashboard.yaml
```

Один автономный JS-файл без сборки, импортов или npm-зависимостей; класс `LokioButtonGroupCard extends HTMLElement`. Зарегистрировать custom element `lokio-button-group-card`, если он ещё не зарегистрирован. Зарегистрировать карточку в массиве `window.customCards` с metadata: type `lokio-button-group-card`, name `Lokio Button Group`, description `Группа кнопок с единственным выбором`. Тип YAML: `custom:lokio-button-group-card`.

Корневой `hacs.json`:

```json
{
  "name": "Lokio Button Group Card",
  "filename": "lokio-button-group-card.js",
  "render_readme": true
}
```

Публиковать JS в корне репозитория GitHub. Базовый релиз v1.0.1; новые тестовые изменения могут идти из ветки dev с pre-release, стабильные — из main. HACS устанавливает только JS; файлы тем и YAML примеров пользователь добавляет сам.

## 3. Публичный API YAML

Пример полностью описывает форму конфигурации:

```yaml
type: custom:lokio-button-group-card
group_id: living_room
name: Режимы гостиной
columns: 5
remember_selection: true
buttons:
  - id: bright
    name: Яркий
    icon: mdi:white-balance-sunny
    tap_action:
      action: perform-action
      perform_action: scene.turn_on
      target:
        entity_id: scene.living_room_bright
  - id: cinema
    name: Кино
    icon: mdi:movie-open-outline
    tap_action:
      action: perform-action
      perform_action: script.turn_on
      target:
        entity_id: script.living_room_cinema
  - id: light
    name: Свет
    icon: mdi:lightbulb
    entity: light.living_room
    tap_action:
      action: toggle
  - id: 'off'
    name: Выкл.
    icon: mdi:power
    tap_action:
      action: call-service
      service: light.turn_off
      service_data:
        entity_id: light.living_room
  - id: manual
    name: Ручной
    icon: mdi:gesture-tap
    tap_action:
      action: none
```

| Уровень | Поле | Тип / значение по умолчанию |
|---|---|---|
| Card | type | Обязательное значение custom:lokio-button-group-card |
| Card | group_id | Непустая строка, обязательно; стабильный уникальный ключ группы |
| Card | name | Строка, по умолчанию «Выбор режима»; только aria-label |
| Card | columns | Целое ≥ 1; по умолчанию buttons.length |
| Card | remember_selection | Boolean; default true; выключение только явным false |
| Card | buttons | Непустой массив объектов, порядок определяет сетку |
| Button | id | Уникальный string/number; default индекс с 0; String(id) |
| Button | name | Опциональная надпись (string) |
| Button | icon | Опциональный mdi:... (string) |
| Button | entity | Опциональная строка цели toggle |
| Button | tap_action | Опциональный объект; при отсутствии {action: none} |
| Action | action | perform-action, call-service, toggle, none |
| Action | perform_action | domain.service, приоритет над service |
| Action | service | domain.service, совместимый старый ключ |
| Action | target | Объект цели, передать как есть |
| Action | data | Объект данных; приоритет над service_data |
| Action | service_data | Объект данных; запасной ключ |
| Action | entity | Цель toggle, приоритет над button.entity |

Валидация setConfig: config.group_id должен быть truthy, buttons — непустой массив. columns = config.columns ?? buttons.length, Number.isInteger(columns) и columns >= 1. ID вычислять String(button.id ?? index); дубликаты отклонить. Остальные типы в v1.0.1 не имеют полного schema validation. Некорректный action/service обнаруживается при нажатии. Рекомендуется сохранять строки ID и не переиспользовать group_id для независимых групп. Строки 'off', 'on' и подобные безопаснее цитировать в YAML.

Не добавлять параметры selection_mode, default_selection, show_indicator, hold_action, double_tap_action, title или default_action: контракт v1.0.1 их не предусматривает. Подчёркивание управляется темой.

## 4. Внутреннее состояние, жизненный цикл

### Конструктор

- Вызвать super() и attachShadow({mode: 'open'}).
- Инициализировать _busy = false.

### setConfig(config)

1. Выполнить проверку конфигурации.
2. Сохранить _config (исходный объект), _ids (строковые ID), _key = `lokio-button-group:` + group_id.
3. _active = null; если remember_selection !== false, попытаться прочитать localStorage.getItem(_key). Ошибка хранилища не должна ломать карточку.
4. Если сохранённый ID отсутствует в _ids, установить null.
5. Создать shadow DOM: статический CSS, div.group с role=group, div.error с role=alert. Сгенерировать столько реальных HTML button, сколько записей buttons. Тип кнопки — button.
6. Установить aria-label группы из config.name или «Выбор режима». Для кнопки aria-label = name || icon || «Кнопка N».
7. Создавать ha-icon (icon attribute) и span (textContent) только при наличии соответствующих данных; не интерполировать переданные имена в HTML. Привязать click к _select(index). Сохранить массив ссылок _buttons.
8. Вызвать _paint(). Метод setConfig не должен вызывать HA-сервисы.

### set hass(value)

Сохранить актуальный объект HA в _hass. Не пересоздавать DOM, не менять выбор при автоматических обновлениях hass и состояния сущностей.

### _paint()

Для каждой кнопки записать aria-pressed = String(_ids[i] === _active). Вся индикация зависит от этого атрибута; не хранить отдельные булевы состояния для кнопок. Итог: 0 или 1 активная кнопка.

### _select(index): алгоритм действия

```text
если _busy или нет _hass: return
сохранить локальные config, key, id, action = buttons[index].tap_action || {action: none}
очистить .error
_busy = true
try:
  switch action.action:
    perform-action / call-service:
      service = action.perform_action || action.service
      проверить строку по /^[\\w]+\\.[\\w]+$/
      [domain, name] = service.split('.')
      await hass.callService(domain, name,
          action.data || action.service_data || {}, action.target)
    toggle:
      entity = action.entity || button.entity
      если !entity: ошибка
      await hass.callService('homeassistant', 'toggle', {}, {entity_id: entity})
    none:
      ничего не вызывать
    иначе:
      ошибка неподдерживаемого действия
  если сохранённый config !== текущий _config: return
  _active = id
  если config.remember_selection !== false:
     попытаться localStorage.setItem(key, id); игнорировать исключение
  _paint()
catch error:
  вывести error.message или String(error) в .error (через textContent)
finally:
  _busy = false
```

Важно: _busy — блокировка группы на время ожидания ответа, а не блокировка скрипта на всё время его фактического выполнения. Повторный клик после ответа вновь запускает действие. Ошибка сервиса не отменяет физические действия, уже выполненные HA; она только не меняет локальный выбор. Смена конфигурации во время ожидания не должна записать устаревший выбор в новую конфигурацию.

### getCardSize()

Вернуть Math.ceil((buttons.length || 1) / (columns || buttons.length || 1)) * 2. Это оценка высоты для HA, а не реальный CSS размер в пикселях. В состоянии до setConfig возвращает 2.

## 5. Хранение выбора и границы ответственности

Ключ localStorage: `lokio-button-group:<group_id>`. Значение — строковый ID. На первой загрузке или при удалённом ID ничего не выделено. Сохранённое значение не определяет, запущена ли сцена или скрипт. remember_selection=false запрещает чтение и запись, но не удаляет ранее существовавшую запись. Повторный setConfig с выключенным запоминанием сбрасывает выбор; обычные hass-обновления — нет.

Область localStorage — браузерный профиль/контейнер и origin, не пользователь HA. Разные устройства не синхронизированы; разные group_id независимы. Карты с совпадающими group_id используют один ключ, но слушателя storage и онлайн-синхронизации нет. Если сценарий изменяет устройства из другого места, выбранный ID не меняется автоматически. Остановка предыдущего скрипта, наблюдение за состояниями сущностей и автоматическое снятие выделения не входят в задачу.

## 6. DOM, CSS и доступность

- Host: display:block; min-width:0; без фиксированного размера родительского дашборда.
- div.group: display:grid; grid-template-columns: repeat(columns,minmax(0,1fr)); gap из темы; фон группы transparent по умолчанию. При большем числе кнопок перенос на новые строки.
- Button: box-sizing:border-box; min-width:0; flex column, центрирование по обеим осям, gap из темы, font:inherit, cursor:pointer, touch-action:manipulation; высота, padding, border, radius, shadow из темы.
- ha-icon: flex:none; --mdc-icon-size задан переменной; цвет из темы.
- span: flex:none; line-height:1.15; max-width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap.
- Активная кнопка: aria-pressed=true меняет CSS цвета/рамку по заданным переменным. Для Lokio фон, текст и рамка равны неактивным; отличается только иконка и индикатор.
- button::after: content:""; display, width, height, border-radius из темы; max-width:100%; flex:none; background:transparent. Активная кнопка задаёт фоновый цвет индикатора. Псевдоэлемент резервирует место для всех кнопок, чтобы ничего не смещалось при смене активной.
- Если indicator-display=none, псевдоэлемент исключается из flex-layout у всех кнопок. Иконка остаётся выделенной. Не требуется новое поле конфигурации, пользователь меняет переменную темы.
- :focus-visible: outline:2px solid currentColor; outline-offset:-3px. Реальные button обеспечивают стандартное управление клавиатурой (Enter/Space).
- Ошибка: div.error с role=alert, цвет var(--error-color,#b00020), font-size:12px, display:none при пустом тексте. Ошибка может добавить высоту группы.
- Не использовать анимации, псевдоактивность по entity.state, ручное отслеживание touch-событий, таймеры, эффекты композитинга и глобальную модификацию CSS. При изменении темы CSS-переменные должны наследоваться через Shadow DOM.

## 7. Все визуальные переменные (контракт)

Имена в YAML темы без --; в CSS обращаться через var(--имя, fallback). Все 23 переменные ниже обязательны для поддержки, но не обязательны для явного задания пользователем. Значения по умолчанию относятся к фактическому CSS v1.0.1, а значения Lokio — к приложенным темам. Сохранять эту обратную совместимость.

| Переменная (YAML) | Назначение | Fallback в JS | Значение в теме Lokio |
|---|---|---|---|
| `lokio-button-group-background` | Фон всей группы | `transparent` | `transparent` |
| `lokio-button-group-gap` | Промежуток между кнопками | `8px` | `8px` |
| `lokio-button-group-button-height` | Высота кнопки | `65px` | `65px` |
| `lokio-button-group-button-radius` | Скругление кнопки | `12px` | `10px` |
| `lokio-button-group-button-background` | Фон обычной кнопки | `var(--ha-card-background)` | `var(--lokio-button-card-background-color)` |
| `lokio-button-group-active-background` | Фон активной кнопки | `var(--lokio-button-group-button-background,var(--ha-card-background))` | `var(--lokio-button-group-button-background)` |
| `lokio-button-group-text-color` | Цвет надписи | `var(--primary-text-color)` | `var(--primary-text-color)` |
| `lokio-button-group-active-text-color` | Цвет активной надписи | `var(--lokio-button-group-text-color,var(--primary-text-color))` | `var(--lokio-button-group-text-color)` |
| `lokio-button-group-icon-color` | Цвет иконки | `var(--secondary-text-color)` | `var(--lokio-button-card-icon-color)` |
| `lokio-button-group-active-icon-color` | Цвет активной иконки | `#ffd166` | `#ffd166` |
| `lokio-button-group-icon-size` | Размер иконки | `24px` | `24px` |
| `lokio-button-group-font-size` | Размер шрифта | `13px` | `13px` |
| `lokio-button-group-font-weight` | Насыщенность шрифта | `500` | `500` |
| `lokio-button-group-padding` | Внутренний отступ кнопки | `4px` | `6px` |
| `lokio-button-group-content-gap` | Промежуток между иконкой, текстом и индикатором | `4px` | `4px` |
| `lokio-button-group-border` | Рамка обычной кнопки (полный CSS border) | `none` | `1px solid rgba(255,255,255,0.35)` |
| `lokio-button-group-active-border` | Рамка активной кнопки | `var(--lokio-button-group-border,none)` | `var(--lokio-button-group-border)` |
| `lokio-button-group-shadow` | Тень кнопки | `none` | `var(--ha-card-box-shadow)` |
| `lokio-button-group-indicator-display` | Видимость индикатора: block или none | `block` | `block` |
| `lokio-button-group-indicator-color` | Цвет активного индикатора | `#ffd166` | `#ffd166` |
| `lokio-button-group-indicator-width` | Ширина индикатора | `22px` | `22px` |
| `lokio-button-group-indicator-height` | Толщина индикатора | `2px` | `2px` |
| `lokio-button-group-indicator-radius` | Скругление индикатора | `2px` | `2px` |

Также используются стандартные переменные HA: `--ha-card-background`, `--primary-text-color`, `--secondary-text-color`, `--error-color` (резервный цвет `#b00020`). Размер `--mdc-icon-size` задаётся внутри ha-icon. В примерах Lokio фон, цвет иконок и тень ссылаются на переменные основной темы: `--lokio-button-card-background-color`, `--lokio-button-card-icon-color`, `--ha-card-box-shadow`. Это зависимости темы, а не дополнительные собственные параметры компонента.

### Готовый блок для темы Lokio

```yaml
  # Группа кнопок
  lokio-button-group-background: transparent  # Фон группы
  lokio-button-group-gap: 8px  # Интервал кнопок
  lokio-button-group-button-height: 65px  # Высота кнопки
  lokio-button-group-button-radius: 10px  # Скругление
  lokio-button-group-button-background: var(--lokio-button-card-background-color)  # Фон кнопки
  lokio-button-group-active-background: var(--lokio-button-group-button-background)  # Активный фон
  lokio-button-group-text-color: var(--primary-text-color)  # Цвет текста
  lokio-button-group-active-text-color: var(--lokio-button-group-text-color)  # Активный текст
  lokio-button-group-icon-color: var(--lokio-button-card-icon-color)  # Цвет иконки
  lokio-button-group-active-icon-color: '#ffd166'  # Активная иконка
  lokio-button-group-icon-size: 24px  # Размер иконки
  lokio-button-group-font-size: 13px  # Размер текста
  lokio-button-group-font-weight: 500  # Насыщенность текста
  lokio-button-group-padding: 6px  # Внутренний отступ
  lokio-button-group-content-gap: 4px  # Интервал иконки и текста
  lokio-button-group-border: 1px solid rgba(255,255,255,0.35)  # Рамка кнопки
  lokio-button-group-active-border: var(--lokio-button-group-border)  # Активная рамка
  lokio-button-group-shadow: var(--ha-card-box-shadow)  # Тень кнопки
  lokio-button-group-indicator-display: block  # Видимость
  lokio-button-group-indicator-color: '#ffd166'  # Цвет индикатора
  lokio-button-group-indicator-width: 22px  # Ширина индикатора
  lokio-button-group-indicator-height: 2px  # Толщина индикатора
  lokio-button-group-indicator-radius: 2px  # Скругление индикатора
```

**Требование отключаемого индикатора:** параметр `lokio-button-group-indicator-display` должен принимать `block` (показывать) и `none` (скрыть с освобождением места). Значение по умолчанию — block. Изменение выполняется средствами темы без пересоздания карты, без смены group_id или настроек действия. Не привязывать к работе скрипта. Вариант скрытия допустим отдельно в темах телефона и планшета. Не добавлять жёсткую золотую рамку всей карточки.

Контроль геометрии: для штатных значений Lokio — кнопка 65px, 24px icon, шрифт 13px (line-height 1.15), два промежутка по 4px, индикатор 2px, padding по 6px и граница 1px. Суммарная требуемая высота примерно 63px для кнопки с иконкой и названием. Сохранить фиксированную высоту самой кнопки при выборе, минимальные ширины, многоколоночную сетку; текст при узкой колонке обрезать многоточием. При произвольном пользовательском изменении размеров в теме не гарантируется отсутствие переполнения; не масштабировать всю карточку через transform.

## 8. Критерии приёмки и тест-кейсы

| ID | Проверка | Ожидаемый результат |
|---|---|---|
| T01 | setConfig без group_id, либо buttons пуст/не массив | Ошибка конфигурации, не отправлять сервис. |
| T02 | columns = 0, дробь или строка | Ошибка; значение должно быть целым числом ≥ 1. |
| T03 | Две кнопки с одинаковым строковым ID (включая 1 и '1') | Ошибка конфигурации. |
| T04 | 5 кнопок, 5 колонок; 8 кнопок, 4 колонки; columns отсутствует | 1×5, 2×4 и автоматическое число колонок соответственно. |
| T05 | Нет сохранённого значения, либо сохранённый ID уже удалён | 0 активных кнопок, никаких действий HA. |
| T06 | Нажать сцену, HA успешно ответил | Ровно одна активная кнопка, callService вызван один раз с правильными аргументами. |
| T07 | Нажать другой скрипт | Предыдущая кнопка перестала быть активной; вызван скрипт с нужным target/data. |
| T08 | Повторно нажать активную кнопку | Повторно вызывается соответствующее действие, выбор не сбрасывается. |
| T09 | perform-action и legacy call-service; data и service_data | Обе формы работают. При наличии обеих форм приоритет у perform_action и data. |
| T10 | toggle с entity на кнопке и с tap_action.entity | Правильный вызов homeassistant.toggle, приоритет tap_action.entity. |
| T11 | action: none или отсутствие tap_action | Выбранная кнопка меняется без вызова сервисов. |
| T12 | Ошибка HA или неизвестный action | Предыдущий выбор сохранён, ошибка отображена; следующий клик доступен. |
| T13 | Быстрые клики при незавершённом Promise | Только исходный вызов выполняется, остальные игнорируются. |
| T14 | Изменение config во время ожидания вызова | Завершение старого действия не должно изменить выбор новой конфигурации. |
| T15 | Перезагрузка при remember_selection=true | Восстановление валидного последнего выбранного ID без вызова сервиса. |
| T16 | remember_selection=false / localStorage недоступен | Выбор работает в текущей карте без записи; при пересоздании не восстанавливается. Если storage недоступен — карта не падает. |
| T17 | Две группы с разными group_id | Независимые состояния. |
| T18 | HA обновляет состояния сущностей без клика | Выбор и DOM кнопок не меняются. |
| T19 | indicator-display=block | Полоска только у активной кнопки; прозрачное зарезервированное место у остальных. |
| T20 | indicator-display=none | Полоски отсутствуют, включая резерв; активная иконка остаётся цветной. |
| T21 | Переопределить каждый из 23 CSS-параметров | Свойство визуально применяется в своей области; CSS по умолчанию работает и без темы Lokio. |
| T22 | Светлая/тёмная темы, планшет и телефон | Читаемый текст, прозрачность, Footer-стиль, корректная ширина и сенсорные клики; отсутствие новых артефактов. |
| T23 | Tab и Enter/Space на клавиатуре | Видимый фокус, стандартное нажатие, корректный aria-pressed. |
| T24 | Установить через HACS из репозитория, затем обновить версию | Компонент загружается как custom element; прежний YAML и сохранённый выбор совместимы. |

Минимальная техническая проверка перед выпуском: синтаксис JS (`node --check lokio-button-group-card.js`), JSON, YAML; автоматизированный JS-тест (можно использовать DOM-моки и mock hass.callService/localStorage для логики); визуальная проверка и реальные сервисы в HA на телефоне/планшете. Тесты выше — критерии приёмки будущей реализации, не утверждение, что вся матрица уже пройдена.

## 9. Не входит в версию 1.0.1

- Хранение состояния на сервере, синхронизация между устройствами/пользователями или между экземплярами одной группы в реальном времени.
- Отслеживание фактического состояния устройств, определение активной сцены по их состоянию, остановка предыдущего скрипта.
- Визуальный редактор карточки, шаблонизация YAML, сложные цепочки действий, навигация, hold/double tap.
- Индивидуальное оформление каждой кнопки через её YAML, выбор нескольких кнопок, начальный выбор из конфигурации, отдельная площадь для заголовка.
- Изменение других компонентов проекта Lokio, климатической карты, геометрии комнат, footer и медиаплеера.

Известные ограничения: возможный сброс выбора при вызове setConfig, если выключено запоминание; успешность вызова сервиса не означает, что физическое устройство достигло нужного состояния; одинаковые group_id могут разделять запись localStorage; произвольные размеры из темы могут не поместиться. Входные объекты за пределами проверяемой схемы не валидируются полностью. Изменения этих правил — отдельная задача и отдельная версия.

## 10. Указание для модели ИИ или разработчика

Используйте этот документ как контракт реализации, а `README.md` — как контракт пользовательской конфигурации. Если исходного файла нет, сгенерируйте самодостаточный JS по алгоритму раздела 4, CSS из разделов 6–7, hacs.json и минимальный пример из раздела 3. Сохраняйте имена custom element, YAML-ключей, переменных темы и ключ localStorage; не добавляйте вспомогательные сущности или библиотеки. Проверяйте требования по матрице раздела 8. Не объявляйте реальную установку или работу на планшете проверенной без тестирования в HA.

Источник спецификации: исходник lokio-button-group-card.js и примеры тем из архива компонента версии 1.0.1. Документы описывают эту версию, не меняют её исходник. Лицензия не устанавливается данным ТЗ.
