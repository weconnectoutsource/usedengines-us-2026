// Branded form controls.
// - Replaces the OS dropdown of every quote-form <select> with a consistent listbox.
//   The native <select> stays in the DOM (invisible, still sized by existing CSS) so form
//   submission, required validation and the vehicle-lookup script in site.js keep working.
// - Replaces the browser's validation bubbles with inline, branded field errors.

const valueDesc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
const indexDesc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'selectedIndex');
const finePointer = matchMedia('(pointer: fine)');
const SEARCH_THRESHOLD = 10;
let uid = 0;
let openSelect = null;

const chevron = '<svg class="ue-select-chevron" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 7.5 5 5 5-5"/></svg>';
const check = '<svg class="ue-select-check" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4.5 10.5 3.5 3.5 7.5-8"/></svg>';

const labelText = label => [...label.childNodes].filter(n => n.nodeType === Node.TEXT_NODE).map(n => n.textContent).join(' ').replace(/\s+/g, ' ').trim();

function wrapLabelText(label, id) {
  const node = [...label.childNodes].find(n => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
  if (!node) return null;
  const span = document.createElement('span');
  span.className = 'ue-field-label';
  span.id = id;
  span.textContent = node.textContent.trim();
  node.replaceWith(span);
  return span;
}

class BrandedSelect {
  constructor(select) {
    this.select = select;
    this.id = `ue-select-${++uid}`;
    this.items = [];
    this.view = [];
    this.active = -1;
    this.typed = '';
    this.typedAt = 0;

    const label = select.closest('label');
    this.name = label ? labelText(label).replace(/\s*\(optional\)\s*/i, '') : select.name;
    const labelEl = label && wrapLabelText(label, `${this.id}-label`);

    this.wrap = document.createElement('span');
    this.wrap.className = 'ue-select';
    select.before(this.wrap);

    this.trigger = document.createElement('button');
    this.trigger.type = 'button';
    this.trigger.className = 'ue-select-trigger';
    this.trigger.id = `${this.id}-trigger`;
    this.trigger.setAttribute('role', 'combobox');
    this.trigger.setAttribute('aria-haspopup', 'listbox');
    this.trigger.setAttribute('aria-expanded', 'false');
    this.trigger.setAttribute('aria-controls', `${this.id}-list`);
    if (labelEl) this.trigger.setAttribute('aria-labelledby', `${labelEl.id} ${this.id}-value`);
    if (select.required) this.trigger.setAttribute('aria-required', 'true');
    this.trigger.innerHTML = `<span class="ue-select-value" id="${this.id}-value"></span>${chevron}`;
    this.valueEl = this.trigger.firstElementChild;

    this.wrap.append(this.trigger, select);
    select.classList.add('ue-select-native');
    select.tabIndex = -1;
    select.setAttribute('aria-hidden', 'true');

    this.pop = document.createElement('div');
    this.pop.className = 'ue-select-pop';
    this.pop.hidden = true;
    this.search = document.createElement('input');
    this.search.type = 'search';
    this.search.className = 'ue-select-search';
    this.search.placeholder = `Search ${this.name.toLowerCase()}`;
    this.search.setAttribute('aria-label', `Search ${this.name.toLowerCase()}`);
    this.search.setAttribute('aria-controls', `${this.id}-list`);
    this.search.setAttribute('autocomplete', 'off');
    this.list = document.createElement('ul');
    this.list.className = 'ue-select-list';
    this.list.id = `${this.id}-list`;
    this.list.setAttribute('role', 'listbox');
    if (labelEl) this.list.setAttribute('aria-labelledby', labelEl.id);
    this.pop.append(this.search, this.list);
    document.body.append(this.pop);

    this.hookValue();
    this.bind();
    this.syncMetrics();
    this.build();
    this.refresh();
  }

  // Keep the trigger in step when site.js sets .value / .selectedIndex directly (no change event).
  hookValue() {
    const self = this;
    Object.defineProperty(this.select, 'value', { configurable: true, get() { return valueDesc.get.call(this); }, set(v) { valueDesc.set.call(this, v); self.refresh(); } });
    Object.defineProperty(this.select, 'selectedIndex', { configurable: true, get() { return indexDesc.get.call(this); }, set(v) { indexDesc.set.call(this, v); self.refresh(); } });
    let queued = false;
    new MutationObserver(() => {
      if (queued) return;
      queued = true;
      queueMicrotask(() => { queued = false; this.build(); this.refresh(); if (this.isOpen) this.render(); });
    }).observe(this.select, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['disabled', 'selected', 'label'] });
  }

  syncMetrics() {
    const cs = getComputedStyle(this.select);
    this.trigger.style.setProperty('--ue-select-fs', cs.fontSize);
    this.trigger.style.setProperty('--ue-select-pad', cs.paddingLeft);
    this.trigger.style.setProperty('--ue-select-radius', cs.borderTopLeftRadius);
  }

  bind() {
    this.trigger.addEventListener('click', () => {
      if (this.skipClick) { this.skipClick = false; return; }
      this.isOpen ? this.close() : this.open();
    });
    this.trigger.addEventListener('keydown', e => this.onKey(e, false));
    this.search.addEventListener('keydown', e => this.onKey(e, true));
    this.search.addEventListener('input', () => { this.render(this.search.value); this.setActive(0); });
    this.select.addEventListener('change', () => this.refresh());
    this.select.addEventListener('focus', () => this.trigger.focus());
    this.list.addEventListener('pointerdown', e => e.preventDefault());
    this.list.addEventListener('pointermove', e => {
      const li = e.target.closest('li[role="option"]');
      if (li && +li.dataset.index !== this.active) this.setActive(+li.dataset.index, false);
    });
    this.list.addEventListener('click', e => {
      const li = e.target.closest('li[role="option"]');
      if (li) this.choose(+li.dataset.index);
    });
  }

  get isOpen() { return !this.pop.hidden; }

  build() {
    this.items = [...this.select.options]
      .filter(o => o.value !== '' || !this.select.required)
      .map(o => ({ value: o.value, text: o.value === '' ? `No ${this.name.toLowerCase()}` : o.textContent.trim(), disabled: o.disabled }));
  }

  refresh() {
    const opt = this.select.selectedOptions[0];
    const hasValue = !!this.select.value;
    const ph = [...this.select.options].find(o => o.value === '');
    this.valueEl.textContent = opt ? opt.textContent.trim() : (ph ? ph.textContent.trim() : `Select ${this.name.toLowerCase()}`);
    this.trigger.classList.toggle('is-placeholder', !hasValue);
    const empty = !this.items.some(i => i.value !== '');
    this.trigger.classList.toggle('is-empty', empty);
    if (hasValue) this.clearError();
  }

  emptyMessage() {
    const grid = this.select.closest('.form-grid');
    const selects = grid ? [...grid.querySelectorAll('select')] : [];
    const prev = selects[selects.indexOf(this.select) - 1];
    if (prev && !prev.value) {
      const prevLabel = prev.closest('label');
      return `Select ${(prevLabel ? labelText(prevLabel) || prevLabel.textContent : prev.name).trim().toLowerCase()} first`;
    }
    return 'No options available';
  }

  render(filter = '') {
    const q = filter.trim().toLowerCase();
    this.view = this.items.filter(i => !q || i.text.toLowerCase().includes(q));
    this.list.replaceChildren();
    if (!this.items.some(i => i.value !== '')) {
      const li = document.createElement('li');
      li.className = 'ue-select-empty';
      li.textContent = this.emptyMessage();
      this.list.append(li);
      return;
    }
    if (!this.view.length) {
      const li = document.createElement('li');
      li.className = 'ue-select-empty';
      li.textContent = 'No matches';
      this.list.append(li);
      return;
    }
    const current = this.select.value;
    this.view.forEach((item, index) => {
      const li = document.createElement('li');
      li.id = `${this.id}-opt-${index}`;
      li.setAttribute('role', 'option');
      li.dataset.index = index;
      li.setAttribute('aria-selected', String(item.value === current));
      if (item.disabled) li.setAttribute('aria-disabled', 'true');
      li.innerHTML = `<span></span>${check}`;
      li.firstChild.textContent = item.text;
      this.list.append(li);
    });
  }

  setActive(index, scroll = true) {
    const options = this.list.querySelectorAll('li[role="option"]');
    if (!options.length) { this.active = -1; this.activeHost().removeAttribute('aria-activedescendant'); return; }
    this.active = Math.max(0, Math.min(index, options.length - 1));
    options.forEach((li, i) => li.classList.toggle('is-active', i === this.active));
    const li = options[this.active];
    this.activeHost().setAttribute('aria-activedescendant', li.id);
    if (scroll) li.scrollIntoView({ block: 'nearest' });
  }

  activeHost() { return this.search.isConnected && document.activeElement === this.search ? this.search : this.trigger; }

  open() {
    if (openSelect && openSelect !== this) openSelect.close(false);
    openSelect = this;
    this.syncMetrics();
    this.build();
    const searchable = this.items.length > SEARCH_THRESHOLD;
    this.search.hidden = !searchable;
    this.search.value = '';
    this.render();
    this.pop.hidden = false;
    this.trigger.setAttribute('aria-expanded', 'true');
    this.wrap.classList.add('is-open');
    this.position();
    const selected = this.view.findIndex(i => i.value === this.select.value);
    if (searchable && finePointer.matches) this.search.focus({ preventScroll: true });
    this.setActive(selected >= 0 ? selected : 0);
    addEventListener('scroll', this.onScroll, true);
    addEventListener('resize', this.onScroll);
    document.addEventListener('pointerdown', this.onOutside, true);
  }

  close(focusTrigger = true) {
    if (!this.isOpen) return;
    this.pop.hidden = true;
    this.trigger.setAttribute('aria-expanded', 'false');
    this.trigger.removeAttribute('aria-activedescendant');
    this.search.removeAttribute('aria-activedescendant');
    this.wrap.classList.remove('is-open');
    if (openSelect === this) openSelect = null;
    removeEventListener('scroll', this.onScroll, true);
    removeEventListener('resize', this.onScroll);
    document.removeEventListener('pointerdown', this.onOutside, true);
    if (focusTrigger) this.trigger.focus({ preventScroll: true });
  }

  onScroll = e => {
    if (e && e.type === 'scroll' && this.pop.contains(e.target)) return;
    const r = this.trigger.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) { this.close(false); return; }
    this.position();
  };

  onOutside = e => {
    if (this.pop.contains(e.target) || this.wrap.contains(e.target)) return;
    this.close(false);
  };

  position() {
    const r = this.trigger.getBoundingClientRect();
    const gap = 6, edge = 8;
    const width = Math.max(r.width, 220);
    const below = innerHeight - r.bottom - gap - edge;
    const above = r.top - gap - edge;
    const placeAbove = below < 240 && above > below;
    const room = Math.max(160, Math.min(360, placeAbove ? above : below));
    this.pop.style.width = `${Math.min(width, innerWidth - edge * 2)}px`;
    this.pop.style.left = `${Math.min(Math.max(edge, r.left), innerWidth - Math.min(width, innerWidth - edge * 2) - edge)}px`;
    this.pop.style.maxHeight = `${room}px`;
    if (placeAbove) { this.pop.style.top = 'auto'; this.pop.style.bottom = `${innerHeight - r.top + gap}px`; }
    else { this.pop.style.bottom = 'auto'; this.pop.style.top = `${r.bottom + gap}px`; }
    this.pop.classList.toggle('is-above', placeAbove);
  }

  choose(index) {
    const item = this.view[index];
    if (!item || item.disabled) return;
    if (valueDesc.get.call(this.select) !== item.value) {
      valueDesc.set.call(this.select, item.value);
      this.select.dispatchEvent(new Event('input', { bubbles: true }));
      this.select.dispatchEvent(new Event('change', { bubbles: true }));
    }
    this.refresh();
    this.close();
  }

  typeahead(char) {
    const now = Date.now();
    this.typed = now - this.typedAt > 600 ? char : this.typed + char;
    this.typedAt = now;
    const q = this.typed.toLowerCase();
    const start = this.typed.length === 1 ? this.active + 1 : this.active;
    const order = [...this.view.keys()].map(i => (i + Math.max(0, start)) % this.view.length);
    const hit = order.find(i => this.view[i].text.toLowerCase().startsWith(q));
    if (hit !== undefined) this.setActive(hit);
  }

  onKey(e, fromSearch) {
    const { key } = e;
    if (!this.isOpen) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(key)) {
        e.preventDefault();
        this.skipClick = key === ' ' || key === 'Enter';
        this.open();
        if (key === ' ') setTimeout(() => { this.skipClick = false; }, 0);
      } else if (key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
        this.open();
        if (!fromSearch && document.activeElement !== this.search) this.typeahead(key);
      }
      return;
    }
    const count = this.list.querySelectorAll('li[role="option"]').length;
    switch (key) {
      case 'ArrowDown': e.preventDefault(); this.setActive(this.active + 1); break;
      case 'ArrowUp': e.preventDefault(); if (e.altKey) this.choose(this.active); else this.setActive(this.active - 1); break;
      case 'Home': if (!fromSearch) { e.preventDefault(); this.setActive(0); } break;
      case 'End': if (!fromSearch) { e.preventDefault(); this.setActive(count - 1); } break;
      case 'PageDown': e.preventDefault(); this.setActive(this.active + 8); break;
      case 'PageUp': e.preventDefault(); this.setActive(this.active - 8); break;
      case 'Enter': e.preventDefault(); this.skipClick = true; this.choose(this.active); setTimeout(() => { this.skipClick = false; }, 0); break;
      case ' ':
        if (fromSearch) break;
        e.preventDefault(); this.skipClick = true; this.choose(this.active); setTimeout(() => { this.skipClick = false; }, 0); break;
      case 'Escape': e.preventDefault(); e.stopPropagation(); this.close(); break;
      case 'Tab': this.close(false); break;
      default:
        if (!fromSearch && key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
          if (!this.search.hidden) { this.search.focus(); return; }
          e.preventDefault();
          this.typeahead(key);
        }
    }
  }

  showError(message) {
    this.trigger.setAttribute('aria-invalid', 'true');
    showFieldError(this.select, message, this.trigger);
  }

  clearError() {
    this.trigger.removeAttribute('aria-invalid');
    clearFieldError(this.select, this.trigger);
  }
}

