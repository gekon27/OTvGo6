(function () {
  'use strict';
  // Pure helpers also exported for local unit tests. No network calls or credential access.
  function score(a, b, direction) {
    var horizontal = direction === 'left' || direction === 'right';
    var sign = direction === 'left' || direction === 'up' ? -1 : 1;
    var primary = (horizontal ? b.x - a.x : b.y - a.y) * sign;
    var secondary = Math.abs(horizontal ? b.y - a.y : b.x - a.x);
    return primary > 1 ? primary + secondary * 3 : Infinity;
  }
  function choose(a, candidates, direction) {
    var best = -1, min = Infinity;
    candidates.forEach(function (b, i) { var s = score(a,b,direction); if (s < min) { min=s; best=i; } });
    return best;
  }
  if (typeof module !== 'undefined' && module.exports && typeof window === 'undefined') { module.exports = {score:score, choose:choose}; return; }
  if (window.top !== window || !/^https:$/.test(location.protocol) || !/^(www\.)?tvgo\.orange\.pl$/i.test(location.hostname) || window.__orangeTvGoBrewV01) return;
  window.__orangeTvGoBrewV01 = true;
  // Preserve the actual browser identity. No credentials, storage or network interception.
  var originalUA = navigator.userAgent;
  var uaStatus = 'bez modyfikacji';
  var injectionReadyState = document.readyState;
  var pageErrorCount=0, scriptLoadFailures=0, rejectionCount=0, lastPageError='brak', lastErrorKind='brak', lastRejectionKind='brak';
  function classifyError(value){
    var name='', message='';
    try{name=value&&typeof value.name==='string'?value.name:'';message=typeof value==='string'?value:value&&typeof value.message==='string'?value.message:'';}catch(e){}
    var kinds=['TypeError','SyntaxError','ReferenceError','NotSupportedError','SecurityError','NetworkError','AbortError','QuotaExceededError','NotAllowedError'];
    var base=kinds.indexOf(name)>=0?name:'Error';
    if(/not a function|undefined is not a function/i.test(message))return base+' / brak funkcji';
    if(/unexpected token|unexpected identifier/i.test(message))return base+' / składnia';
    if(/failed to fetch|network error|load failed/i.test(message))return base+' / sieć';
    if(/cannot read propert|cannot access/i.test(message))return base+' / dostęp do właściwości';
    return base;
  }
  function capabilities(){
    var tests=[['fetch',typeof window.fetch==='function'],['Promise.allSettled',typeof Promise!=='undefined'&&typeof Promise.allSettled==='function'],['AbortController',typeof window.AbortController==='function'],['URLSearchParams',typeof window.URLSearchParams==='function'],['Object.fromEntries',typeof Object.fromEntries==='function'],['Array.flat',typeof Array.prototype.flat==='function'],['String.replaceAll',typeof String.prototype.replaceAll==='function'],['structuredClone',typeof window.structuredClone==='function'],['TextEncoder',typeof window.TextEncoder==='function'],['crypto.subtle',!!(window.crypto&&window.crypto.subtle)],['IndexedDB',!!window.indexedDB],['WebAssembly',typeof window.WebAssembly==='object'],['Intl',typeof window.Intl==='object'],['ResizeObserver',typeof window.ResizeObserver==='function']];
    return tests.filter(function(x){return !x[1];}).map(function(x){return x[0];}).join(', ')||'brak w tej liście';
  }
  function pageState(){
    if(!document.body)return 'brak body';
    var sample=(document.body.innerText||'').slice(0,2000);
    if(/błąd aplikacji|wystąpił błąd aplikacji|application error/i.test(sample))return 'ekran błędu aplikacji';
    return unsupported()?'ekran niewspieranej przeglądarki':'nie rozpoznano komunikatu';
  }
  window.addEventListener('error',function(e){
    if(e.target && e.target.tagName==='SCRIPT'){scriptLoadFailures++;return;}
    if(e.target===window){pageErrorCount++;lastErrorKind=classifyError(e.error||e.message);lastPageError=(e.error && /^(TypeError|SyntaxError|ReferenceError|RangeError|Error)$/.test(e.error.name))?e.error.name:'Error';}
  },true);
  window.addEventListener('unhandledrejection',function(e){rejectionCount++;lastRejectionKind=classifyError(e.reason);});
  var styleNode, panel, output, shortcut, previousFocus, pendingPanel=false, probeGeneration=0, lastRemoteKey='brak', enabled = true, status = 'Nie uruchomiono testu EME', watchedVideo, lastMediaError = 'Brak zaobserwowanego błędu';
  var mediaEvents=['loadedmetadata','playing','waiting','stalled','pause','ended','encrypted','waitingforkey','error'];
  var eventCounts={}, lastEvent='brak', progressStart=null, progressHigh=0;
  var selector = 'a[href],button,input:not([type="hidden"]),select,textarea,[tabindex],[role="button"],[role="link"],[role="tab"],[role="menuitem"],[contenteditable="true"]';
  function editable(el) { return el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) && !/^(button|submit|checkbox|radio|reset)$/i.test(el.type || '')); }
  function visible(el) {
    if (!el || !document.documentElement.contains(el)) return false;
    if (el.disabled || el.closest('[hidden],[inert],[aria-hidden="true"]') || el.getAttribute('aria-disabled') === 'true' || (el.matches && el.matches(':disabled'))) return false;
    var r = el.getBoundingClientRect(), c = getComputedStyle(el);
    return r.width > 2 && r.height > 2 && c.visibility !== 'hidden' && c.display !== 'none' && Number(c.opacity) !== 0;
  }
  function center(el) { var r=el.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}; }
  function candidates() {
    var items=Array.prototype.slice.call((panel && !panel.hidden ? panel : document).querySelectorAll(selector)).filter(visible);
    if(panel && panel.hidden && items.length>1)items=items.filter(function(el){return el!==shortcut;});
    return items;
  }
  function focus(el) {
    if (!el) return false;
    if (el.tabIndex < 0 && !el.hasAttribute('tabindex')) el.setAttribute('tabindex','-1');
    try { el.focus({preventScroll:true}); } catch (_) { el.focus(); }
    if (document.activeElement !== el) return false;
    try { el.scrollIntoView({block:'nearest',inline:'nearest'}); } catch (_) { el.scrollIntoView(false); }
    return true;
  }
  function move(direction) {
    var items=candidates(), active=document.activeElement;
    if (!items.length) return false;
    if (items.indexOf(active) < 0) {
      var first=items.find(function(el){var r=el.getBoundingClientRect(); return r.bottom>0 && r.right>0 && r.top<innerHeight && r.left<innerWidth;});
      return focus(first || items[0]);
    }
    var rest=items.filter(function(el){return el!==active && !active.contains(el) && !el.contains(active);});
    var index=choose(center(active),rest.map(center),direction);
    while(index>=0){if(focus(rest[index]))return true;rest.splice(index,1);index=choose(center(active),rest.map(center),direction);}
    return false;
  }
  function video() {
    var list=Array.prototype.slice.call(document.querySelectorAll('video'));
    return list.find(function(v){return visible(v) && !v.paused;}) || list.find(visible) || null;
  }
  function monitor() {
    var v=video();
    if (v!==watchedVideo) {
      if(watchedVideo)mediaEvents.forEach(function(name){watchedVideo.removeEventListener(name,recordMedia);});
      watchedVideo=v;eventCounts={};lastEvent='brak';progressStart=null;progressHigh=0;lastMediaError='Brak zaobserwowanego błędu';
      if(v){mediaEvents.forEach(function(name){v.addEventListener(name,recordMedia);});if(v.error)mediaError();}
    }
    if(v && !v.paused && isFinite(v.currentTime)){if(progressStart===null)progressStart=v.currentTime;progressHigh=Math.max(progressHigh,v.currentTime-progressStart);}
  }
  function recordMedia(e){lastEvent=e.type;eventCounts[e.type]=(eventCounts[e.type]||0)+1;if(e.type==='error')mediaError();else if(panel && !panel.hidden)refresh();}
  function mediaError() { if(watchedVideo && watchedVideo.error) lastMediaError='MediaError '+watchedVideo.error.code; if(panel && !panel.hidden) refresh(); }
  function refresh() {
    if (!output) return;
    var v=video(), m=document.createElement('video');
    var lines=[ 'Wersja modułu: 1.0.2-late', 'Aktualizacje: TizenBrew / jsDelivr (po ponownym uruchomieniu)', 'UA przy starcie: '+originalUA, 'UA JavaScript: '+navigator.userAgent, 'Zmiana UA: '+uaStatus, 'Moment wstrzyknięcia: '+injectionReadyState, 'Komunikat o przeglądarce: '+(unsupported()?'TAK':'NIE / nie wykryto'), 'Platforma: '+navigator.platform, 'HTTPS / secure context: '+(window.isSecureContext?'TAK':'NIE'),
      'Stan strony: '+pageState(), 'Brakujące API (test obecności): '+capabilities(), 'Kategoria błędu: '+lastErrorKind+' / Promise: '+lastRejectionKind, 'Błędy JS: '+pageErrorCount+' / ostatni typ: '+lastPageError, 'Błędy ładowania skryptów: '+scriptLoadFailures, 'Nieobsłużone Promise: '+rejectionCount,
      'MSE: '+(window.MediaSource?'TAK':'NIE'), 'MSE H.264: '+(window.MediaSource && typeof MediaSource.isTypeSupported==='function' && MediaSource.isTypeSupported('video/mp4; codecs="avc1.42E01E"')?'TAK':'NIE'), 'EME: '+(typeof navigator.requestMediaKeySystemAccess==='function'?'TAK':'NIE'),
      'H.264 / AAC: '+(m.canPlayType('video/mp4; codecs="avc1.42E01E, mp4a.40.2"')||'brak deklaracji'),
      'DRM (test możliwości): '+status, 'Element video: '+(v?'TAK':'NIE'),
      'Czas odtwarzania: '+(v?Math.floor(v.currentTime)+' s / '+v.videoWidth+'x'+v.videoHeight:'n/d'),
      'Stan odtwarzacza: '+(v?'readyState='+v.readyState+', networkState='+v.networkState+', paused='+v.paused:'n/d'),
      'Zdarzenia video: '+mediaEvents.map(function(name){return name+':'+(eventCounts[name]||0);}).join(' '), 'Ostatnie zdarzenie video: '+lastEvent, 'Postęp obserwowany: '+Math.floor(progressHigh)+' s (może obejmować przewijanie)', 'Ostatni błąd: '+lastMediaError, 'Ostatni klawisz pilota: '+lastRemoteKey, 'Nawigacja pilota: '+(enabled?'WŁ.':'WYŁ.') ];
    output.textContent=lines.join('\n');
  }
  function probe(keySystem) {
    keySystem=typeof keySystem==='string'?keySystem:'com.widevine.alpha';
    var generation=++probeGeneration;
    function current(){return generation===probeGeneration;}
    if(typeof navigator.requestMediaKeySystemAccess!=='function'){status='API niedostępne'; refresh(); return;}
    status='Sprawdzanie… '+keySystem; refresh();
    var completed=false;
    var timer=setTimeout(function(){if(!completed && current()){completed=true;status='Przekroczono czas testu';refresh();}},8000);
    try {
      navigator.requestMediaKeySystemAccess(keySystem,[{initDataTypes:['cenc'],videoCapabilities:[{contentType:'video/mp4; codecs="avc1.42E01E"'}],audioCapabilities:[{contentType:'audio/mp4; codecs="mp4a.40.2"'}],distinctiveIdentifier:'not-allowed',persistentState:'not-allowed',sessionTypes:['temporary']}]).then(function(){if(!completed && current()){completed=true;clearTimeout(timer);status=keySystem+': konfiguracja EME przyjęta (nie jest to test licencji)';refresh();}},function(e){if(!completed && current()){completed=true;clearTimeout(timer);status=keySystem+': odrzucono konfigurację: '+(e.name||'Error');refresh();}});
    } catch(e) { completed=true;clearTimeout(timer);status='Błąd: '+(e.name||'Error');refresh(); }
  }
  function channelControl(direction) {
    // Use only an unambiguous, visible control supplied by the official page.
    if(!panel || !video())return false;
    var labels=direction==='up'?/^(następny kanał|next channel|kanał w górę)$/i:/^(poprzedni kanał|previous channel|kanał w dół)$/i;
    var matches=Array.prototype.slice.call(document.querySelectorAll('button,[role="button"]')).filter(function(el){
      return visible(el) && !panel.contains(el) && labels.test((el.getAttribute('aria-label')||el.getAttribute('title')||el.textContent||'').trim());
    });
    if(matches.length!==1)return false;
    matches[0].click();return true;
  }
  function fullscreen() {
    var v=video(), current=document.fullscreenElement || document.webkitFullscreenElement;
    var target=current ? document : v;
    var fn=current ? (document.exitFullscreen || document.webkitExitFullscreen) : v && (v.requestFullscreen || v.webkitRequestFullscreen);
    if (!fn) { lastMediaError='Pełny ekran: API lub video niedostępne'; refresh(); return; }
    try { var result=fn.call(target); if(result && result.catch)result.catch(function(e){lastMediaError='Pełny ekran: '+(e.name||'Error');refresh();}); }
    catch(e){lastMediaError='Pełny ekran: '+(e.name||'Error');refresh();}
  }
  function button(label, fn) {var b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',fn);return b;}
  function closePanel(){ if(!panel)return;panel.hidden=true; keepMounted(); if(previousFocus && visible(previousFocus)) focus(previousFocus);else if(visible(shortcut))focus(shortcut); }
  function togglePanel(){
    if(!panel){pendingPanel=!pendingPanel;return;}
    if(!panel.hidden){closePanel();return;}
    previousFocus=document.activeElement;panel.hidden=false;keepMounted();refresh();focus(panel.querySelector('button'));
  }
  function unsupported() {
    // Limit inspection to a small visible warning page, never read inputs or account data.
    if (!document.body || video()) return false;
    var sample = (document.body.innerText || '').slice(0, 4000);
    return /twoja przeglądarka nie jest obsługiwana|unsupported browser|browser is not supported/i.test(sample);
  }
  function keepMounted() {
    if (!document.body || !panel || !shortcut) return;
    if (!document.documentElement.contains(styleNode)) (document.head || document.documentElement).appendChild(styleNode);
    if (!document.body.contains(panel)) document.body.appendChild(panel);
    if (!document.body.contains(shortcut)) document.body.appendChild(shortcut);
    shortcut.hidden = !panel.hidden || !!video() || editable(document.activeElement);
  }
  function mount(){
    if(!document.body || panel)return;
    var style=styleNode=document.createElement('style');style.textContent='html.orange-brew-nav :focus{outline:3px solid #ff7900!important;outline-offset:3px!important} #orange-brew-panel{position:fixed;inset:auto;top:7%;left:7%;width:86%;max-height:86%;overflow:auto;box-sizing:border-box;padding:28px;background:#171717;color:#fff;border:3px solid #ff7900;border-radius:12px;z-index:2147483647;font:20px/1.5 Arial,sans-serif; text-align:left} #orange-brew-panel[hidden]{display:none!important} #orange-brew-panel h2{margin-top:0;font: bold 28px Arial,sans-serif;color:#ffad66} #orange-brew-panel pre{background:#242424;padding:14px;white-space:pre-wrap;overflow-wrap:break-word;font:18px/1.5 monospace;color:#fff} #orange-brew-panel button{display:inline-block;margin:8px;padding:12px 20px;font:inherit;color:#fff;background:#333;border:1px solid #aaa;border-radius:5px} #orange-brew-panel button:focus{outline:3px solid #ff7900!important}';
    (document.head || document.documentElement).appendChild(style);document.documentElement.classList.add('orange-brew-nav');
    panel=document.createElement('section');panel.id='orange-brew-panel';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','Diagnostyka Orange TV Go');
    var h=document.createElement('h2');h.textContent='Orange TV Go • diagnostyka';panel.appendChild(h);
    output=document.createElement('pre');panel.appendChild(output);
    panel.appendChild(button('Zamknij',closePanel));panel.appendChild(button('Test Widevine',function(){probe('com.widevine.alpha');}));panel.appendChild(button('Test PlayReady',function(){probe('com.microsoft.playready');}));panel.appendChild(button('Odśwież dane',refresh));panel.appendChild(button('Przeładuj stronę',function(){location.reload();}));panel.appendChild(button('Wyzeruj liczniki',function(){pageErrorCount=0;scriptLoadFailures=0;rejectionCount=0;lastPageError='brak';lastErrorKind='brak';lastRejectionKind='brak';eventCounts={};lastEvent='brak';progressStart=null;progressHigh=0;refresh();}));
    document.body.appendChild(panel);
    shortcut=button('OTvGo6 1.0.2-late — Diagnostyka',togglePanel);
    shortcut.id='orange-brew-shortcut';
    shortcut.hidden=true;
    shortcut.style.cssText='position:fixed;bottom:24px;right:24px;z-index:2147483646;background:#171717;color:#fff;border:2px solid #ff7900;border-radius:8px;padding:12px 18px;font:18px Arial,sans-serif;cursor:pointer;';
    document.body.appendChild(shortcut);
    monitor();keepMounted();if(pendingPanel){pendingPanel=false;togglePanel();}
    setInterval(function(){if(document.hidden)return;monitor();keepMounted();if(!panel.hidden)refresh();},2000);
    console.info('[OrangeTVGo-Brew] 1.0.2-late: niebieski = diagnostyka; czerwony = nawigacja');
  }
  function consume(e){e.preventDefault();e.stopImmediatePropagation();}
  function onKey(e){
    var code=e.keyCode||e.which, key=e.key, active=document.activeElement;
    if([37,38,39,40,13,403,404,406,427,428,10009,10252,415,19].indexOf(code)>=0)lastRemoteKey=String(code);
    else if(/^(Arrow(Left|Right|Up|Down)|Enter|Escape|Back|F[124]|ColorF[013](Red|Green|Blue)|Channel(Up|Down)|Media(PlayPause|Play|Pause))$/.test(key||''))lastRemoteKey=key;
    if((e.isComposing || code===229) && !(panel && !panel.hidden))return;
    if(code===406 || key==='ColorF3Blue' || key==='F4'){consume(e);if(!e.repeat)togglePanel();return;}
    if(panel && !panel.hidden && (key==='Tab'||code===9)){var options=candidates(), ix=options.indexOf(active);if(options.length)focus(options[(ix+(e.shiftKey?-1:1)+options.length)%options.length]);consume(e);return;}
    if(panel && !panel.hidden && (code===10009 || key==='Escape' || key==='Back')){consume(e);closePanel();return;}
    if(enabled && (code===404 || key==='ColorF1Green' || key==='F2') && !(panel && !panel.hidden) && !editable(active)){consume(e);if(!e.repeat)fullscreen();return;}
    if(code===403 || key==='ColorF0Red' || key==='F1'){consume(e);if(e.repeat)return;enabled=!enabled;document.documentElement.classList.toggle('orange-brew-nav',enabled);if(panel && !panel.hidden)refresh();return;}
    var dir={37:'left',38:'up',39:'right',40:'down'}[code] || {ArrowLeft:'left',ArrowUp:'up',ArrowRight:'right',ArrowDown:'down'}[key];
    if((e.isComposing || code===229) && !(panel && !panel.hidden))return;
    if(editable(active) && !(panel && !panel.hidden) && !(active.tagName==='INPUT' && (dir==='up' || dir==='down') && !/^(number|range|date|time)$/i.test(active.type)))return;
    // In normal mode allow the page's own handlers first. The overlay uses capture.
    if(dir && (enabled || (panel && !panel.hidden)) && !e.defaultPrevented){
      if(move(dir)){consume(e);return;}
      if(panel && !panel.hidden){if(dir==='down'||dir==='up')panel.scrollTop+=(dir==='down'?1:-1)*100;consume(e);return;}
    }
    if((code===13 || key==='Enter') && active && panel && !panel.hidden && panel.contains(active) && active.tagName==='BUTTON'){consume(e);if(!e.repeat)active.click();return;}
    if((code===13 || key==='Enter') && active && (enabled || (panel && !panel.hidden)) && !e.defaultPrevented && !/^(BUTTON|A|INPUT|SELECT|TEXTAREA)$/.test(active.tagName) && active.matches(selector) && visible(active)){consume(e);active.click();return;}
    if(enabled && !(panel && !panel.hidden) && !e.defaultPrevented && !e.repeat && (code===427 || code===428 || key==='ChannelUp' || key==='ChannelDown')){
      if(channelControl(code===427||key==='ChannelUp'?'up':'down'))consume(e);return;
    }
    if(enabled && (code===10252 || code===415 || code===19 || key==='MediaPlayPause' || key==='MediaPlay' || key==='MediaPause') && !e.defaultPrevented && !(panel && !panel.hidden)){
      var v=video();if(!v)return;consume(e);
      if(code===19 || key==='MediaPause' || ((code===10252 || key==='MediaPlayPause')&&!v.paused))v.pause();
      else {try {var p=v.play();if(p && p.catch)p.catch(function(e){lastMediaError='play(): '+(e.name||'Error');});}catch(e){lastMediaError='play(): '+(e.name||'Error');}}
    }
  }
  document.addEventListener('keydown',function(e){if(panel && !panel.hidden || [403,404,406].indexOf(e.keyCode)>=0 || ['ColorF0Red','ColorF1Green','ColorF3Blue','F1','F2','F4'].indexOf(e.key)>=0)onKey(e);},true);
  window.addEventListener('keydown',function(e){if(!e.defaultPrevented && !(panel && !panel.hidden))onKey(e);},false);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else if(document.body)mount();else document.addEventListener('DOMContentLoaded',mount);
}());
