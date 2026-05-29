// ────────────────────────────────────────
//  STATE
// ────────────────────────────────────────
let current      = '0';
let expression   = '';
let operator     = null;
let prevValue    = null;
let justEvaled   = false;
let angleInDeg   = true;
let memory       = 0;
let history      = [];
let currentMode  = 'basic';
let histOpen     = false;
 
const exprEl   = document.getElementById('expr');
const resultEl = document.getElementById('result');
const angEl    = document.getElementById('angleMode');
const memEl    = document.getElementById('memInd');
 
// ────────────────────────────────────────
//  DISPLAY
// ────────────────────────────────────────
function updateDisplay(){
  const len = current.length;
  resultEl.className = 'result-line';
  if(len > 12)      resultEl.classList.add('sml');
  else if(len > 8)  resultEl.classList.add('med');
  else              resultEl.classList.add('big');
 
  resultEl.textContent  = formatNumber(current);
  exprEl.textContent    = expression || current;
}
 
function formatNumber(n){
  const num = parseFloat(n);
  if(isNaN(num)) return n;
  // Don't add commas mid-entry (while typing)
  if(n.endsWith('.') || n.endsWith('.0') || justEvaled === false){
    if(!justEvaled && n.includes('.')) return n;
    const parts = parseFloat(n).toLocaleString('en-US',{maximumFractionDigits:10});
    return n.endsWith('.') ? n : parts;
  }
  return parseFloat(n).toLocaleString('en-US',{maximumFractionDigits:10});
}
 
function pulse(){
  resultEl.classList.remove('pulse');
  void resultEl.offsetWidth;
  resultEl.classList.add('pulse');
}
 
// ────────────────────────────────────────
//  CORE INPUT
// ────────────────────────────────────────
function inputNum(n){
  if(justEvaled){ current = n; expression = ''; justEvaled = false; }
  else if(current === '0') current = n;
  else if(current.length < 16) current += n;
  pulse();
  updateDisplay();
}
 
function inputDot(){
  if(justEvaled){ current = '0.'; justEvaled = false; }
  else if(!current.includes('.')) current += '.';
  updateDisplay();
}
 
function inputOp(op){
  const val = parseFloat(current);
  if(operator && !justEvaled){
    const res = compute(prevValue, val, operator);
    current = String(res);
    expression = formatNumber(current) + ' ' + op;
    prevValue = res;
  } else {
    prevValue = val;
    expression = formatNumber(current) + ' ' + op;
  }
  operator = op;
  justEvaled = true;
  updateDisplay();
}
 
function compute(a, b, op){
  switch(op){
    case '+': return round(a + b);
    case '−': return round(a - b);
    case '×': return round(a * b);
    case '÷': return b === 0 ? 'Error' : round(a / b);
    case '^': return round(Math.pow(a, b));
  }
}
 
function round(n){ return Math.round(n * 1e10) / 1e10; }
 
function calculate(){
  if(!operator || prevValue === null) return;
  const val = parseFloat(current);
  const fullExpr = expression + ' ' + formatNumber(current);
  const res = compute(prevValue, val, operator);
  addHistory(fullExpr, res);
  expression = fullExpr + ' =';
  current = String(res);
  operator = null;
  prevValue = null;
  justEvaled = true;
  pulse();
  updateDisplay();
}
 
function clearAll(){
  current = '0'; expression = ''; operator = null;
  prevValue = null; justEvaled = false;
  updateDisplay();
}
 
function backspace(){
  if(justEvaled){ clearAll(); return; }
  current = current.length > 1 ? current.slice(0,-1) : '0';
  updateDisplay();
}
 
function toggleSign(){
  if(current === '0') return;
  current = String(parseFloat(current) * -1);
  updateDisplay();
}
 
function percentage(){
  current = String(round(parseFloat(current) / 100));
  pulse();
  updateDisplay();
}
 
// ────────────────────────────────────────
//  SCIENTIFIC
// ────────────────────────────────────────
function toRad(d){ return d * Math.PI / 180; }
function toDeg(r){ return r * 180 / Math.PI; }
 
function sciFunc(fn){
  const x = parseFloat(current);
  let r;
  const label = {
    sin:'sin',cos:'cos',tan:'tan',
    asin:'sin⁻¹',acos:'cos⁻¹',atan:'tan⁻¹',
    log:'log',ln:'ln',sqrt:'√',cbrt:'∛',
    pow2:'²',pow3:'³',inv:'1/',abs:'|',fact:'!'
  };
  switch(fn){
    case 'sin':  r = round(Math.sin(angleInDeg ? toRad(x) : x)); break;
    case 'cos':  r = round(Math.cos(angleInDeg ? toRad(x) : x)); break;
    case 'tan':  r = round(Math.tan(angleInDeg ? toRad(x) : x)); break;
    case 'asin': r = angleInDeg ? round(toDeg(Math.asin(x))) : round(Math.asin(x)); break;
    case 'acos': r = angleInDeg ? round(toDeg(Math.acos(x))) : round(Math.acos(x)); break;
    case 'atan': r = angleInDeg ? round(toDeg(Math.atan(x))) : round(Math.atan(x)); break;
    case 'log':  r = x <= 0 ? 'Error' : round(Math.log10(x)); break;
    case 'ln':   r = x <= 0 ? 'Error' : round(Math.log(x)); break;
    case 'sqrt': r = x < 0 ? 'Error' : round(Math.sqrt(x)); break;
    case 'cbrt': r = round(Math.cbrt(x)); break;
    case 'pow2': r = round(x * x); break;
    case 'pow3': r = round(x * x * x); break;
    case 'inv':  r = x === 0 ? 'Error' : round(1 / x); break;
    case 'abs':  r = Math.abs(x); break;
    case 'fact': r = factorial(Math.round(x)); break;
    default: return;
  }
  const exprStr = label[fn] + '(' + formatNumber(current) + ')';
  addHistory(exprStr, r);
  expression = exprStr + ' =';
  current = String(r);
  justEvaled = true;
  pulse();
  updateDisplay();
}
 
