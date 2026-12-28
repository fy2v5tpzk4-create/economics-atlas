"""Test real browser seats against a private ephemeral server."""
import os,subprocess,socket
from playwright.sync_api import sync_playwright
with socket.socket() as sock:
    sock.bind(('127.0.0.1',0))
    port=sock.getsockname()[1]
proc=subprocess.Popen(['node','server.js'],env={**os.environ,'PORT':str(port),'HOST':'127.0.0.1'},stdout=subprocess.PIPE)
try:
    assert b'ready' in proc.stdout.readline()
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        seats=[]
        errors=[]
        for i,role in enumerate(['government','enterprise','consumer']):
            page=browser.new_page()
            page.set_default_timeout(8000)
            page.on('pageerror',lambda e:errors.append(str(e)))
            seats.append(page)
            page.goto('http://127.0.0.1:%d/'%port)
            page.click('[data-tab=coop]')
            page.locator('[data-lobby] select').first.select_option(role)
            if not i:
                page.click('[data-op=create]')
                code=page.input_value('[data-lobby] input[readonly]')
            else:
                page.fill('[data-lobby] input',code)
                page.click('[data-op=join]')
            page.wait_for_selector('[data-members]')
        government=seats[0]
        government.click('[data-tab=advisor]')
        government.click('[data-all="50"]')
        government.click('[data-confirm]')
        government.wait_for_function("document.querySelector('#view').innerText.includes('保留待生效政策')")
        government.click('[data-tab=coop]')
        for page in seats:
            page.wait_for_function("!document.querySelector('[data-members]').innerText.includes('AI')")
            page.click('[data-vote]')
        for page in seats:
            page.wait_for_function("document.querySelector('#date').innerText !== '2026-01-01'")
            page.click('[data-tab=controls]')
            assert not page.locator('#view button').first.is_disabled()
        page.reload()
        page.click('[data-tab=coop]')
        page.click('[data-op=poll]')
        page.wait_for_selector('[data-members]')
        page.click('[data-leave]')
        page.wait_for_selector('[data-op=create]')
        assert not errors,errors
        browser.close()
        print('Three browser seats passed')
finally:
    proc.terminate()
    proc.wait()
