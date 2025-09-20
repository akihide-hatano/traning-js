'use strict';

/* ========= 状態 ========= */
const nums = []; // 配列本体（localStorageから復元します）

/* ========= DOM取得 ========= */
const input     = document.getElementById('numInput');
const addBtn    = document.getElementById('addBtn');
const addRnd    = document.getElementById('addRandomBtn');
const undoBtn   = document.getElementById('undoBtn');
const clearBtn  = document.getElementById('clearBtn');
const themeSel  = document.getElementById('themeSel');

const items     = document.getElementById('items');
const emptyHint = document.getElementById('emptyHint');
const sumEl     = document.getElementById('sum');
const countEl   = document.getElementById('count');
const avgEl     = document.getElementById('avg');
const codeSample= document.getElementById('codeSample');

const box       = document.getElementById('codeBox');
const toggleBtn = document.getElementById('toggleCode');

/* ========= テーマ定義 ========= */
const THEMES = {
  indigo:  { btn: 'bg-indigo-600 hover:bg-indigo-500',  chip: 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-100' },
  emerald: { btn: 'bg-emerald-600 hover:bg-emerald-500', chip: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100' },
  rose:    { btn: 'bg-rose-600 hover:bg-rose-500',       chip: 'bg-rose-50 text-rose-700 ring-1 ring-rose-100' },
  slate:   { btn: 'bg-slate-700 hover:bg-slate-600',     chip: 'bg-slate-100 text-slate-800 ring-1 ring-slate-200' },
};
const ADD_BTN_BASE = 'rounded-xl text-white px-4 py-3 font-medium active:scale-[.99] transition';

let theme = localStorage.getItem('theme') || 'indigo';
themeSel.value = theme;

/* ========= 復元（nums, theme） ========= */
try {
    const saved = JSON.parse(localStorage.getItem('nums') || '[]');
    if(Array.isArray(saved)){
        for(const v of saved){
            const n = Number(v);
            if(Number.isFinite(n)) nums.push(n);
        }
    }
} catch (error) {
    // noop
}

/* ========= ユーティリティ ========= */
function calcSum(arr) {
  let s = 0;
  for (const n of arr) s += n; // ← for文が主役
  return s;
}
function setCodeSampleOnce() {
  codeSample.textContent =
`function calcSum(arr){
  let s = 0;
  for (const n of arr) s += n;
  return s;
}`;
}
function flashError(el){
    el.classList.add('ring-2','ring-rose-400','bg-rose-50');
    setTimeout(()=> el.classList.remove('ring-2','ring-rose-400','bg-rose-50'), 250);
}
function applyTheme() {
  const t = THEMES[theme] || THEMES.indigo;
  addBtn.className = `${ADD_BTN_BASE} ${t.btn}`;
  localStorage.setItem('theme', theme);
  render(); // 色を反映するため再描画
}

/* ========= 描画 ========= */
function render() {
  // リスト描画
  items.textContent = '';
  if (nums.length === 0) {
    emptyHint.classList.remove('hidden');
  } else {
    emptyHint.classList.add('hidden');
    const frag = document.createDocumentFragment();
    for (let i = 0; i < nums.length; i++) {
      const n = nums[i];
      const chip = document.createElement('span');
      chip.className = `inline-flex items-center gap-2 px-3 py-1 rounded-full ${THEMES[theme].chip}`;
      chip.innerHTML = `
        <span class="font-medium">${n}</span>
        <span class="text-[11px] text-slate-400">#${i + 1}</span>
        <button class="ml-1 text-xs px-2 py-0.5 rounded bg-slate-200 hover:bg-slate-300"
                data-del="${i}" aria-label="削除">×</button>
      `;
      frag.appendChild(chip);
    }
    items.appendChild(frag);
  }

  // 集計
  const total = calcSum(nums);
  sumEl.textContent   = total.toLocaleString('ja-JP');
  countEl.textContent = String(nums.length);
  avgEl.textContent   = nums.length ? (total / nums.length).toFixed(2) : '0.00';

  // 保存
  localStorage.setItem('nums', JSON.stringify(nums));
}

/* ========= 追加（バリデーション：整数のみOK） ========= */
function addFromInput() {
  const s = String(input.value).trim();
  input.value = '';

  if (s === '' || !/^-?\d+$/.test(s)) {
    flashError(input);
    input.focus();
    return;
  }
  const n = Number(s);
  if (!Number.isSafeInteger(n)) {
    flashError(input);
    input.focus();
    return;
  }
  nums.push(n);
  input.focus();
  render();
}

/* ========= イベント ========= */
// 追加
addBtn.addEventListener('click', addFromInput);
input.addEventListener('keydown', (e) => { if (e.key === 'Enter') addFromInput(); });

// ランダム追加 / ひとつ戻す / クリア
addRnd.addEventListener('click', () => { nums.push(Math.floor(Math.random()*90)+10); render(); });
undoBtn.addEventListener('click', () => { nums.pop(); render(); });
clearBtn.addEventListener('click', () => { nums.length = 0; render(); });

// チップの × で削除（イベント委任）
items.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-del]');
  if (!btn) return;
  const i = Number(btn.dataset.del);
  if (Number.isInteger(i)) {
    nums.splice(i, 1);
    render();
  }
});

// details の外部トグル
toggleBtn.textContent = box.open ? '折りたたむ' : '展開する';
toggleBtn.addEventListener('click', (e) => {
  e.preventDefault();
  box.open = !box.open;
});
box.addEventListener('toggle', () => {
  toggleBtn.textContent = box.open ? '折りたたむ' : '展開する';
});

// テーマ切替
themeSel.addEventListener('change', () => {
  theme = themeSel.value;
  applyTheme();
});

/* ========= 初期化 ========= */
setCodeSampleOnce();
applyTheme(); // 内部で render() も呼ばれます
