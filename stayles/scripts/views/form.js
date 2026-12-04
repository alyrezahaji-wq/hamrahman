import { TYPES, DIS, VL, fieldsOf } from '../config.js';
import { esc } from '../helpers.js';

export function profileFormPage(type, p) {
  const d = p || { fields: {}, vis: {}, diseases: [], name: '', type };
  const diseases = d.diseases || [];

  return `
    <div class="card f" style="max-width:640px">
      <h2 style="margin-top:0">${TYPES[type].ico} ${p ? 'ویرایش' : 'ساخت'} پروفایل ${TYPES[type].label}</h2>
      <form id="pf" data-type="${type}" data-id="${p ? p.id : ''}">
        <label>نام *</label><input name="name" required value="${esc(d.name)}">
        ${type === 'person' ? `
          <label>بیماری‌ها (چندانتخابی)</label>
          <div>${DIS.map(x => `<label class="chk"><input type="checkbox" name="dis" value="${esc(x)}" ${diseases.includes(x) ? 'checked' : ''}>${x}</label>`).join('')}</div>
          <label>بیماری سفارشی (با ویرگول جدا کنید)</label>
          <input name="custom" value="${esc(diseases.filter(x => !DIS.includes(x)).join('، '))}">
        ` : ''}
        ${fieldsOf(type).map(([k, l, kind, v, mode]) => {
          const val = d.fields[k] ?? '', vv = d.vis[k] || v;
          const inp = kind === 'a' 
            ? `<textarea name="f_${k}" rows="2">${esc(val)}</textarea>`
            : `<input name="f_${k}" type="${kind === 'd' ? 'date' : 'text'}" ${mode === 'tel' ? 'inputmode="tel"' : ''} value="${esc(val)}">`;
          return `
            <label>${l}</label>
            <div class="row">
              <div style="flex:1;min-width:160px">${inp}</div>
              <select class="vis" name="v_${k}">
                ${Object.entries(VL).map(([a, b]) => `<option value="${a}" ${vv === a ? 'selected' : ''}>${b}</option>`).join('')}
              </select>
            </div>
          `;
        }).join('')}
        <br>
        <button class="btn g">ذخیره</button> <a class="btn o" href="#dash">انصراف</a>
      </form>
    </div>
  `;
}