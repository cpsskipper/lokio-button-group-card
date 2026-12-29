# Lokio Button Group Card v1.0.1

**Версия: 1.0.1** · Custom Lovelace card для Home Assistant · Установка через HACS

Универсальная группа кнопок для выбора сцен, запуска скриптов и выполнения действий Home Assistant. В каждой группе выделена не более чем одна кнопка. Выбор запоминается локально в браузере (без `input_select`, `input_boolean` и других вспомогательных сущностей).

Карточка подходит для телефона, настенного планшета и компьютера. Количество кнопок произвольное, оформление настраивается через CSS-переменные темы.

## Возможности

- Индивидуальные подписи, MDI-иконки и действия каждой кнопки.
- Сцены, скрипты, вызовы сервисов, переключение сущностей и кнопки без вызова сервиса.
- Один активный элемент в каждой группе; повторное нажатие повторно выполняет действие.
- Независимая память выбора для разных групп.
- Адаптивная сетка с заданным количеством колонок.
- 23 параметра оформления, включая отключаемое подчёркивание активной кнопки.
- Без сторонних библиотек, дополнительных карточек и вспомогательных сущностей HA.

> Выделение показывает последнее успешно выполненное действие в этой группе, а не фактическое состояние устройств. Память локальна для браузера и origin сервера HA; она не синхронизируется между разными браузерами или устройствами. Выбор другой кнопки не останавливает запущенный ранее скрипт.

## 1. Установка

### Через HACS

1. Откройте HACS → меню с тремя точками → «Пользовательские репозитории» (Custom repositories).
2. Добавьте URL GitHub-репозитория компонента. Категория — Dashboard (Lovelace).
3. Найдите Lokio Button Group Card и скачайте нужную версию.
4. Обновите страницу Home Assistant. Для настенного планшета при необходимости полностью перезапустите приложение.
5. Если ресурс не зарегистрировался автоматически, добавьте его в ресурсы панели как JavaScript-модуль. Для репозитория `lokio-button-group-card` типичный URL:

   ```text
   /hacsfiles/lokio-button-group-card/lokio-button-group-card.js
   ```

HACS устанавливает JavaScript-компонент, но не изменяет файлы тем и дашбордов.

### Вручную (без HACS)

Скопируйте `lokio-button-group-card.js` в `/config/www/lokio/` и добавьте ресурс:

```yaml
url: /local/lokio/lokio-button-group-card.js?v=1.0.1
type: module
```

Не регистрируйте одновременно ручную и HACS-версию.

## 2. Пример карты

Замените примеры идентификаторов сцен и скриптов на существующие в вашей системе. Количество кнопок определяется списком `buttons`, а не отдельной настройкой.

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

  - id: cozy
    name: Уют
    icon: mdi:sofa-outline
    tap_action:
      action: perform-action
      perform_action: scene.turn_on
      target:
        entity_id: scene.living_room_cozy

  - id: cinema
    name: Кино
    icon: mdi:movie-open-outline
    tap_action:
      action: perform-action
      perform_action: script.turn_on
      target:
        entity_id: script.living_room_cinema

  - id: evening
    name: Вечер
    icon: mdi:weather-night
    tap_action:
      action: perform-action
      perform_action: scene.turn_on
      target:
        entity_id: scene.living_room_evening

  - id: 'off'
    name: Выкл.
    icon: mdi:power
    tap_action:
      action: perform-action
      perform_action: script.turn_on
      target:
        entity_id: script.living_room_off
