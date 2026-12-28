"""Run with a previous dist/index.html to test upgrading a live IndexedDB profile."""
import os, sys, threading, http.server, functools, tempfile, shutil
from playwright.sync_api import sync_playwright

class Static(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

def upgrade(browser,url):
    page=browser.new_page(service_workers='block',has_touch=True,viewport={'width':1280,'height':900})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_default_timeout(8000)
    def read():
        return page.evaluate("""async()=>{
          const db=await bundle.runtime.database()
          const {id,raw,assist}=await bundle.runtime.readSlot(db,1)
          return [id,raw,assist,await bundle.runtime.readSlot(db,'board')]
        }""")
    page.goto(url+'/old.html')
    page.tap('[data-rate="5"]')
    page.tap('#pause')
    page.wait_for_selector('.trend')
    page.tap('#pause')
    page.tap('[data-tab=files]')
    page.wait_for_selector('#ranks tbody tr')
    day=page.inner_text('#date')
    saved=read()
    assert saved[3][0]['id']==saved[0]
    page.goto(url+'/index.html')
    page.wait_for_selector('#recommended')
    assert page.inner_text('#date')==day and not page.is_visible('.first-home')
    assert read()==saved
    assert '旧日值已保留' in page.inner_text('#view')
    # Fill the three free slots, cancel the replacement prompt and return to slot 1.
    for key in [2,3,4]:
        page.tap('#recommended')
        page.wait_for_function("key=>localStorage.getItem('atlas.slot')===String(key)",arg=key)
        page.wait_for_selector('.first-goal')
        assert read()==saved
    page.tap('#recommended')
    page.tap('#cancel-slot')
    assert read()==saved
    def originals():
        return page.evaluate("""async()=>{
          const db=await bundle.runtime.database()
          const slots=[]
          for(const key of [1,2,3,4,'board']){
           const d=await bundle.runtime.readSlot(db,key)
           slots.push(key==='board'?d:[d.raw,d.id,d.assist])
          }
          return slots
        }""")
    full=originals()
    page.tap('#switch-roles')
    page.wait_for_selector('[data-stage=intro]')
    page.tap('[data-switch=exit]')
    assert originals()==full
    page.tap('[data-tab=files]')
    page.locator('#slots button').first.tap()
    page.wait_for_function("()=>localStorage.getItem('atlas.slot')==='1'")
    assert page.inner_text('#date')==day and not page.is_visible('.first-home')
    page.tap('#pause')
    page.wait_for_function("day=>document.querySelector('#date').innerText!==day",arg=day)
    page.tap('#pause')
    # Use a fresh origin profile to exercise a first.1 day-30 record in the new build.
    old=browser.new_page(service_workers='block',has_touch=True,viewport={'width':1280,'height':900})
    old.on('pageerror',lambda e:errors.append(str(e)))
    old.set_default_timeout(8500)
    old.goto(url+'/old.html')
    old.wait_for_selector('#tutorial')
    if old.locator('#recommended').count():
        page=old
        page.tap('#recommended')
        page.wait_for_selector('.first-goal')
        page.tap('[data-rate="5"]')
        page.tap('#pause')
        page.wait_for_selector('[data-dismiss]')
        page.tap('[data-dismiss]')
        page.tap('[data-tab=files]')
        page.wait_for_selector('#ranks tbody tr')
        original=originals()
        page.goto(url+'/index.html')
        page.tap('[data-review]')
        page.tap('[data-switch-roles]')
        page.wait_for_selector('[data-stage=intro]')
        for action in ['advisor','trial','incomeTax','confirm','run']:
            page.tap('[data-switch='+action+']')
        page.wait_for_selector('[data-stage=recap]')
        assert '752.14' in page.inner_text('#perspective')
        assert originals()==original
        print(browser.browser_type.name,'previous first-game review and income tax branch passed',flush=True)
    assert not errors,errors
    print(browser.browser_type.name,'upgrade, old scores and slot protection passed',flush=True)

with tempfile.TemporaryDirectory() as root,sync_playwright() as p:
    shutil.copyfile(sys.argv[1],root+'/old.html')
    shutil.copyfile('dist/index.html',root+'/index.html')
    with http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Static,directory=root)) as server:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        for kind in sys.argv[2:] or ['chromium','webkit']:
            opts={'executable_path':os.getenv('CHROMIUM')} if kind=='chromium' else {}
            with getattr(p,kind).launch(**opts) as browser:upgrade(browser,'http://127.0.0.1:%d'%server.server_port)
        server.shutdown()