// ---- Inline validation messages (replace OS bubbles) ----

function fieldMessage(el) {
  const v = el.validity;
  const label = el.closest('label');
  const name = (label ? labelText(label) || el.name : el.name).replace(/\s*\(optional\)\s*/i, '').toLowerCase();
  if (el.tagName === 'SELECT') return `Please select ${name}.`;
  if (v.valueMissing) return el.name === 'name' ? 'Please enter your name.' : `Please enter your ${name}.`;
  if (v.typeMismatch && el.type === 'email') return 'Please enter a valid email address.';
  if (v.patternMismatch || v.tooShort || v.tooLong) return el.name === 'phone' ? 'Please enter a 10-digit phone number.' : `Please check your ${name}.`;
  return el.validationMessage;
}

function showFieldError(el, message, target = el) {
  const label = el.closest('label');
  if (!label) return;
  let err = label.querySelector(':scope > .ue-field-error');
  if (!err) {
    err = document.createElement('span');
    err.className = 'ue-field-error';
    err.id = `${el.name || 'field'}-error-${++uid}`;
    label.append(err);
  }
  err.textContent = message;
  target.setAttribute('aria-invalid', 'true');
  const described = new Set((target.getAttribute('aria-describedby') || '').split(' ').filter(Boolean));
  described.add(err.id);
  target.setAttribute('aria-describedby', [...described].join(' '));
}

