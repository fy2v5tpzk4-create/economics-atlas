"""Touch walkthrough on the built game after the local server shuts down."""
import tempfile
from playwright.sync_api import sync_playwright
import os, sys, json, threading, http.server, functools

class Static(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

def run(browser):
    errors=[]
    page=browser.new_page(viewport={'width':1024,'height':768},has_touch=True)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_default_timeout(6500)
    server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Static,directory='dist'))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    page.goto('http://127.0.0.1:%d/'%server.server_port)
    page.wait_for_selector('#tutorial',state='attached')
    page.wait_for_function('navigator.serviceWorker.controller!==null')
    server.shutdown()
    server.server_close()
    def menu():
        if not page.is_visible('nav'):page.tap('#left')
        page.tap('#tutorial')
    def press(key):page.tap('#lesson [data-lesson="'+key+'"]')
    def phase(key):page.wait_for_selector('#lesson [data-phase="'+key+'"]')
    def state():return page.evaluate("JSON.parse(localStorage.getItem('atlas.tutorial.v1'))")
    def world():return json.loads(json.loads(state()['w'])['payload'])
    def db():
        return page.evaluate("""async()=>{
          const db=await bundle.runtime.database()
          const store=db.transaction('games').objectStore('games')
          const all=store.getAll()
          return new Promise(resolve=>{all.onsuccess=()=>resolve(JSON.stringify([localStorage.getItem('atlas.slot'),all.result]))})
        }""")
    # Create an actual ranked game so isolation checks are not vacuous.
    page.tap('[data-rate="5"]')
    page.tap('#pause')
    page.wait_for_selector('.trend')
    page.tap('#pause')
    page.tap('#left')
    page.tap('[data-tab=files]')
    page.wait_for_selector('#ranks tbody tr')
    before=db()
    day=page.inner_text('#date')
    menu()
    press('skip')
    assert state() is None and db()==before
    def open_advice():
        phase('inventory')
        press('answer0')
        phase('inventory')
        assert page.inner_text('[data-hint]')
        press('answer1')
        phase('profit')
        press('answer2')
        phase('cash')
        press('down')
        phase('advisor')
        press('open')
        phase('risk')
        press('margin')
        phase('price')
    def preview():
        press('tier25')
        phase('price')
        press('tier50')
        phase('production')
        press('tier50')
        phase('simulate')
        press('simulate')
        phase('compare')
    def decide(accept):
        press('trial')
        phase('tradeoff')
        press('base')
        phase('decide')
        press('accept' if accept else 'decline')
        phase('run')
    def run_days():
        page.select_option('[data-speed]','5')
        press('play')
        phase('checkStock')
        f=world()['firms'][0]
        press('up' if f['inventory']>state()['initial']['inventory'] else 'down')
        press('play')
        phase('checkWages')
        press('up')
        press('play')
        phase('recap')
        assert world()['day']==25
        assert page.locator('[data-result]').count()==3
        assert page.locator('[data-result=inventory] td').nth(4).inner_text()==format(world()['firms'][0]['inventory'],',.2f')
        assert db()==before
    menu()
    press('restart')
    initial=state()['w']
    assert world()['day']==10
    assert page.locator('.lesson-stats strong').count()==3
    page.tap('.lesson-details summary')
    assert page.is_visible('.lesson-details .lesson-line')
    open_advice()
    preview()
    assert state()['w']==initial
    press('cancel')
    phase('price')
    assert state()['w']==initial
    press('exit')
    assert page.inner_text('#date')==day and db()==before
    menu()
    press('resume')
    phase('price')
    page.reload()
    page.wait_for_selector('#tutorial',state='attached')
    menu()
    press('resume')
    phase('price')
    assert state()['w']==initial and db()==before
    preview()
    decide(False)
    assert state()['w']==initial
    run_days()
    page.screenshot(path=os.path.join(tempfile.gettempdir(),'tutorial-'+browser.browser_type.name+'.png'))
    press('restart')
    assert state()['w']==initial
    press('language')
    assert 'Inventory' in page.inner_text('#lesson')
    page.set_viewport_size({'width':390,'height':844})
    open_advice()
    preview()
    decide(True)
    assert abs(world()['firms'][0]['price']-8.73)<1e-6
    press('play')
    page.wait_for_function("document.querySelector('[data-elapsed]')?.textContent==='1'")
    press('play')
    paused=world()['day']
    page.wait_for_timeout(1100)
    assert world()['day']==paused
    press('play')
    press('exit')
    after=state()['w']
    page.wait_for_timeout(1200)
    assert state()['w']==after and db()==before
    menu()
    press('resume')
    run_days()
    assert page.eval_on_selector('#lesson','el=>el.scrollWidth<=el.clientWidth')
    assert page.eval_on_selector('.lesson-table','el=>el.scrollWidth<=el.clientWidth')
    page.screenshot(path=os.path.join(tempfile.gettempdir(),'lesson-phone-'+browser.browser_type.name+'.png'))
    assert db()==before and page.inner_text('#date')==day
    press('first')
    page.wait_for_selector('.first-goal')
    assert '企业' in page.inner_text('#status') and '简单' in page.inner_text('#status')
    assert page.inner_text('#date')=='2026-01-01'
    assert page.inner_text('#pause').endswith('运行')
    assert state()['phase']=='recap'
    # The existing slot and ranked entry survive the handoff verbatim.
    old,slots=json.loads(before)
    new,after=json.loads(db())
    assert old!=new and all(x in after for x in slots)
    assert not errors,errors
    print(browser.browser_type.name,'tutorial passed',flush=True)

with sync_playwright() as p:
    for kind in sys.argv[1:] or ['chromium','webkit']:
        opts={'executable_path':os.getenv('CHROMIUM')} if kind=='chromium' else {}
        with getattr(p,kind).launch(**opts) as browser:run(browser)
