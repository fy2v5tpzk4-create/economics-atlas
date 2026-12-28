"""Run after node build.js with Playwright Python + Chromium/WebKit."""
import tempfile
from playwright.sync_api import sync_playwright
from pathlib import Path
import os,sys,threading,http.server,functools
class Static(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
def run(browser):
    errors=[]
    page=browser.new_context(viewport={"width":1194,"height":834},has_touch=True).new_page()
    page.set_default_timeout(4000)
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda m: print(m.text[:300]) if m.type=='error' else None)
    server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Static,directory='dist'))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    url='http://127.0.0.1:%d/'%server.server_port
    page.goto(url)
    click=page.click
    def tab(key):
        if not page.is_visible('nav'):click('#left')
        click('[data-tab='+key+']')
    page.wait_for_selector('#pause')
    page.wait_for_function('navigator.serviceWorker.controller!==null')
    server.shutdown()
    server.server_close()
    page.evaluate('window.stop()')
    print(page.inner_text('#status'))
    click('[data-rate="5"]')
    click('#pause')
    page.wait_for_function("document.querySelector('.trend')!==null")
    click('#pause')
    day=page.inner_text('#date')
    page.wait_for_timeout(400)
    assert day==page.inner_text('#date')
    click('[data-consult]')
    page.wait_for_selector('[data-all="50"]')
    assert page.is_disabled('[data-confirm]')
    click('[data-all="100"]')
    assert not page.is_disabled('[data-confirm]')
    click('[data-all="0"]')
    assert page.is_disabled('[data-confirm]')
    click('[data-all="50"]')
    for n in [0,25,50,75,100]:
        click('[data-key=rate][data-p="%d"]'%n)
        assert page.get_attribute('[data-key=rate][data-p="%d"]'%n,'aria-pressed')=='true'
    click('[data-all="0"]')
    click('[data-key=rate][data-p="25"]')
    assert '2.875%' in page.inner_text('[data-preview]')
    assert page.locator('[data-projection] tbody tr').count()==3
    page.screenshot(path=os.path.join(tempfile.gettempdir(),'advisor-'+browser.browser_type.name+'.png'),full_page=True)
    tab('advisor')
    assert page.is_visible('[data-key=rate]')
    click('[data-key=rate][data-p="25"]')
    click('[data-confirm]')
    assert not page.is_visible('[data-key=rate]')
    tab('files')
    page.wait_for_selector('#filter-assist')
    assert page.input_value('#filter-assist')=='adopted'
    assert '已采纳' in page.inner_text('#ranks tbody')
    page.reload()
    page.wait_for_selector('#pause')
    tab('advisor')
    assert '保留待生效政策' in page.inner_text('#view')
    tab('overview')
    page.screenshot(path=os.path.join(tempfile.gettempdir(),'atlas-'+browser.browser_type.name+'.png'))
    tab('files')
    print(page.inner_text('#view')[:200])
    click('#save')
    page.wait_for_selector('#toast')
    with page.expect_download() as d:click('#download')
    page.on('dialog',lambda dialog:dialog.accept())
    page.set_input_files('#view input[type=file]',{"name":"backup.json","mimeType":"application/json","buffer":d.value.path().read_bytes()})
    page.wait_for_selector('.metrics')
    assert day==page.inner_text('#date')
    page.reload()
    page.wait_for_selector('#pause')
    assert day==page.inner_text('#date')
    other=page.context.new_page()
    other.goto(url)
    other.wait_for_selector('#pause')
    tab('files')
    click('#save')
    page.wait_for_selector('#toast')
    other.click('[data-tab=files]')
    other.wait_for_selector('#notice')
    assert '另一标签页' in other.inner_text('#notice')
    other.close()
    page.evaluate('''async()=>{
      const db=await bundle.runtime.database()
      await new Promise(resolve=>{
        const tx=db.transaction('games','readwrite')
        const store=tx.objectStore('games')
        const get=store.get(1)
        get.onsuccess=()=>store.put({...get.result,raw:'corrupt'},1)
        tx.oncomplete=resolve
      })
    }''')
    recovered=page.context.new_page()
    recovered.goto(url)
    recovered.wait_for_selector('#toast')
    assert '恢复' in recovered.inner_text('#toast')
    assert day==recovered.inner_text('#date')
    recovered.close()
    page.reload()
    page.wait_for_selector('#pause')
    click('#new')
    page.select_option('#mode','linked')
    click('#start')
    tab('controls')
    for role in ['government','enterprise','consumer']:
        click('[data-role='+role+']')
        page.locator('#view input[type=number]').first.fill('10')
        page.locator('#view input[type=number]').first.press('Enter')
        assert '已提交' in page.inner_text('#view'), page.inner_text('#view')[:200]
    tab('advisor')
    for role in ['government','enterprise','consumer']:
        click('[data-role='+role+']')
        click('[data-all="50"]')
        assert page.is_visible('[data-preview] b')
    for key in ['market','tasks','learning','reports','coop','overview']:
        tab(key)
        assert len(page.inner_text('#view'))>8
        print(key,page.inner_text('#view')[:40])
        if key=='reports':
            page.select_option('[data-metric]',index=1)
            page.evaluate('window.print=()=>window.printRequested=true')
            click('[data-format=pdf]')
            assert page.evaluate("window.printRequested && !!document.getElementById('atlas-report-print')")
            page.evaluate("window.dispatchEvent(new Event('afterprint'))")
            for fmt in ['csv','json','html','docx']:
                with page.expect_download() as d: click('[data-format='+fmt+']')
                assert d.value.path().stat().st_size>100
    click('#language')
    click('#theme')
    page.set_viewport_size({"width":390,"height":844})
    if page.is_visible('aside'):click('#right')
    if not page.is_visible('nav'):click('#left')
    click('#new')
    page.select_option('#mode','sandbox')
    page.wait_for_selector('#custom input:visible')
    click('#start')
    if page.is_visible('nav'):click('#left')
    for key in ['advisor','controls','market','learning','reports','tasks','files','overview']:
        tab(key)
        assert page.evaluate('document.documentElement.scrollWidth')<=390,key
    click('#left')
    click('#new')
    page.select_option('#difficulty','hard')
    click('#start')
    page.wait_for_selector('#setup',state='hidden')
    assert 'Hard' in page.inner_text('#status')
    page.wait_for_selector('.metrics')
    assert not page.is_visible('[data-consult]')
    tab('advisor')
    assert page.is_visible('[data-all="100"]')
    assert not errors,errors
    print(browser.browser_type.name,'passed')
with sync_playwright() as p:
    for kind in sys.argv[1:] or ['chromium','webkit']:
        opts={'executable_path':os.getenv('CHROMIUM')} if kind=='chromium' else {}
        with getattr(p,kind).launch(**opts) as browser:run(browser)
