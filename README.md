# Datadog DEM Hands-on (RUM + Session Replay + Synthetics)

Datadog Digital Experience Monitoring を実地で学ぶためのサンプルアプリと手順書です。

- 手順書・学習記録: [GUIDE.md](GUIDE.md)
- アプリ: Express + 素のHTML/JS。意図的な「遅いAPI」「失敗するAPI」「Long Task」などを備えたミニECサイト

## クイックスタート

```bash
npm install
cp public/datadog-config.example.js public/datadog-config.js
# datadog-config.js に自分の applicationId / clientToken / site を設定
npm start
# → http://localhost:3000
```

詳細は [GUIDE.md](GUIDE.md) を参照してください。
