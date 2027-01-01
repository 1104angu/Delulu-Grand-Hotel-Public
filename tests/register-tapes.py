"""Run with a static server at the site root and the same Chrome setup as cellar-scene.py.
python3 tests/register-tapes.py http://127.0.0.1:8141/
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

    # Use the existing test camera without changing the production module.
    def expose_view(route):
        response = route.fetch()
        code = response.text().replace('let __cellar=null',
            'globalThis.__registerTest=()=>({go:B5,deck:S5});let __cellar=null')
        route.fulfill(response=response, body=code)

    page.route('**/index-Cu0rZrRB.js*', expose_view)

    def start():
        page.goto(url + '?lang=zh-TW', wait_until='domcontentloaded')
        page.wait_for_function('!document.querySelector("#start-button").disabled', timeout=240000)
        page.fill('#guest-name', 'Check')
        page.click('#start-button', timeout=60000)
        page.evaluate("__registerTest().go('gramophone')")
        page.wait_for_function("__registerTest().deck.root.getObjectByName('tape') !== undefined", timeout=60000)

    # Only seed the four other tapes. The laundry pickup must work through
    # the real crosshair, mesh visibility, key handler and separate save.
    page.goto(url, wait_until='domcontentloaded')
    page.evaluate("""localStorage.setItem('delulu-public.rohe.1', JSON.stringify({
        ids:['brick','sea','night','roof'], awake:true
    }))""")
    start()
    page.wait_for_function("document.querySelector('.tape-tab small').textContent === '4/5'")
    page.keyboard.press('j')
    page.click('.tape-tab')
    assert page.evaluate("document.querySelectorAll('.tape-strip canvas').length") == 4
    assert page.evaluate("document.querySelector('.tape-strip button img') !== null")
    page.keyboard.press('Escape')
    page.wait_for_function('document.querySelector("#folio").hidden')
    page.wait_for_function('__registerTest().deck.aim()', timeout=10000)
    page.keyboard.press('e')
    page.wait_for_function("""document.querySelector('#tape-toast')?.getAttribute('aria-label') === '曬痕'""", timeout=8000)
    page.wait_for_function("!document.querySelector('.ang-click').hidden", timeout=8000)
    assert page.evaluate("localStorage.getItem('delulu-public.collectibles.rohe.red-sun')") == '1'

    def full_album():
        page.keyboard.press('j')
        page.click('.tape-tab')
        assert page.evaluate("document.querySelector('.tape-tab small').textContent") == '5/5'
        assert page.evaluate("document.querySelectorAll('.tape-strip canvas').length") == 5
        assert '曬痕' in page.evaluate("document.querySelector('.tape-track h3').textContent")
        page.keyboard.press('m')
        assert page.evaluate("""Array.from(document.querySelectorAll('#guest-map nav button'))
            .filter(b=>b.offsetWidth).map(b=>b.textContent)""") == ['1F', '2F', '3F']

    full_album()
    start()
    assert page.evaluate("!__registerTest().deck.root.getObjectByName('tape').visible")
    assert page.evaluate("document.querySelector('.ang-click').hidden")
    full_album()
    assert not errors, errors
    browser.close()
    print('ok register: laundry pickup, 4/5 to 5/5, quick map and reload')
