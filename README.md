# Lokio Button Group Card v1.0.1

A Home Assistant dashboard card for mutually exclusive scene and script selection. No helper entities or external card dependencies required. Selection is stored locally in the browser, not synchronized across devices. Selecting a different button does not stop running scripts.

## Installation (HACS)

1. Open HACS → Custom repositories.
2. Add the URL of this GitHub repository with category Dashboard (Lovelace).
3. Download Lokio Button Group Card and reload the frontend.
4. Check that the JavaScript module resource is registered (normally HACS adds it automatically).

## Configuration

```yaml
type: custom:lokio-button-group-card
group_id: living_room
columns: 5
remember_selection: true
buttons:
- id: bright
  name: Яркий
  icon: mdi:brightness-7
  tap_action:
    action: perform-action
    perform_action: scene.turn_on
    target:
      entity_id: scene.living_room_bright
- id: cozy
  name: Уют
  icon: mdi:lamp
  tap_action:
    action: perform-action
    perform_action: scene.turn_on
    target:
      entity_id: scene.living_room_cozy
- id: cinema
  name: Кино
  icon: mdi:movie-open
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

Use a unique `group_id` per group and unique button IDs within each group. Replace the example entity IDs with your own. `columns` controls the number of columns; the number of buttons is determined by the list. `remember_selection` enables local persistence.

## Theme

The card works with CSS theme variables. Example Lokio themes are in `examples/`; merge the button-group settings into your own theme and reload themes. HACS installs the JavaScript card, not the example themes.

```yaml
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

## v1.0.1

- Added a configurable active-button indicator below the label.
- Inactive buttons reserve the same indicator space. Set `lokio-button-group-indicator-display: none` to hide it.
- Updated example themes to keep the same background and border for active and inactive buttons.
- Existing dashboard configuration and saved selection remain compatible.
