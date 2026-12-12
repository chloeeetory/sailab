// 사이랩 공통 기능: 유입 경로 기록, 익명 결과 전송, 공유
(function () {
  var KEY = 'sailab_src';
  var q = new URLSearchParams(location.search).get('src') || '';
  var src = /^[a-z0-9_-]{1,20}$/i.test(q) ? q.toLowerCase() : '';
  try { if (src) sessionStorage.setItem(KEY, src); } catch (e) {}

  function getSrc() {
    try { return sessionStorage.getItem(KEY) || src || 'direct'; } catch (e) { return src || 'direct'; }
  }
  function refHost() {
    try { return document.referrer ? new URL(document.referrer).hostname.slice(0, 60) : ''; } catch (e) { return ''; }
  }

  window.Sailab = {
    // 동의 체크박스가 켜져 있고 주소가 설정돼 있을 때만 전송합니다. 이름·연락처는 보내지 않습니다.
    send: function (data) {
      var url = window.SAILAB_ENDPOINT;
      var box = document.getElementById('consent');
      if (!url || (box && !box.checked)) return;
      var body = JSON.stringify(Object.assign({ src: getSrc(), ref: refHost() }, data));
      try {
        fetch(url, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body });
      } catch (e) {}
    },
    // 휴대폰에서는 공유 창을 열고, 안 되면 문구를 복사합니다.
    // query를 넘기면 주소 뒤에 ?query를 붙여 공유합니다(예: 'r=J').
    share: function (text, btn, query) {
      var url = location.origin + location.pathname + (query ? '?' + query : '');
      var label = btn.textContent;
      function done(msg) { btn.textContent = msg; setTimeout(function () { btn.textContent = label; }, 1600); }
      if (navigator.share) {
        navigator.share({ text: text, url: url }).catch(function () {});
        return;
      }
      if (navigator.clipboard) {
        navigator.clipboard.writeText(text + '\n' + url).then(function () { done('복사됐어요'); }, function () { done('복사가 안 돼요'); });
      } else { done('복사가 안 돼요'); }
    }
  };
})();