function clearFieldError(el, target = el) {
  const label = el.closest('label');
  const err = label && label.querySelector(':scope > .ue-field-error');
  target.removeAttribute('aria-invalid');
  if (!err) return;
  const described = (target.getAttribute('aria-describedby') || '').split(' ').filter(id => id && id !== err.id);
  if (described.length) target.setAttribute('aria-describedby', described.join(' '));
  else target.removeAttribute('aria-describedby');
  err.remove();
}

const instances = new WeakMap();
let focusQueued = false;

function enhanceForm(form) {
  for (const select of form.querySelectorAll('select')) {
    if (!instances.has(select)) instances.set(select, new BrandedSelect(select));
  }
  form.addEventListener('invalid', e => {
    const el = e.target;
    e.preventDefault();
    const branded = instances.get(el);
    const message = fieldMessage(el);
    if (branded) branded.showError(message); else showFieldError(el, message);
    if (!focusQueued) {
      focusQueued = true;
      setTimeout(() => { focusQueued = false; (branded ? branded.trigger : el).focus(); }, 0);
    }
  }, true);
  const clear = e => {
    const el = e.target;
    if (!(el instanceof HTMLElement) || !el.matches('input, textarea')) return;
    if (el.validity.valid) clearFieldError(el);
  };
  form.addEventListener('input', clear);
  form.addEventListener('change', clear);
}

function init() {
  document.querySelectorAll('.quote-form').forEach(enhanceForm);
  let t;
  addEventListener('resize', () => {
    clearTimeout(t);
    t = setTimeout(() => document.querySelectorAll('.quote-form select').forEach(s => instances.get(s)?.syncMetrics()), 120);
  });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
