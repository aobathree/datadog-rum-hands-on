// このファイルを datadog-config.js にコピーして、自分の値に書き換える
// Datadog画面: Digital Experience > Add an Application (JS) で作成すると
// applicationId と clientToken が発行されます。
window.DD_CONFIG = {
  applicationId: 'YOUR_APPLICATION_ID',
  clientToken: 'YOUR_CLIENT_TOKEN',
  // 自分のDatadogサイトに合わせる:
  //   app.datadoghq.com     -> 'datadoghq.com'
  //   ap1.datadoghq.com     -> 'ap1.datadoghq.com'  (日本リージョンで作成した場合は多くがこれ)
  //   us5.datadoghq.com     -> 'us5.datadoghq.com'
  //   app.datadoghq.eu      -> 'datadoghq.eu'
  site: 'YOUR_DATADOG_SITE',
  // CDNスクリプトのリージョンパス (siteに合わせる: us1 / ap1 / us3 / us5 / eu / uk1)
  cdnRegion: 'us1',
};