function sciInput(sym){
  if(sym === 'π'){ current = String(Math.PI.toFixed(10)); justEvaled = true; }
  else if(sym === 'e'){ current = String(Math.E.toFixed(10)); justEvaled = true; }
  else if(sym === '^'){ inputOp('^'); return; }
  pulse();
  updateDisplay();
}
 
function factorial(n){
  if(n < 0 || n > 170) return 'Error';
  if(n === 0 || n === 1) return 1;
  let r = 1; for(let i=2;i<=n;i++) r *= i; return r;
}
 
// ────────────────────────────────────────
//  ANGLE MODE
// ────────────────────────────────────────
function toggleAngle(){
  angleInDeg = !angleInDeg;
  angEl.textContent = angleInDeg ? 'DEG' : 'RAD';
}
 
// ────────────────────────────────────────
//  MEMORY
// ────────────────────────────────────────
function memStore(){
  memory = parseFloat(current) || 0;
  memEl.classList.add('show');
}
function memRecall(){
  current = String(memory);
  justEvaled = true;
  pulse();
  updateDisplay();
}
 
// ────────────────────────────────────────
//  HISTORY
// ────────────────────────────────────────
function addHistory(expr, result){
  history.unshift({ expr, result });
  if(history.length > 20) history.pop();
  renderHistory();
}
 
function renderHistory(){
  const el = document.getElementById('historyList');
  if(history.length === 0){
    el.innerHTML = '<div class="history-empty">No calculations yet</div>'; return;
  }
  el.innerHTML = history.map((h,i) =>
    `<div class="history-item" onclick="loadHistory(${i})">
      <span class="hi-expr">${h.expr}</span>
      <span class="hi-result">= ${h.result}</span>
    </div>`
  ).join('');
}
 
function loadHistory(i){
  current = String(history[i].result);
  justEvaled = true;
  pulse();
  updateDisplay();
}
 
function clearHistory(){
  history = [];
  renderHistory();
  document.getElementById('historyPanel').classList.remove('open');
  histOpen = false;
}
 
function toggleHistory(){
  histOpen = !histOpen;
  document.getElementById('historyPanel').classList.toggle('open', histOpen);
}
 
// ────────────────────────────────────────
//  MODE SWITCHING
// ────────────────────────────────────────
function switchMode(mode){
  currentMode = mode;
  document.getElementById('tab-basic').classList.toggle('active', mode === 'basic');
  document.getElementById('tab-sci').classList.toggle('active',   mode === 'sci');
  document.getElementById('tab-hist').classList.remove('active');
  document.getElementById('sciPanel').classList.toggle('open', mode === 'sci');
  if(histOpen && mode !== 'hist'){ /* keep history state */ }
}
 
// ────────────────────────────────────────
//  KEYBOARD SUPPORT
// ────────────────────────────────────────
document.addEventListener('keydown', e => {
  if('0123456789'.includes(e.key)) inputNum(e.key);
  else if(e.key === '.') inputDot();
  else if(e.key === '+') inputOp('+');
  else if(e.key === '-') inputOp('−');
  else if(e.key === '*') inputOp('×');
  else if(e.key === '/') { e.preventDefault(); inputOp('÷'); }
  else if(e.key === 'Enter' || e.key === '=') calculate();
  else if(e.key === 'Backspace') backspace();
  else if(e.key === 'Escape') clearAll();
  else if(e.key === '%') percentage();
  else if(e.key === 's') sciFunc('sin');
  else if(e.key === 'c') sciFunc('cos');
  else if(e.key === 't') sciFunc('tan');
  else if(e.key === 'l') sciFunc('log');
  else if(e.key === 'q') sciFunc('sqrt');
});
 
// ────────────────────────────────────────
//  RIPPLE EFFECT
// ────────────────────────────────────────
document.querySelectorAll('.btn').forEach(btn => {
  btn.addEventListener('pointerdown', function(e){
    const r = document.createElement('span');
    r.className = 'ripple';
    const rect = this.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    r.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX-rect.left-size/2}px;top:${e.clientY-rect.top-size/2}px;`;
    this.appendChild(r);
    setTimeout(() => r.remove(), 500);
  });
});
 
// Init
updateDisplay();