// Lokio Button Group Card v1.0.1
class LokioButtonGroupCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({mode: 'open'});
    this._busy = false;
  }
  setConfig(config) {
    if (!config.group_id || !Array.isArray(config.buttons) || !config.buttons.length) throw Error('Укажите group_id и buttons');
    const columns = config.columns ?? config.buttons.length;
    if (!Number.isInteger(columns) || columns < 1) throw Error('columns: целое число больше 0');
    const ids = config.buttons.map((b,i)=>String(b.id ?? i));
    if (new Set(ids).size !== ids.length) throw Error('ID кнопок должны быть уникальны');
    this._config = config;
    this._ids = ids;
    this._key = `lokio-button-group:${config.group_id}`;
    this._active = null;
    if (config.remember_selection !== false) {
      try { this._active = localStorage.getItem(this._key); } catch (_) {}
    }
    if (!ids.includes(this._active)) this._active = null;
    this.shadowRoot.innerHTML = `<style>
      :host {display:block; min-width:0;}
      .group {display:grid; grid-template-columns:repeat(${columns},minmax(0,1fr)); gap:var(--lokio-button-group-gap,8px); background:var(--lokio-button-group-background,transparent);}
      button {font:inherit; font-size:var(--lokio-button-group-font-size,13px); font-weight:var(--lokio-button-group-font-weight,500); color:var(--lokio-button-group-text-color,var(--primary-text-color)); background:var(--lokio-button-group-button-background,var(--ha-card-background)); border:var(--lokio-button-group-border,none); border-radius:var(--lokio-button-group-button-radius,12px); min-width:0; height:var(--lokio-button-group-button-height,65px); padding:var(--lokio-button-group-padding,4px); box-sizing:border-box; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:var(--lokio-button-group-content-gap,4px); cursor:pointer; touch-action:manipulation; box-shadow:var(--lokio-button-group-shadow,none);}
      ha-icon {flex:none;--mdc-icon-size:var(--lokio-button-group-icon-size,24px); color:var(--lokio-button-group-icon-color,var(--secondary-text-color));}
      button[aria-pressed=true] {background:var(--lokio-button-group-active-background,var(--lokio-button-group-button-background,var(--ha-card-background))); color:var(--lokio-button-group-active-text-color,var(--lokio-button-group-text-color,var(--primary-text-color))); border:var(--lokio-button-group-active-border,var(--lokio-button-group-border,none));}
      button[aria-pressed=true] ha-icon {color:var(--lokio-button-group-active-icon-color,#ffd166);}
      button::after {content:""; display:var(--lokio-button-group-indicator-display,block); width:var(--lokio-button-group-indicator-width,22px); max-width:100%; height:var(--lokio-button-group-indicator-height,2px); flex:none; border-radius:var(--lokio-button-group-indicator-radius,2px); background:transparent;}
      button[aria-pressed=true]::after {background:var(--lokio-button-group-indicator-color,#ffd166);}
      button:focus-visible {outline:2px solid currentColor; outline-offset:-3px;}
      span {flex:none; line-height:1.15; max-width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;}
      .error {color:var(--error-color,#b00020); font-size:12px;}
      .error:empty {display:none;}
    </style><div class="group" role="group"></div><div class="error" role="alert"></div>`;
    const group = this.shadowRoot.querySelector('.group');
    group.setAttribute('aria-label',config.name || 'Выбор режима');
    this._buttons = config.buttons.map((b,i)=>{
      const el = document.createElement('button'); el.type='button';
      if (b.icon) {const icon=document.createElement('ha-icon'); icon.setAttribute('icon',b.icon); el.append(icon);}
      if (b.name) {const label=document.createElement('span'); label.textContent=b.name; el.append(label);}
      el.setAttribute('aria-label',b.name || b.icon || `Кнопка ${i+1}`);
      el.addEventListener('click',()=>this._select(i)); group.append(el); return el;
    });
    this._paint();
  }
  set hass(value) {this._hass=value;}
  _paint() {this._buttons?.forEach((b,i)=>b.setAttribute('aria-pressed',String(this._ids[i]===this._active)));}
  async _select(i) {
    if (this._busy || !this._hass) return;
    const config=this._config, key=this._key, id=this._ids[i];
    const action=config.buttons[i].tap_action || {action:'none'};
    const error=this.shadowRoot.querySelector('.error'); error.textContent='';
    this._busy=true;
    try {
      switch(action.action) {
        case 'perform-action': case 'call-service': {
          const service=action.perform_action || action.service;
          if (typeof service!=='string' || !/^[\w]+\.[\w]+$/.test(service)) throw Error('Укажите domain.service');
          const [domain,name]=service.split('.');
          await this._hass.callService(domain,name,action.data || action.service_data || {},action.target); break;
        }
        case 'toggle': {
          const entity=action.entity || config.buttons[i].entity;
          if (!entity) throw Error('Укажите entity');
          await this._hass.callService('homeassistant','toggle',{}, {entity_id:entity}); break;
        }
        case 'none': break;
        default: throw Error(`Действие ${action.action} не поддерживается`);
      }
      if (config!==this._config) return;
      this._active=id;
      if (config.remember_selection!==false) {try {localStorage.setItem(key,id);} catch (_) {}}
      this._paint();
    } catch(e) {error.textContent=e.message || String(e);}
    finally {this._busy=false;}
  }
  getCardSize() {return Math.ceil((this._config?.buttons.length || 1)/(this._config?.columns || this._config?.buttons.length || 1))*2;}
}
if (!customElements.get('lokio-button-group-card')) customElements.define('lokio-button-group-card',LokioButtonGroupCard);
window.customCards = window.customCards || [];
window.customCards.push({type:'lokio-button-group-card',name:'Lokio Button Group',description:'Группа кнопок с единственным выбором'});
