// ===== 1. エラー系 =====
function throwError() {
  // 未捕捉エラー → RUMが自動収集
  throw new Error('デモ用の未捕捉エラー: ボタンから発生');
}

function reportCustomError() {
  // 捕捉済みエラーを手動送信
  try {
    JSON.parse('{壊れたJSON');
  } catch (e) {
    window.DD_RUM && window.DD_RUM.addError(e, { source: 'custom-button', feature: 'json-parse-demo' });
    log('addError でカスタムエラーを送信しました');
  }
}

// ===== 2. API呼び出し (Resources) =====
async function callApi(path) {
  log(`${path} を呼び出し中...`);
  const start = performance.now();
  try {
    const res = await fetch(path);
    const ms = Math.round(performance.now() - start);
    const body = await res.json();
    if (!res.ok) {
      log(`❌ ${path} → HTTP ${res.status} (${ms}ms)\n${JSON.stringify(body)}`);
    } else {
      log(`✅ ${path} → HTTP ${res.status} (${ms}ms)\n${JSON.stringify(body)}`);
    }
  } catch (e) {
    log(`❌ ${path} → ${e.message}`);
  }
}

// ===== 3. Long Task =====
function heavyTask() {
  log('メインスレッドをブロック中...');
  const start = Date.now();
  while (Date.now() - start < 1000) { /* busy loop */ }
  log('1秒間ブロックしました (Long Taskとして記録されます)');
}

// ===== 4. カスタムアクション =====
function sendCustomAction() {
  window.DD_RUM && window.DD_RUM.addAction('apply_coupon', {
    couponCode: 'TRIAL2026',
    discount: 500,
  });
  log("addAction('apply_coupon') を送信しました");
}

// ===== ショップページ =====
async function loadProducts() {
  const ul = document.getElementById('product-list');
  const res = await fetch('/api/products');
  const items = await res.json();
  ul.innerHTML = items.map(p => `<li>${p.name} — ¥${p.price.toLocaleString()}</li>`).join('');
}

// ===== チェックアウトページ =====
function setupOrderForm() {
  document.getElementById('order-form').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const res = await fetch('/api/order', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
    const body = await res.json();
    document.getElementById('order-result').textContent = `注文完了! orderId=${body.orderId}`;
    // コンバージョンをカスタムアクションとして送信
    window.DD_RUM && window.DD_RUM.addAction('purchase_completed', { orderId: body.orderId });
  });
}

function log(msg) {
  const el = document.getElementById('log');
  if (el) el.textContent = msg;
}