```

## 3. Все параметры конфигурации

### Карта

| Параметр | Тип | Обязательный | По умолчанию | Описание |
|---|---|---|---|---|
| `type` | string | Да | — | `custom:lokio-button-group-card`. |
| `group_id` | string | Да | — | Непустой стабильный идентификатор группы. Используется в ключе localStorage; назначайте уникальный для независимых групп. |
| `name` | string | Нет | `Выбор режима` | Доступное имя группы (aria-label), не видимый заголовок. |
| `columns` | integer ≥ 1 | Нет | Количество кнопок | Количество колонок; при избытке кнопок создаются новые строки. |
| `remember_selection` | boolean | Нет | `true` | Читать и сохранять выбранный ID в localStorage. При `false` выбор хранится только до пересоздания карты. |
| `buttons` | array of objects | Да | — | Непустой упорядоченный список кнопок. |

### Элемент списка `buttons`

| Параметр | Тип | Обязательный | По умолчанию | Описание |
|---|---|---|---|---|
| `id` | string / number | Нет | Индекс с 0 | Уникальный идентификатор кнопки, преобразуемый в строку. Рекомендуются явные строковые ID, чтобы перестановка кнопок не меняла сохранённый выбор. |
| `name` | string | Нет | — | Видимая надпись; при отсутствии текст не выводится. Доступное имя кнопки: name, затем icon, затем «Кнопка N». |
| `icon` | string | Нет | — | MDI-иконка, например `mdi:power`. При отсутствии иконка не выводится. |
| `entity` | string | Для toggle без tap_action.entity | — | Целевая сущность для действия toggle. Для perform-action задавайте target или data. |
| `tap_action` | object | Нет | `{action: none}` | Действие при нажатии. Без действия кнопка меняет только локальный выбор. |

Одинаковые ID внутри группы, в том числе после преобразования в строку, недопустимы. Идентификаторы, похожие на YAML-логические значения (например `off`), лучше заключать в кавычки.

### Объект `tap_action`

| Поле | Тип | Обязательность | Назначение |
|---|---|---|---|
| `action` | string | Да, если tap_action указан | Тип действия: `perform-action`, `call-service`, `toggle`, `none`. |
| `perform_action` | string | Для perform-action, если нет service | Имя сервиса `domain.service`, например `scene.turn_on`. |
| `service` | string | Для call-service, если нет perform_action | Старый синтаксис имени сервиса. При наличии обоих полей приоритет у perform_action. |
| `target` | object | По требованиям сервиса | Цель HA: entity_id, device_id, area_id и т. п.; передаётся в callService без преобразования. |
| `data` | object | Нет | Данные сервиса, например brightness_pct или variables. |
| `service_data` | object | Нет | Старый синтаксис data; используется, если data не задано (или ложно). Объекты не объединяются. |
| `entity` | string | Для toggle, если нет buttons[].entity | Цель toggle; имеет приоритет над entity кнопки. |

`perform-action` и `call-service` обрабатываются одинаково: компонент вызывает `hass.callService(domain, service, data, target)`. При отсутствии данных передаётся пустой объект. `target` может отсутствовать, если действие этого не требует.

В версии 1.0.1 не реализованы `hold_action`, `double_tap_action`, `navigate`, `url`, `more-info`, `fire-dom-event`, визуальный редактор и шаблонизация JavaScript в YAML. Неизвестный тип действия выводит ошибку. Параметры `selection_mode`, `default_selection`, `show_indicator` в YAML карты не предусмотрены; одновременный выбор всегда ограничен одной кнопкой.

## 4. Примеры действий

**Сцена:**

```yaml
tap_action:
  action: perform-action
  perform_action: scene.turn_on
  target:
    entity_id: scene.living_room_cozy
```

**Скрипт:**

```yaml
tap_action:
  action: perform-action
  perform_action: script.turn_on
  target:
    entity_id: script.living_room_cinema
  data:
    variables:
      mode: cinema
```

**Яркость света:**

```yaml
tap_action:
  action: perform-action
  perform_action: light.turn_on
  target:
    entity_id: light.living_room
  data:
    brightness_pct: 50
```

**Совместимый старый синтаксис:**

```yaml
tap_action:
  action: call-service
  service: light.turn_off
  service_data:
    entity_id: light.living_room
```

**Переключение сущности (на уровне кнопки):**

```yaml
- id: light
  name: Свет
  icon: mdi:lightbulb
  entity: light.living_room
  tap_action:
    action: toggle
```

**Только выбор режима, без вызова сервиса:**

```yaml
tap_action:
  action: none
