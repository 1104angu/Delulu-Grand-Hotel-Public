"""Regression for the two parts of the hidden ending. Serve the game at the site root.
python3 tests/cellar-story.py http://127.0.0.1:8141/
"""
import sys
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8141/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=[
        '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'])
    page = browser.new_page(viewport={'width': 960, 'height': 540})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))

    def expose_view(route):
        response = route.fetch()
        code = response.text().replace('let __cellar=null',
            'globalThis.__story=()=>({go:B5,p:x5,c:__cellar,t:S5.collection});let __cellar=null')
        route.fulfill(response=response, body=code)

    page.route('**/index-Cu0rZrRB.js*', expose_view)

    def load():
        page.goto(url + '?lang=zh-TW', wait_until='domcontentloaded')
        page.wait_for_function('!document.querySelector("#start-button").disabled', timeout=240000)
        assert not errors, errors

    load()
    page.fill('#guest-name', 'Check')
    page.click('#start-button', timeout=60000)
    page.evaluate("__story().go('lounge')")
    page.wait_for_function('__story().c && __story().t')
    # Seed the collection, then step the real cellar clock without waiting for recordings.
    page.evaluate("""(()=>{
        const {p,c,t}=__story();
        t.wake();
        for(const id of ['brick','sea','night','roof','laundry'])t.take(id);
        const tick=c.draw.bind(c);
        c.draw=()=>{};
        window.jump=dt=>{c.second+=dt;tick(1000)};
        window.faceDoor=()=>{
            p.locked=true;p.position.x=2;p.position.z=26.2;p.yaw=Math.PI;p.pitch=0;
            p.syncCamera();p.camera.updateMatrixWorld(true);return c.hint('lounge')
        }
    })()""")

    def enter():
        page.wait_for_function('!!faceDoor()')
        page.keyboard.press('e')
        page.wait_for_function('__story().c.open')
        page.keyboard.press('Space')
        page.evaluate('jump(3)')

    def listen(track):
        page.keyboard.press(str(track))
        page.evaluate('[4,3,60,5,3,1].forEach(jump)')

    enter()
    listen(4)
    listen(4)
    assert page.evaluate('__story().c.heard') == 1
    page.keyboard.press('2')
    page.evaluate('[4,3].forEach(jump)')
    page.keyboard.press('Escape')
    page.wait_for_function('!__story().c.open')
    enter()
    assert page.evaluate("""Array.from(document.querySelectorAll('#cellar [data-heard]'),
        b=>b.textContent)""") == ['04']
    for track in [5, 2, 1, 3]:
        listen(track)
    assert page.evaluate('__story().c.heard===5 && !__story().c.found')
    page.click('#cellar .book-link')
    page.evaluate('[.81,4.9].forEach(jump)')
    assert page.evaluate('__story().c.read && !__story().c.found')
    page.evaluate('jump(.24)')
    assert page.evaluate('__story().c.found')
    page.evaluate('[4.22,3.2,1.1].forEach(jump)')
    page.wait_for_function("document.querySelector('#ending .cellar-entry')")
    assert page.evaluate("document.querySelector('.cellar-entry h1').textContent") == '哈瓦那'
    assert page.evaluate("localStorage.getItem('delulu-public.cellar.1')") == '1'
    page.click('#ending .skip')
    page.wait_for_function("!document.querySelector('.cellar-entry')")
    load()  # A saved cellar medal must not prevent the next game from starting.
    browser.close()
    print('ok cellar story: replay, interrupted tape, re-entry, register, reveal, skip and reload')
