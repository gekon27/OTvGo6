"""Offline synthetic integration test; does not contact Orange or use credentials."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
root = Path(__file__).resolve().parents[1]
fixture = '''<!doctype html><html><head><meta charset="utf-8"></head><body>
<div style="display:flex"><button id="one">One</button><button id="two">Two</button><div id="three" role="button" tabindex="0">Three</div></div>
<input id="login" style="display:block;margin-top:100px" aria-label="login">
<script>window.clicks=0;document.getElementById('three').onclick=function(){window.clicks++}</script></body></html>'''
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width':1280,'height':720})
    page.set_content(fixture)
    original=(root/'main.js').read_text()
    page.add_script_tag(content=original)
    assert page.locator('#orange-brew-panel').count()==0
    # Replace only the HTTPS/origin gate in the test copy so no network is needed.
    start=original.index(' || !/^https:$/.test(location.protocol)')
    end=original.index(' || window.__orangeTvGoBrewV01',start)
    test_copy=original[:start]+original[end:]
    native_ua=page.evaluate('navigator.userAgent')
    page.add_script_tag(content=test_copy)
    page.add_script_tag(content=test_copy)
    assert page.locator('#orange-brew-panel').count()==1
    assert page.evaluate('navigator.userAgent') == native_ua
    page.locator('#one').focus(); page.keyboard.press('ArrowRight')
    assert page.evaluate('document.activeElement.id')=='two'
    page.keyboard.press('ArrowRight'); assert page.evaluate('document.activeElement.id')=='three'
    page.keyboard.press('Enter'); assert page.evaluate('window.clicks')==1
    page.locator('#login').focus(); page.keyboard.type('test'); page.keyboard.press('ArrowLeft')
    assert page.locator('#login').input_value()=='test' and page.evaluate('document.activeElement.id')=='login'
    page.keyboard.press('ArrowUp'); assert page.evaluate('document.activeElement.id')!='login'
    page.keyboard.press('F4'); assert page.locator('#orange-brew-panel').is_visible()
    assert 'MSE:' in page.locator('#orange-brew-panel pre').inner_text()
    assert 'UA przy starcie:' in page.locator('#orange-brew-panel pre').inner_text()
    assert 'Moment wstrzyknięcia:' in page.locator('#orange-brew-panel pre').inner_text()
    page.get_by_role('button',name='Test Widevine').focus()
    page.keyboard.press('Enter')
    page.wait_for_function("!document.querySelector('#orange-brew-panel pre').textContent.includes('Sprawdzanie…')",timeout=12000)
    page.get_by_role('button',name='Test PlayReady').focus()
    page.keyboard.press('Enter')
    page.wait_for_function("!document.querySelector('#orange-brew-panel pre').textContent.includes('Sprawdzanie…')",timeout=12000)
    page.keyboard.press('Escape'); assert not page.locator('#orange-brew-panel').is_visible()
    page.keyboard.press('F1'); assert not page.locator('html').evaluate("el=>el.classList.contains('orange-brew-nav')")
    page.keyboard.press('F1'); assert page.locator('html').evaluate("el=>el.classList.contains('orange-brew-nav')")
    page.evaluate("document.dispatchEvent(new KeyboardEvent('keydown',{key:'F4',bubbles:true,cancelable:true,repeat:true}))")
    assert not page.locator('#orange-brew-panel').is_visible()
    page.locator('#one').focus(); page.keyboard.press('F2'); page.keyboard.press('F4')
    assert '1.0.2-late' in page.locator('#orange-brew-panel pre').inner_text()
    assert 'Pełny ekran: API lub video niedostępne' in page.locator('#orange-brew-panel pre').inner_text()
    page.keyboard.press('Escape')
    assert page.locator('#orange-brew-shortcut').is_visible()
    page.evaluate("window.dispatchEvent(new ErrorEvent('error',{error:new TypeError('private detail')}));")
    page.keyboard.press('F4')
    assert 'Błędy JS: 1 / ostatni typ: TypeError' in page.locator('#orange-brew-panel pre').inner_text()
    assert 'private detail' not in page.locator('#orange-brew-panel pre').inner_text()
    page.keyboard.press('Escape')
    page.evaluate("document.body.insertAdjacentHTML('beforeend','<h1>Twoja przeglądarka nie jest obsługiwana.</h1>')")
    page.locator('#orange-brew-shortcut').wait_for(state='visible')
    page.locator('#orange-brew-shortcut').click()
    assert page.locator('#orange-brew-panel').is_visible()
    assert 'Komunikat o przeglądarce: TAK' in page.locator('#orange-brew-panel pre').inner_text()
    page.get_by_role('button',name='Zamknij').click()
    assert page.locator('#orange-brew-shortcut').is_visible()
    page.evaluate("document.querySelector('#orange-brew-panel').remove();document.querySelector('#orange-brew-shortcut').remove()")
    page.locator('#orange-brew-shortcut').wait_for(state='visible')
    assert page.locator('#orange-brew-panel').count()==1
    page.evaluate("document.body.insertAdjacentHTML('beforeend','<video id=sample width=320 height=180></video>')")
    page.wait_for_timeout(2200)
    page.evaluate("window.channelClicks=0;var b=document.createElement('button');b.id='next';b.setAttribute('aria-label','Następny kanał');b.onclick=function(){window.channelClicks++};document.body.appendChild(b)")
    page.locator('#one').focus()
    page.evaluate("window.dispatchEvent(new KeyboardEvent('keydown',{key:'ChannelUp',bubbles:true,cancelable:true}))")
    assert page.evaluate('window.channelClicks')==1
    page.evaluate("var b=document.getElementById('next').cloneNode(true);b.id='duplicate';document.body.appendChild(b)")
    page.evaluate("window.dispatchEvent(new KeyboardEvent('keydown',{key:'ChannelUp',bubbles:true,cancelable:true}))")
    assert page.evaluate('window.channelClicks')==1
    page.evaluate("document.getElementById('duplicate').remove();document.getElementById('next').remove()")
    page.evaluate("document.getElementById('sample').dispatchEvent(new Event('waitingforkey'))")
    page.keyboard.press('F4')
    assert 'waitingforkey:1' in page.locator('#orange-brew-panel pre').inner_text()
    page.keyboard.press('Escape')
    page.evaluate("document.getElementById('sample').remove()")
    page.wait_for_timeout(2200)
    page.keyboard.press('F4')
    assert 'waitingforkey:0' in page.locator('#orange-brew-panel pre').inner_text()
    page.keyboard.press('Escape')
    page.evaluate("document.body.insertAdjacentHTML('beforeend','<h1>Błąd aplikacji</h1>');window.dispatchEvent(new ErrorEvent('error',{error:new TypeError('secret not a function')}))")
    page.keyboard.press('F4')
    assert 'ekran błędu aplikacji' in page.locator('#orange-brew-panel pre').inner_text()
    assert 'TypeError / brak funkcji' in page.locator('#orange-brew-panel pre').inner_text()
    assert 'Brakujące API' in page.locator('#orange-brew-panel pre').inner_text()
    assert 'secret not a function' not in page.locator('#orange-brew-panel pre').inner_text()
    print('Browser integration: PASS (synthetic page, navigation, input, diagnostic, EME probe completion, toggle, host guard)')
    browser.close()