```

## 5. Поведение выбора

1. При создании карты читается сохранённый ID. Если его нет или кнопка с этим ID удалена, активного элемента нет.
2. При нажатии выполняется заданное действие. Пока ответ HA не получен, новые нажатия этой группы игнорируются.
3. Только после успешного ответа активируется нажатая кнопка, а предыдущая перестаёт быть активной.
4. Если действие завершилось исключением, прежний выбор остаётся и под группой появляется текст ошибки.
5. Повторное нажатие на активную кнопку снова выполняет действие; оно не снимает выбор.
6. При `remember_selection: true` ID записывается в localStorage с ключом `lokio-button-group:<group_id>`. При запрете доступа к localStorage карта продолжает работать, но без надёжного сохранения между загрузками.
7. Изменения состояния устройств, запуск сцены извне и завершение скрипта не изменяют выбранную кнопку. У разных карт с одинаковым group_id общая запись localStorage, но живой синхронизации нет.

## 6. Оформление

Все параметры компонента — CSS custom properties. В теме Home Assistant имена указываются без двух ведущих дефисов (`lokio-button-group-...`), в CSS — с ними (`--lokio-button-group-...`). Файлы примеров в каталоге `examples/` содержат отдельные темы для телефона и планшета.

### Как отключить жёлтое подчёркивание

В файле темы, в разделе группы кнопок:

```yaml
lokio-button-group-indicator-display: none  # Скрыть индикатор
```

Чтобы вернуть индикатор:

```yaml
lokio-button-group-indicator-display: block  # Показать индикатор
```

Настройка работает в v1.0.1 без изменения JS или кода карты. При `block` неактивные кнопки резервируют место под прозрачную полоску, поэтому контент не смещается при переключении. При `none` полоска и её место убираются у всех кнопок; цвет активной иконки сохраняется. Это настройка всей области действия темы, а не отдельной кнопки.

### Полный справочник переменных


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

Добавляйте блок на верхнем уровне вашей темы, с тем же отступом, что у остальных её переменных (не под корнем dashboard YAML). В обеих темах сохраняются одинаковые имена настроек; при необходимости отдельные значения можно переопределять в modes.light и modes.dark. Цветовые значения, начинающиеся с #, заключайте в кавычки. При увеличении размеров иконок, шрифта, индикатора или отступов учитывайте высоту кнопки, иначе контент может не поместиться.

После изменения темы выполните действие:

```yaml
action: frontend.reload_themes
```

При необходимости полностью перезагрузите страницу/приложение. Если действие не отображается, проверьте, что загружена версия 1.0.1 и нужная тема выбрана для дашборда.

## 7. Диагностика

| Проблема | Проверка |
|---|---|
| Custom element doesn't exist | Установлен ли компонент через HACS, зарегистрирован ли ресурс и загружен ли JS. |
| Нажатие ничего не делает | Проверить tap_action, доступность HA и наличие сущности. При ожидании предыдущего вызова новые нажатия игнорируются. |
| Подчёркивание не появилось | Проверить версию JS (≥ 1.0.1), выбранную тему, indicator-display: block и цвет. |
| Нужен только цвет иконки | indicator-display: none. |
| Выбор сбрасывается | Проверить remember_selection, уникальный стабильный group_id и доступность localStorage. |
| При переключении сцены извне кнопка не меняется | Это ожидаемо: карта не отслеживает фактические состояния сущностей. |
| Надпись обрезана | Увеличить ширину колонки/уменьшить число колонок или размер текста. |
| Содержимое не помещается по высоте | Согласовать высоту, размер иконки, шрифты, padding, отступы и индикатор. |

## 8. Версия 1.0.1

- Золотистая активная иконка и индикатор под подписью.
- Настраиваемая видимость, цвет, ширина, толщина и скругление индикатора.
- Фон активной кнопки, надпись и рамка по умолчанию наследуют соответствующие параметры обычной кнопки.
- Совместимость с предыдущим YAML карты и ключом localStorage.
- Оформление без анимаций и эффектов размытия.

Для разработчиков и воспроизведения компонента: [TECHNICAL_SPEC.md](TECHNICAL_SPEC.md).

Документация сверена с исходным кодом v1.0.1; само отображение и управление на конкретном экземпляре HA требуют проверки. Лицензия определяется владельцем репозитория.
