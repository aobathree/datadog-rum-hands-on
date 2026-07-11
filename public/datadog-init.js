// Datadog RUM Browser SDK (v7) を CDN async 方式で読み込み、初期化する
(function (h, o, u, n, d) {
  h = h[d] = h[d] || { q: [], onReady: function (c) { h.q.push(c); } };
  d = o.createElement(u); d.async = 1; d.src = n; d.crossOrigin = '';
  n = o.getElementsByTagName(u)[0]; n.parentNode.insertBefore(d, n);
})(window, document, 'script',
  'https://www.datadoghq-browser-agent.com/' + window.DD_CONFIG.cdnRegion + '/v7/datadog-rum.js',
  'DD_RUM');

window.DD_RUM.onReady(function () {
  if (window.DD_CONFIG.applicationId === 'YOUR_APPLICATION_ID') {
    console.warn('[Datadog] datadog-config.js に applicationId / clientToken を設定してください');
    return;
  }

  window.DD_RUM.init({
    applicationId: window.DD_CONFIG.applicationId,
    clientToken: window.DD_CONFIG.clientToken,
    site: window.DD_CONFIG.site,
    service: 'rum-hands-on',          // RUM Explorerで絞り込みに使う
    env: 'dev',
    version: '1.0.0',
    sessionSampleRate: 100,           // 学習用なので全セッション収集
    sessionReplaySampleRate: 100,     // 全セッションでSession Replayを録画
    trackUserInteractions: true,      // クリック等を自動でActionとして収集
    trackResources: true,             // fetch/XHR/静的ファイルをResourceとして収集
    trackLongTasks: true,             // 50ms超のLong Taskを収集
    defaultPrivacyLevel: 'mask-user-input', // Replayで入力値をマスク
  });

  // デモ用: ログインユーザーを設定 → RUM上でユーザー別に分析できる
  window.DD_RUM.setUser({
    id: 'user-001',
    name: 'Hisato',
    plan: 'trial',
  });

  console.log('[Datadog] RUM initialized');
});
