# Datadog DEM ハンズオンガイド — RUM + Session Replay

学習用サンプルアプリ (`rum-hands-on`) を使って、Datadog Digital Experience Monitoring の中核である **Real User Monitoring (RUM)** と **Session Replay** を実地で体験するガイドです。所要時間はおよそ60〜90分です。

---

## 全体の流れ

1. Datadog側でRUMアプリケーションを作成する (5分)
2. サンプルアプリに認証情報を設定して起動する (10分)
3. アプリを操作してテレメトリを発生させる (15分)
4. RUM Explorerでデータを確認する (20分)
5. Session Replayで録画を見る (10分)
6. パフォーマンス指標とダッシュボードを見る (15分)
7. 発展課題 (任意)

---

## Step 1: DatadogでRUMアプリケーションを作成

1. Datadogにログインし、左メニューの **Digital Experience → Performance Summary** (または **RUM Applications**) へ移動。初めての場合は **Add an Application** が表示されます。直接 https://app.datadoghq.com/rum/list (自分のサイトのドメインに読み替え) でもOK。
2. アプリケーションタイプで **JS** を選択。
3. 名前に `rum-hands-on` と入力して **Create Application**。
4. 発行された **applicationId** と **clientToken** を控える。この画面のスニペットは後で使わないので閉じてよい (アプリに組み込み済みのため)。

> 自分の「Datadogサイト」を確認しておくこと。ブラウザのURLが `app.datadoghq.com` なら site は `datadoghq.com`、`ap1.datadoghq.com` なら `ap1.datadoghq.com` です。

## Step 2: サンプルアプリの設定と起動

1. `public/datadog-config.js` を開き、3か所を書き換える:

   ```js
   applicationId: '<Step1で控えたID>',
   clientToken: '<Step1で控えたトークン>',
   site: 'datadoghq.com',   // 自分のサイトに合わせる
   cdnRegion: 'us1',        // site に対応: datadoghq.com→us1, ap1→ap1, us5→us5, eu→eu
   ```

2. ターミナルでこのフォルダに移動し、起動:

   ```
   cd rum-hands-on
   npm install
   npm start
   ```

3. ブラウザで http://localhost:3000 を開く。
4. 開発者ツールのConsoleに `[Datadog] RUM initialized` と出ていれば成功。Networkタブで `datadog-rum.js` の読み込みと、`browser-intake-datadoghq.com` 系への送信 (batchリクエスト) が見えることも確認。

> **つまずきポイント**: データが届かない場合はほぼ `site` / `cdnRegion` の不一致か、広告ブロッカーによる送信ブロックです。シークレットウィンドウ+拡張機能オフで試してください。

## Step 3: テレメトリを発生させる操作シナリオ

RUMは「セッション」単位でデータを集めます。以下を1つの流れとして操作してください:

1. **ホーム**で「正常なAPI」「遅いAPI (3秒)」「失敗するAPI (500)」を順にクリック
2. 「未捕捉エラーを投げる」「カスタムエラーを送信」をクリック
3. 「メインスレッドを1秒ブロック」をクリック
4. 「クーポン適用アクションを送信」をクリック
5. ナビから**ショップ**へ移動 (→ View遷移 + 商品API呼び出し)
6. **チェックアウト**へ移動し、フォームにダミー情報を入力して「注文を確定する」
7. 2〜3分待つ (データ反映のラグがあります)

## Step 4: RUM Explorerでデータを確認

**Digital Experience → RUM Explorer** (または Sessions & Replays) を開き、`service:rum-hands-on` で絞り込み:

- **Sessions**: 自分のセッションが1件見える。クリックすると時系列でView/Action/Error/Resourceが並ぶ
- **Views**: `index.html` `shop.html` `checkout.html` の3ビュー。Loading Time等を確認
- **Actions**: 自動収集されたクリック (`未捕捉エラーを投げる` などボタン名で記録) と、カスタムの `apply_coupon` `purchase_completed`
- **Errors**: 未捕捉エラーと addError の2種類。**Error Tracking** 画面でグルーピングされている様子も見る
- **Resources**: `/api/slow` の duration が約3秒、`/api/error` が status 500 になっていることを確認
- **Long Tasks**: `type:long_task` で検索し、約1秒のタスクを確認

確認したい検索クエリ例:

```
service:rum-hands-on @type:error
service:rum-hands-on @type:resource @resource.status_code:>=400
service:rum-hands-on @type:action @action.name:apply_coupon
```

## Step 5: Session Replayを見る

1. **Digital Experience → Session Replays** を開く (RUM Explorerのセッション詳細から **Replay** タブでも可)
2. 自分のセッションの録画を再生。クリック位置、ページ遷移、エラー発生タイミングがタイムラインに重なって表示される
3. チェックアウトで入力した名前・カード番号が **マスクされている** ことを確認 (`defaultPrivacyLevel: 'mask-user-input'` の効果)
4. 試しに `datadog-init.js` の `defaultPrivacyLevel` を `'allow'` に変えて再操作し、違いを比較 (実務では顧客情報保護のため mask 系を推奨)

## Step 6: パフォーマンス指標とダッシュボード

