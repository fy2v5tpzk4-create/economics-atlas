"""From a runtime or source root, stop the bundled server before saving and reloading."""
import json, os, socket, subprocess, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

def run(browser, server, url):
    page=browser.new_page(viewport={'width':1280,'height':900})
    page.set_default_timeout(10000)
    errors=[]
    requests=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('request',lambda r:requests.append(r.url))
    page.goto(url)
    page.wait_for_function('navigator.serviceWorker.controller!==null')
    assert json.loads(Path('package.json').read_text())['version'] in page.inner_text('nav')
    page.click('#recommended')
    page.wait_for_selector('.first-goal')
    server.terminate()
    server.wait()
    page.click('[data-rate="5"]')
    page.click('#pause')
    page.wait_for_selector('[data-dismiss]')
    page.click('[data-dismiss]')
    page.click('[data-tab=files]')
    page.wait_for_selector('#ranks tbody tr')
    page.reload()
    page.wait_for_selector('[data-review]')
    page.click('[data-review]')
    assert '8,963.16' in page.inner_text('#setup')
    assert not errors,errors
    assert all(x.startswith(url) for x in requests)
    print(browser.browser_type.name,browser.version,'server stopped, day 30 saved, restored and reviewed offline, no external page request')

with sync_playwright() as p:
    for kind in sys.argv[1:] or ['chromium','webkit']:
        with socket.socket() as sock:
            sock.bind(('127.0.0.1',0))
            port=sock.getsockname()[1]
        server=subprocess.Popen(['node','server.js'],env=dict(os.environ,HOST='127.0.0.1',PORT=str(port)),stdout=subprocess.PIPE)
        try:
            assert b'ready' in server.stdout.readline()
            options={'executable_path':os.getenv('CHROMIUM')} if kind=='chromium' else {}
            with getattr(p,kind).launch(**options) as browser:
                run(browser,server,'http://127.0.0.1:%d/'%port)
        finally:
            if server.poll() is None:
                server.terminate()
                server.wait()
