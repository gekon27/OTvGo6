(function(){
'use strict';
var d=document, n=navigator, report=d.getElementById('report'), v=d.getElementById('sample'), results={}, generation={}, videoTimer, videoRun=0, audioTimer, audioRun=0, audio=null;
var buttons=Array.prototype.slice.call(d.querySelectorAll('button'));
var lastKey='brak';
var sampleURL=null;
function attachSample(){
  if(sampleURL)return;
  var encoded='AAAAIGZ0eXBpc29tAAACAGlzb21pc28yYXZjMW1wNDEAAANMbW9vdgAAAGxtdmhkAAAAAAAAAAAAAAAAAAAD6AAAB9AAAQAAAQAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAnd0cmFrAAAAXHRraGQAAAADAAAAAAAAAAAAAAABAAAAAAAAB9AAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAIAAAABIAAAAAAAkZWR0cwAAABxlbHN0AAAAAAAAAAEAAAfQAAAAAAABAAAAAAHvbWRpYQAAACBtZGhkAAAAAAAAAAAAAAAAAAAoAAAAUABVxAAAAAAALWhkbHIAAAAAAAAAAHZpZGUAAAAAAAAAAAAAAABWaWRlb0hhbmRsZXIAAAABmm1pbmYAAAAUdm1oZAAAAAEAAAAAAAAAAAAAACRkaW5mAAAAHGRyZWYAAAAAAAAAAQAAAAx1cmwgAAAAAQAAAVpzdGJsAAAAunN0c2QAAAAAAAAAAQAAAKphdmMxAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAIAASABIAAAASAAAAAAAAAABFUxhdmM2MS4xOS4xMDEgbGlieDI2NAAAAAAAAAAAAAAAGP//AAAAMGF2Y0MBQsAK/+EAGGdCwArZAgv5cBEAAAMAAQAAAwAKDxImSAEABWjLg8sgAAAAEHBhc3AAAAABAAAAAQAAABRidHJ0AAAAAAAABAwAAAAAAAAAGHN0dHMAAAAAAAAAAQAAAAoAAAgAAAAAFHN0c3MAAAAAAAAAAQAAAAEAAAAcc3RzYwAAAAAAAAABAAAAAQAAAAoAAAABAAAAPHN0c3oAAAAAAAAAAAAAAAoAAACtAAAACQAAAAoAAAAJAAAACQAAAAkAAAAKAAAACgAAAAoAAAAKAAAAFHN0Y28AAAAAAAAAAQAAA3wAAABhdWR0YQAAAFltZXRhAAAAAAAAACFoZGxyAAAAAAAAAABtZGlyYXBwbAAAAAAAAAAAAAAAACxpbHN0AAAAJKl0b28AAAAcZGF0YQAAAAEAAAAATGF2ZjYxLjcuMTAzAAAACGZyZWUAAAELbWRhdAAAAKlliIR///EMGEUAAQNfAD4GK5wKOnTwbav9QgABAFAEDAADQRMwABAH4AD5mN3GWtwjrBAhwAw7czMGv/jw8FUIAAQEgAKBYkECzPgcAAoAQFS/A6Y5eIghFAAMxgKGAonJycnTzccAAQCY4DMwWf0wW1111/h/AOCoEQQAAgHAA4NPBAszwOAASAYOueDU7na/hx/yKCOuuuusUAAzffXXXXXXXXXXXXXgAAAABUGaOeCmAAAABkGaVHgpgAAAAAVBmmPBTAAAAAVBmoFwUwAAAAVBmqFwUwAAAAZBmsCcFMAAAAAGQZrg3BTAAAAABkGbAEcFMAAAAAZBmyBnBTA=';
  try{var raw=atob(encoded), bytes=new Uint8Array(raw.length);for(var i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);sampleURL=URL.createObjectURL(new Blob([bytes],{type:'video/mp4'}));}catch(e){sampleURL='data:video/mp4;base64,'+encoded;}
  v.src=sampleURL;
}
window.addEventListener('pagehide',function(){if(sampleURL && sampleURL.indexOf('blob:')===0){v.pause();v.removeAttribute('src');v.load();URL.revokeObjectURL(sampleURL);sampleURL=null;}});
function text(id,value){d.getElementById(id).textContent=value;}
function support(type){try{return window.MediaSource&&MediaSource.isTypeSupported(type)?'TAK':'NIE';}catch(e){return 'błąd';}}
function refresh(){
  report.textContent=[
  'UA: '+n.userAgent, 'Origin: '+location.protocol+'//'+location.host,
  'Secure context: '+(window.isSecureContext?'TAK':'NIE'),
  'MSE: '+(window.MediaSource?'TAK':'NIE'),
  'MSE H.264: '+support('video/mp4; codecs="avc1.42E01E"'),
  'MSE AAC: '+support('audio/mp4; codecs="mp4a.40.2"'),
  'HTML H.264: '+(v.canPlayType('video/mp4; codecs="avc1.42E01E"')||'brak'),
  'HTML AAC: '+(v.canPlayType('audio/mp4; codecs="mp4a.40.2"')||'brak'),
  'EME: '+(typeof n.requestMediaKeySystemAccess==='function'?'TAK':'NIE'),
  'Widevine: '+(results['com.widevine.alpha']||'nie testowano'),
  'PlayReady: '+(results['com.microsoft.playready']||'nie testowano'),
  'Web Audio: '+(window.AudioContext||window.webkitAudioContext?'TAK':'NIE'),
  'Promise: '+(typeof Promise==='function'?'TAK':'NIE'),
  'fetch: '+(typeof fetch==='function'?'TAK':'NIE'),
  'Ostatni klawisz: '+lastKey].join('\n');
}
function probe(ks){
  var run=generation[ks]=(generation[ks]||0)+1, done=false;
  function finish(msg){if(done||run!==generation[ks])return;done=true;clearTimeout(timer);results[ks]=msg;refresh();}
  if(typeof n.requestMediaKeySystemAccess!=='function'){results[ks]='API niedostępne';refresh();return;}
  results[ks]='test…';refresh();
  var timer=setTimeout(function(){finish('timeout');},8000);
  try{n.requestMediaKeySystemAccess(ks,[{initDataTypes:['cenc'],videoCapabilities:[{contentType:'video/mp4; codecs="avc1.42E01E"'}],audioCapabilities:[{contentType:'audio/mp4; codecs="mp4a.40.2"'}],distinctiveIdentifier:'not-allowed',persistentState:'not-allowed',sessionTypes:['temporary']}]).then(function(){finish('konfiguracja przyjęta (bez licencji)');},function(e){finish('odrzucono: '+(e.name||'Error'));});}catch(e){finish('błąd: '+(e.name||'Error'));}
}
function videoTest(){
  clearTimeout(videoTimer);var run=++videoRun;
  attachSample();
  v.pause();try{v.currentTime=0;}catch(e){}
  text('video-result','Film: uruchamianie…');
  videoTimer=setTimeout(function(){if(run===videoRun){v.pause();text('video-result','Film: timeout / brak zakończenia');}},10000);
  try{var p=v.play();if(p&&p.catch)p.catch(function(e){if(run===videoRun){clearTimeout(videoTimer);text('video-result','Film: '+(e.name||'Error'));}});}catch(e){clearTimeout(videoTimer);text('video-result','Film: '+(e.name||'Error'));}
}
v.addEventListener('ended',function(){clearTimeout(videoTimer);text('video-result','Film: '+(v.currentTime>1&&v.videoWidth>0?'PASS — '+v.videoWidth+'x'+v.videoHeight+' / '+v.currentTime.toFixed(1)+' s':'FAIL — brak postępu'));});
v.addEventListener('error',function(){clearTimeout(videoTimer);text('video-result','Film: MediaError '+(v.error?v.error.code:'?'));});
function audioTest(){
  var C=window.AudioContext||window.webkitAudioContext;
  if(!C){text('audio-result','Dźwięk: Web Audio niedostępne');return;}
  clearTimeout(audioTimer);var run=++audioRun;
  if(audio){try{audio.close();}catch(e){}audio=null;}
  try{
    audio=new C();var ctx=audio, o=ctx.createOscillator(), g=ctx.createGain();
    o.frequency.value=440;g.gain.value=0.07;o.connect(g);g.connect(ctx.destination);
    text('audio-result','Dźwięk: krótki ton 440 Hz — potwierdź słuchem');
    audioTimer=setTimeout(function(){if(run===audioRun){try{ctx.close();}catch(e){}audio=null;text('audio-result','Dźwięk: timeout');}},5000);
    o.onended=function(){if(run===audioRun){clearTimeout(audioTimer);text('audio-result','Dźwięk: generator zakończony — potwierdź słuchem');try{ctx.close();}catch(e){}audio=null;}};
    if(ctx.resume){var p=ctx.resume();if(p&&p.catch)p.catch(function(){if(run===audioRun){clearTimeout(audioTimer);text('audio-result','Dźwięk: resume odrzucone');try{ctx.close();}catch(e){}audio=null;}});}
    o.start();o.stop(ctx.currentTime+0.7);
  }catch(e){clearTimeout(audioTimer);text('audio-result','Dźwięk: '+(e.name||'Error'));if(audio){try{audio.close();}catch(_){}audio=null;}}
}
d.getElementById('refresh').onclick=refresh;
d.getElementById('widevine').onclick=function(){probe('com.widevine.alpha');};
d.getElementById('playready').onclick=function(){probe('com.microsoft.playready');};
d.getElementById('video-test').onclick=videoTest;
d.getElementById('audio-test').onclick=audioTest;
d.addEventListener('keydown',function(e){
  var k=e.keyCode||e.which, i=buttons.indexOf(d.activeElement);
  if([37,38,39,40,13].indexOf(k)<0)return;
  lastKey=String(k);refresh();e.preventDefault();
  if(k===13){if(i>=0&&!e.repeat)buttons[i].click();return;}
  buttons[(i<0?0:(i+(k===37||k===38?-1:1)+buttons.length)%buttons.length)].focus();
});
refresh();buttons[0].focus();
}());