- **Performance Summary**: Core Web Vitals (LCP / CLS / INP) がアプリ単位で集計される。localhostでも数回アクセスすれば値が付く
- **Out-of-the-boxダッシュボード**: Dashboards → 検索で「RUM」→ *RUM Performance Overview* 等が自動で用意されている
- セッション詳細の **Performance** タブで、各Viewのウォーターフォールを見る

## Step 7: 発展課題 (任意)

- **クロスページの計測**: `/api/flaky` を何度も叩き、エラー率をRUMダッシュボードのウィジェットにする
- **Deployment Tracking**: `version` を `1.1.0` に上げて再操作し、バージョン間比較を見る
- **Synthetic Monitoring との連携**: 同じアプリに対してSyntheticsブラウザテストを作り、「合成監視 vs 実ユーザー監視」の違いを体験 (次のテーマとしておすすめ)
- **監視アラート**: `RUM error rate` に対するMonitorを作成して通知を受ける

---

## ファイル構成

```
rum-hands-on/
├── GUIDE.md              このガイド
├── package.json
├── server.js             Express。正常/遅延/エラーAPIを提供
└── public/
    ├── datadog-config.js ★唯一編集するファイル (認証情報)
    ├── datadog-init.js   RUM SDK読み込み+初期化 (設定の解説コメント入り)
    ├── index.html        エラー/API/LongTask/カスタムアクションのデモ
    ├── shop.html         ページ遷移+一覧表示 (View計測)
    ├── checkout.html     フォーム入力 (Replayマスキング確認)
    ├── app.js            フロントロジック
    └── style.css
```

## 実施記録と学び (2026-07-11 実施 / Synthetics編)

RUM(Step 1〜5)完了後、Session ReplayからSynthetics Browser Testを生成し、Tokyoロケーションから PASSED (16/16ステップ、15秒) まで到達した。その過程での学び:

### Error Tracking

- 同じ `JSON.parse` エラーでも**ブラウザごとにメッセージが異なるため別Issueに分かれる** (Chrome: "Expected property name or '}' in JSON at position 1" / Firefox: "JSON.parse: expected property name...")。グルーピングはフィンガープリントベース
- 未捕捉エラーは複数セッション・複数回の発生が1つのIssueに正しく集約される

### Session Replay

- `setUser` で設定したユーザー名・ブラウザ・国・versionがセッションに自動付与される
- `mask-user-input` により入力値は「••••」、イベント一覧でも「click on Masked Element」と要素名まで秘匿される
- 気まぐれAPIの連打が **frustration detected (Rage Click)** として自動検知された
- **Session Summary** がセッション全体をAIで文章要約してくれる
- 無操作区間は「No activity for N seconds」として再生時に自動スキップされる

### Replay → Synthetics テスト生成

- Replay画面の **Generate Synthetic Browser Test** で操作履歴がそのままテストステップ化される (今回30ステップ)
- **実ユーザーの操作ログは過剰なので刈り込みが必要**。連打・意図的エラー操作は削除し、ハッピーパス+アサーションに整理する
- **マスクされた入力ステップは値が空になり invalid** → 保存不可。値を補完するか削除する
- Syntheticsでは入力値が結果画面に平文で残る。実務の認証情報は **Global Variables (obfuscated)** を使う
- Starting URLの設定は録画エディタではなく、**鉛筆アイコンのTest Details画面** (Advanced Optionsもここ)
- デフォルトが「28ロケーション×2デバイス×5分毎」になっていたので、学習用途ではTokyo×1デバイス×15分に絞った

### localhostを外部から監視する (ngrok)

- マネージドロケーションからlocalhostには到達できない → `ngrok http 3000` で一時公開
- ngrokは無料プランでも**アカウント登録+authtoken設定が必須** (`ngrok config add-authtoken <token>`)
- ngrok無料の警告ページ回避に、テストのAdvanced OptionsでHTTPヘッダー `ngrok-skip-browser-warning: true` を追加
- 代替: `cloudflared tunnel --url http://localhost:3000` (登録不要)。実務では **Private Location** が正攻法

### 実行結果の読み方

- ステップごとにスクリーンショット・所要時間・Core Web Vitalsが記録される
- 「メインスレッドを1秒ブロック」の影響で **INP が 1.02s に悪化**し警告表示。Long Task→INP悪化の因果が数値で確認できた (LCP 0.24s / CLS 0 は良好)
- ステップ中のJSエラーは検知されてもテストは失敗しない。**PASSED/FAILEDを決めるのはアサーション**
- 「Collect RUM data」を有効にすると、テスト実行自体がRUMセッションとして記録される (`@session.type:synthetics` で検索可能)

### 次にやること

- ngrokを止めて意図的にFAILEDさせ、Synthetic Monitorのアラート発報を体験する
- Performance SummaryでCore Web Vitalsの集計を見る
- API Test / Private Location / Product Analytics

---

## 参考ドキュメント

- Browser Monitoring Setup: https://docs.datadoghq.com/real_user_monitoring/application_monitoring/browser/setup/client/
- Session Replay: https://docs.datadoghq.com/session_replay/browser/
- 初期化パラメータ一覧: https://datadoghq.dev/browser-sdk/interfaces/_datadog_browser-rum.RumInitConfiguration.html
- サンプリング設定: https://docs.datadoghq.com/real_user_monitoring/guide/sampling-browser-plans/
