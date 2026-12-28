"""Two entry points, cancellation, independent saves, resume and actual settlement."""
import functools,http.server,os,sys,threading
import tempfile
from playwright.sync_api import sync_playwright

class Static(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

def run(browser):
    name=browser.browser_type.name
    errors=[]
    p=browser.new_page(viewport={'width':1194,'height':834},has_touch=True)
    p.set_default_timeout(9500)
    p.on('pageerror',lambda err:errors.append(str(err)))
    with http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Static,directory='dist')) as server:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        p.goto('http://127.0.0.1:%d/'%server.server_port)
        p.wait_for_selector('#switch-roles')
        p.wait_for_function('navigator.serviceWorker.controller!==null')
        server.shutdown()
    def tap(k):p.tap('[data-switch="'+k+'"]')
    def check(k):
        p.wait_for_selector('#perspective [data-stage="'+k+'"]')
        assert p.eval_on_selector('#perspective','el=>el.scrollWidth<=el.clientWidth')
        assert not p.is_visible('.switch-status.bad')
    def state():
        return p.evaluate("""async()=>{
          const db=await bundle.runtime.database()
          const store=db.transaction('games').objectStore('games')
          const req=store.getAllKeys()
          const keys=await new Promise(resolve=>req.onsuccess=()=>resolve(req.result))
          const formal=[localStorage.getItem('atlas.slot'),localStorage.getItem('atlas.tutorial.v1')],runs=[]
          for(const k of keys){
           const data=await bundle.runtime.readSlot(db,k)
           if(String(k).startsWith('perspective.'))runs.push(data.w)
           else formal.push([k,data.raw||data,data.rev,data.assist])
          }
          return [formal,runs]
        }""")
    def shot(k):p.screenshot(path=os.path.join(tempfile.gettempdir(),'roles-'+name+'-'+k+'.png'))
    p.tap('#recommended')
    p.wait_for_selector('.first-goal')
    p.tap('[data-rate="5"]')
    p.tap('#pause')
    p.wait_for_selector('[data-switch-roles]')
    p.wait_for_function("""async()=>{
      const db=await bundle.runtime.database()
      return (await bundle.runtime.readSlot(db,2)).w.day===30
    }""")
    before,_=state()
    p.tap('[data-switch-roles]')
    check('intro')
    unchanged,runs=state()
    assert unchanged==before and len(runs)==1
    w=runs[0]
    assert w['day']==30 and w['ai']==['enterprise','consumer'] and w['config']['role']=='government'
    assert p.locator('[data-outcome]').count()==3
    shot('intro')
    tap('advisor')
    check('advisor')
    assert p.locator('.switch-cost').count()==3
    tap('trial')
    check('trial')
    assert p.is_disabled('[data-switch=confirm]')
    assert p.locator('#perspective tbody tr').count()==3
    tap('incomeTax')
    tap('cancel')
    check('advisor')
    assert state()==[before,runs]
    tap('trial')
    tap('salesTax')
    shot('trial')
    tap('confirm')
    check('run')
    confirmed=state()[1][0]
    assert confirmed['pending']==[{'key':'salesTax','value':.04,'day':44}]
    assert confirmed['gov']['salesTax']==.05
    tap('day')
    p.wait_for_function("document.querySelector('#perspective').innerText.includes('第 31 天 /')")
    saved=state()
    assert saved[0]==before and saved[1][0]['day']==31
    p.reload()
    p.wait_for_selector('[data-review]')
    p.tap('#switch-roles')
    check('library')
    tap('load0')
    check('run')
    assert state()==saved
    tap('run')
    check('recap')
    assert '849.20' in p.inner_text('#perspective')
    assert '不能证明因果' in p.inner_text('#perspective')
    p.tap('#perspective summary')
    assert '第 44 天' in p.inner_text('#perspective ul')
    p.tap('#perspective summary')
    shot('recap')
    formal,runs=state()
    assert formal==before
    assert runs[0]['gov']['salesTax']==.04 and runs[0]['day']==45
    tap('exit')
    assert p.inner_text('#date')=='2026-01-31'
    p.tap('#switch-roles')
    check('library')
    tap('lang')
    p.set_viewport_size({'width':390,'height':844})
    tap('new')
    check('intro')
    shot('phone')
    tap('advisor')
    check('advisor')
    tap('trial')
    check('trial')
    tap('hold')
    shot('phone-trial')
    tap('confirm')
    check('run')
    assert state()[1][-1]['pending']==[]
    tap('run')
    check('recap')
    shot('phone-recap')
    assert '797.67' in p.inner_text('#perspective')
    assert 'No new policy' in p.inner_text('#perspective')
    formal,again=state()
    assert len(again)==2 and again[0]==runs[0] and formal==before
    tap('exit')
    assert not errors,errors
    print(name,'government scenario passed',flush=True)

with sync_playwright() as p:
    for kind in sys.argv[1:] or ['chromium','webkit']:
        opts={'executable_path':os.getenv('CHROMIUM')} if kind=='chromium' else {}
        with getattr(p,kind).launch(**opts) as browser:run(browser)
