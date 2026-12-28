"""Exercise the game offline, then use only standalone classroom file bytes."""
import csv, hashlib, functools, http.server, io, os, re, sys, threading
import xml.etree.ElementTree as ET
from pathlib import Path
from playwright.sync_api import sync_playwright

class Static(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

def inspect_papers(page,kind,errors):
    def print_check(name):
        if kind!='chromium': return
        data=page.pdf(prefer_css_page_size=True,print_background=True)
        assert len(re.findall(rb'/Type\s*/Page\b',data))==3,name
        if os.getenv('ATLAS_PRINT_DIR') and name!='embedded':
            target=Path(os.environ['ATLAS_PRINT_DIR'])
            target.mkdir(exist_ok=True,parents=True)
            (target/(name+'.pdf')).write_bytes(data)
            # Tie this print job to its specific standalone HTML input.
            digest=lambda data:hashlib.sha256(data).hexdigest()
            (target/(name+'.sha256')).write_text(digest(Path('dist/'+name+'.html').read_bytes())+' '+digest(data))
    print_check('embedded')
    # Static prints get a fresh document without any active game timers.
    paper=page.context.browser.new_page(offline=True)
    page.close()
    page=paper
    page.on('pageerror',lambda e:errors.append(e.stack or str(e)))
    public=[Path('dist/'+p+'.html').read_text() for p in ('index','student','worksheet-zh','worksheet-en')]
    assert 'gradeActivity' not in public[1]
    assert not list(Path('dist').glob('teacher*'))
    for source in public:
        assert all(x not in source for x in ('solutionGraph','class="ea-example"','teacher-zh.html','teacher-en.html','Teacher commentary','教师讲评 · 示例'))
    for lang in ('zh','en'):
        page.set_content(public[2 if lang=='zh' else 3])
        assert page.locator('article svg').count()==3
        assert page.locator('article li').count()==9
        assert not page.locator('circle,.ea-example,script').count()
        print_check('worksheet-'+lang)
    page.close()

def run(browser):
    kind=browser.browser_type.name
    errors=[]
    page=browser.new_page(viewport={'width':1360,'height':960},has_touch=True)
    page.set_default_timeout(10000)
    page.on('pageerror',lambda e:errors.append(e.stack or str(e)))
    with http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Static,directory='dist')) as server:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        page.goto('http://127.0.0.1:%d/'%server.server_port)
        page.wait_for_function('navigator.serviceWorker.controller!==null')
        server.shutdown()
    page.reload()
    page.tap('#recommended')
    page.wait_for_selector('.first-goal')
    def stored():
        return page.evaluate("""async()=>{
            const db=await bundle.runtime.database()
            const slot=Number(localStorage.getItem('atlas.slot'))
            return [(await bundle.runtime.readSlot(db,slot)).raw,await bundle.runtime.readSlot(db,'board')]
        }""")
    before=stored()
    assert before[0]
    page.tap('[data-tab=classroom]')
    def drag(q,p,end_q,end_p):
        plot=page.locator('[data-graph] svg')
        plot.scroll_into_view_if_needed()
        b=plot.bounding_box()
        def xy(x,y):
            return (b['x']+(60+2.4*x)*b['width']/600,b['y']+(368-1.6*y)*b['height']/482)
        page.mouse.move(*xy(q,p))
        page.mouse.down()
        page.mouse.move(*xy(end_q,end_p),steps=8)
        page.mouse.up()
    def export(selector):
        with page.expect_download() as wait:
            page.tap(selector)
        return wait.value.path().read_bytes()
    def within(n,k='slider'):
        assert abs(int(page.input_value('[data-'+k+']'))-n)<=1
    drag(70,130,110,130)
    within(40)
    page.fill('[data-slider]','40')
    assert '✓' in page.inner_text('[data-readout]')
    page.tap('[data-rule=ceiling]')
    drag(40,80,40,100)
    within(100,'limit')
    page.fill('[data-limit]','95')
    assert '短缺 50' in page.inner_text('[data-gap]')
    svg=ET.fromstring(export('[data-svg]'))
    description=' '.join(svg.itertext())
    assert all(v in description for v in ['E₀','E₁','短缺 50','Qd','Qs','(120, 120)','模拟参照'])
    for rule,values in [('ceiling',[(119,'短缺 2'),(120,'无约束力'),(130,'无约束力')]),
                        ('floor',[(119,'无约束力'),(120,'无约束力'),(121,'过剩 2')])]:
        page.tap('[data-rule='+rule+']')
        for value,label in values:
            page.fill('[data-limit]',str(value))
            assert label in page.inner_text('[data-gap]')
    page.tap('[data-curve=S]')
    drag(130,130,170,130)
    within(40)
    page.tap('[data-mode=along]')
    assert not page.is_visible('[data-limits]')
    drag(100,100,120,120)
    within(120)
    page.tap('[data-curve=D]')
    drag(100,100,80,120)
    within(120)
    page.fill('[data-slider]','120')
    assert '✓' in page.inner_text('[data-readout]') and '80' in page.inner_text('[data-readout]')
    assert 'B (80, 120)' in ' '.join(ET.fromstring(export('[data-svg]')).itertext())
    page.tap('[data-class=policy]')
    assert page.locator('tr[data-measure]').count()==7
    assert page.locator('textarea').count()==10
    page.fill('[data-note="0-0"]','a,"b"\nc')
    page.fill('[data-note="1-4"]','=2+3')
    page.tap('[data-class=graph]')
    page.tap('[data-class=policy]')
    rows=list(csv.reader(io.StringIO(export('[data-csv]').decode('utf-8-sig'))))
    assert rows[-5][1]=='a,"b"\nc' and rows[-1][2]=="'=2+3"
    assert [round(float(x),2) for x in rows[4][1:]]==[4676.81,4717.15,4641.17]
    assert '模拟' in rows[1][0]
    assert before==stored()
    page.tap('[data-class=sheet]')
    page.wait_for_selector('.ea-sheet')
    inspect_papers(page,kind,errors)
    live=browser.new_page(viewport={'width':1360,'height':960},offline=True)
    live.on('pageerror',lambda e:errors.append(e.stack or str(e)))
    live.set_content(Path('dist/student.html').read_text())
    label=live.evaluate('''()=>{
        const w=bundle.perspective.handover()
        bundle.engine.step(w)
        const before=JSON.stringify(w)
        bundle.classroom.renderClassroom(document.querySelector('#classroom'),'en',w)
        const text=document.querySelector('[data-graph]').textContent
        document.querySelector('[data-class=policy]').click()
        return [text,w.market[0].price.toFixed(3),before===JSON.stringify(w)]
    }''')
    assert 'Current bread · Day 31 · P '+label[1] in label[0] and label[2]
    live.close()
    device=browser.new_page(viewport={'width':390,'height':844},has_touch=True,offline=True)
    device.on('pageerror',lambda e:errors.append(e.stack or str(e)))
    device.set_default_timeout(8000)
    device.set_content(Path('dist/student.html').read_text())
    device.tap('#language')
    assert 'Bread market' in device.inner_text('.ea-plot')
    if kind=='chromium':
        touch=device.context.new_cdp_session(device)
        b=device.locator('[data-graph] svg').bounding_box()
        def gesture(event,q):
            point={'x':b['x']+(60+q*2.4)*b['width']/600,'y':b['y']+160*b['height']/482}
            touch.send('Input.dispatchTouchEvent',{'type':event,'touchPoints':[] if event=='touchEnd' else [point]})
        gesture('touchStart',70)
        for q in range(75,111,5):gesture('touchMove',q)
        gesture('touchEnd',110)
        assert abs(int(device.input_value('[data-slider]'))-40)<=1
        print('Chromium touch drag passed',flush=True)
    for section in ('graph','policy','sheet'):
        device.tap('[data-class='+section+']')
        assert device.evaluate('document.documentElement.scrollWidth<=innerWidth'),section
    assert not device.locator('.ea-example,svg circle').count()
    assert not errors,errors
    print(kind,'offline classroom, drags, controls, SVG, CSV, save, separation and narrow layout passed',flush=True)
    if kind=='chromium':print('Three A4 jobs × 3 pages passed',flush=True)

with sync_playwright() as p:
    for kind in sys.argv[1:] or ['chromium','webkit']:
        opts={'executable_path':os.getenv('CHROMIUM')} if kind=='chromium' else {}
        with getattr(p,kind).launch(**opts) as browser:run(browser)
