"""Exercise both 30-day outcomes through touch controls, offline."""
import os,sys,threading,http.server,functools
import tempfile
from playwright.sync_api import sync_playwright

class Static(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

def run(browser):
    errors=[]
    page=browser.new_page(viewport={'width':1194,'height':834},has_touch=True)
    page.set_default_timeout(8000)
    page.on('pageerror',lambda err:errors.append(str(err)))
    server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Static,directory='dist'))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    page.goto('http://127.0.0.1:%d/'%server.server_port)
    page.wait_for_selector('#tutorial')
    page.wait_for_function('navigator.serviceWorker.controller!==null')
    server.shutdown()
    server.server_close()
    def tap(selector):page.tap(selector)
    def menu(selector):
        if not page.is_visible('nav'):tap('#left')
        tap(selector)
    def tab(k):menu('[data-tab='+k+']')
    def stored():
        return page.evaluate("""async()=>{
        const db=await bundle.runtime.database()
        const data=await bundle.runtime.readSlot(db,Number(localStorage.getItem('atlas.slot')))
        return data.w
        }""")
    menu('#tutorial')
    tap('[data-lesson=skip]')
    menu('#recommended')
    page.wait_for_selector('.first-goal')
    assert '运行' in page.inner_text('#pause')
    assert page.locator('.first-metrics b').count()==3
    assert stored()['ai']==['government','consumer']
    page.screenshot(path=os.path.join(tempfile.gettempdir(),'first-home-'+browser.browser_type.name+'.png'))
    tap('[data-guide]')
    assert not page.is_visible('.first-goal')
    assert not page.is_visible('.briefing')
    tab('advisor')
    assert 1<=page.locator('.advice-list section').count()<=3
    assert page.locator('.advice-list details[open]').count()==0
    page.locator('.advice-list summary').first.tap()
    assert page.locator('.advice-list details[open]').count()==1
    before=stored()
    tap('[data-key=price][data-p="50"]')
    assert page.locator('[data-projection] tbody tr').count()==3
    tap('[data-cancel-trial]')
    assert stored()==before
    tap('[data-all="100"]')
    tap('[data-all="0"]')
    assert page.is_disabled('[data-confirm]')
    tap('[data-rate="5"]')
    tap('#pause')
    page.wait_for_selector('[data-continue]')
    assert '目标未达成' in page.inner_text('#setup')
    assert '未调整企业设置' in page.inner_text('#setup')
    assert page.inner_text('#date')=='2026-01-31'
    assert not page.is_visible('[data-forecast-review]')
    tap('[data-continue]')
    page.wait_for_function("document.querySelector('#date').textContent!=='2026-01-31'")
    tap('#pause')
    # The clock stops before the IndexedDB transaction commits. Require the
    # pause checkpoint to succeed, then verify its exact day and payload.
    page.wait_for_selector('#save-state[data-state=saved]',state='attached')
    checkpoint=stored()
    assert checkpoint['day']>30 and not checkpoint['first']['guide']
    displayed=page.inner_text('#date')
    page.reload()
    page.wait_for_selector('[data-review]')
    assert page.inner_text('#date')==displayed and stored()==checkpoint
    tap('[data-review]')
    assert '8,963' in page.inner_text('#setup')
    page.set_viewport_size({'width':390,'height':844})
    assert page.eval_on_selector('#setup','el=>el.scrollWidth<=el.clientWidth')
    tap('[data-dismiss]')
    assert page.eval_on_selector('.first-home','el=>el.scrollWidth<=el.clientWidth')
    page.set_viewport_size({'width':1194,'height':834})
    tap('#language')
    menu('#recommended')
    page.wait_for_selector('.first-goal')
    assert 'Easy' in page.inner_text('#status')
    tab('advisor')
    tap('[data-key=price][data-p="50"]')
    tap('[data-save-trial]')
    assert 'Saved' in page.inner_text('[data-saved]')
    tap('[data-confirm]')
    tab('overview')
    tap('[data-rate="3"]')
    tap('#pause')
    page.wait_for_function("document.querySelector('#date').innerText>='2026-01-04'")
    tap('#pause')
    tab('files')
    page.wait_for_selector('#ranks tbody tr')
    saved=stored()
    assert saved['firms'][0]['price']==8.16 and saved['first']['forecast']['to']==15
    page.reload()
    page.wait_for_selector('.first-goal')
    assert page.inner_text('#pause').endswith('Run')
    assert stored()==saved
    tab('controls')
    price=page.get_by_label('Unit price',exact=True)
    price.fill('8.2')
    price.press('Enter')
    assert 'Submitted' in page.inner_text('#view')
    tab('overview')
    tap('[data-rate="5"]')
    tap('#pause')
    page.wait_for_selector('[data-forecast-review]')
    review=page.inner_text('#setup')
    assert 'Goal met' in review and '8.16' in review and '8.2' in review
    assert 'Forecast Days 1–15' in review and 'Observed Days 1–15' in review
    assert 'observation · Yes' in review
    assert 'causal' in review
    page.screenshot(path=os.path.join(tempfile.gettempdir(),'first-review-'+browser.browser_type.name+'.png'))
    tap('[data-continue]')
    page.wait_for_function("document.querySelector('#date').textContent!=='2026-01-31'")
    tap('#pause')
    assert not errors,errors
    print(browser.browser_type.name,'first game passed',flush=True)

with sync_playwright() as p:
    for kind in sys.argv[1:] or ['chromium','webkit']:
        opts={'executable_path':os.getenv('CHROMIUM')} if kind=='chromium' else {}
        with getattr(p,kind).launch(**opts) as browser:run(browser)
