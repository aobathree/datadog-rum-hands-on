// Datadog RUM 学習用サンプルサーバー
// 意図的に「遅いAPI」「失敗するAPI」を用意し、RUMのResource/Error計測を体験する
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// 正常なAPI: 商品一覧
const products = [
  { id: 1, name: 'モニタリング入門書', price: 2800 },
  { id: 2, name: 'ダッシュボード構築ガイド', price: 3200 },
  { id: 3, name: 'SREハンドブック', price: 4500 },
];
app.get('/api/products', (req, res) => {
  res.json(products);
});

// 遅いAPI: 3秒待ってから応答 → RUMのResource durationで観測できる
app.get('/api/slow', (req, res) => {
  setTimeout(() => res.json({ message: '3秒かかりました' }), 3000);
});

// 必ず失敗するAPI: 500エラー → RUMのerror/failed resourceで観測できる
app.get('/api/error', (req, res) => {
  res.status(500).json({ error: 'Internal Server Error (意図的なエラー)' });
});

// 気まぐれAPI: 50%の確率で失敗
app.get('/api/flaky', (req, res) => {
  if (Math.random() < 0.5) {
    res.status(503).json({ error: 'Service Unavailable (運が悪かった)' });
  } else {
    res.json({ message: '今回は成功' });
  }
});

// 注文API: フォーム送信先
app.post('/api/order', (req, res) => {
  setTimeout(() => res.json({ orderId: Math.floor(Math.random() * 100000), status: 'accepted' }), 500);
});

app.listen(PORT, () => {
  console.log(`サンプルアプリ起動: http://localhost:${PORT}`);
});
