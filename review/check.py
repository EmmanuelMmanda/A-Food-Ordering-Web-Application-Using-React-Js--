"""Run from the project root: python review/check.py <path-to-browser-build> [--preview]
Intercept every browser request; never send orders to a remote endpoint."""
import sys, os
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

root = Path(sys.argv[1]).resolve()
target = Path(os.environ.get('ARTIFACTS', 'captures'))
target.mkdir(exist_ok=True)
preview = '--preview' in sys.argv
meals = {'chicken': {'desc': 'Chapati, salad & roast chicken', 'price': 2000, 'img': 'meal.webp'},
         'rice': {'desc': 'Rice & roast potatoes', 'price': 4000, 'img': 'meal.webp'}}
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROMIUM"))
    for width, height in [(390,844),(768,1024),(1440,900),(320,568),(680,770),(844,390)]:
        page = browser.new_page(viewport={'width':width,'height':height}, has_touch=width<1024)
        page.set_default_timeout(4000)
        errors, requests = [], []
        result = 'refuse'
        menu = 'error'
        def route(req):
            url = urlparse(req.request.url)
            if url.hostname == 'foody.test':
                file = root / (url.path.strip('/') or 'index.html')
                if file.exists(): return req.fulfill(path=file)
                if url.path in ('/meal.webp', '/logo.png','/figtree-latin-variable.woff2','/manifest.json'):
                    return req.fulfill(path='public/logo.png' if url.path == '/meal.webp' else 'public'+url.path)
            if not preview and url.hostname == 'foody-review-only.firebaseio.com':
                if url.path == '/meals.json':
                    if menu == 'error': return req.fulfill(status=503)
                    return req.fulfill(json=meals if menu=='ready' else {})
                if url.path == '/orders.json':
                    assert req.request.method=='POST'
                    requests.append(req.request.post_data_json)
                    if result=='refuse': return req.fulfill(status=403)
                    if result=='lost': return req.abort()
                    if result=='empty': return req.fulfill(json={})
                    return req.fulfill(json={'name': 'received123'})
            errors.append(req.request.url)
            req.abort()
        page.route('**/*',route)
        page.on('pageerror',lambda err: errors.append(str(err)))
        page.goto('https://foody.test/')
        def btn(label): return page.get_by_role('button',name=label)
        def exact(text): return page.get_by_text(text, exact=True)
        def checklayout():
            assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
            assert page.evaluate("document.fonts.check('16px Figtree')")
            assert page.evaluate("[...document.querySelectorAll('button')].filter(b=>b.offsetWidth).every(b=>b.offsetHeight>=44 && b.offsetWidth>=44)")
        def shot(which):
            page.evaluate("document.fonts.ready")
            page.evaluate("Promise.all([...document.images].map(img=>img.decode()))")
            checklayout()
            if preview: page.screenshot(path=target/f'{width}-{which}.png', full_page=True)
        if not preview:
            menu='empty'
            btn('Try again').click()
            exact('No meals available right now.').wait_for()
            menu='ready'
            btn('Try again').click()
        btn('View cart, 0').click()
        exact('Your cart is empty').wait_for()
        btn('Back to menu').last.click()
        btn('Add one Chapati').click()
        btn('Remove one Chapati').click()
        btn('View cart, 0').wait_for()
        btn('Add one Chapati').click()
        btn('Add one Chapati').click()
        btn('Add one Rice').click()
        page.evaluate('scrollTo(0,0)')
        shot('menu')
        btn('View cart · TSh 8,000').click()
        assert page.locator('.cart-row').count()==2
        assert page.locator('.cart-row').first.get_by_text('TSh 4,000').is_visible()
        shot('delivery')
        btn('Confirm order').click()
        assert page.locator('input:invalid').count()==3
        page.get_by_label('Name').fill('Maya K.')
        page.get_by_label('Phone number').fill('missing')
        page.get_by_label('Address').fill('Mikocheni, Dar es Salaam')
        btn('Confirm order').click()
        assert len(requests)==0 and page.locator('input:invalid').count()==1
        page.get_by_label('Phone number').fill('+255 700 000 042')
        btn('Back to menu').click()
        btn('View cart, 3').click()
        assert page.get_by_label('Address').input_value()=='Mikocheni, Dar es Salaam'
        page.evaluate('scrollTo(0,0)')
        page.evaluate("document.querySelector('form').requestSubmit();document.querySelector('form').requestSubmit()")
        if preview:
            exact('Delivery details checked. No order was sent.').wait_for()
            assert not requests
            btn('Remove Chapati').click()
            assert page.locator('.cart-row').count()==1
            btn('Remove Rice').click()
            exact('Your cart is empty').wait_for()
        else:
            page.get_by_role('alert').wait_for()
            assert len(requests)==1
            assert requests[0]['fullname']=='Maya K.' and requests[0]['phone']=='+255 700 000 042'
            assert [(i['id'],i['amount']) for i in requests[0]['mealsData']]==[('chicken',2),('rice',1)]
            assert page.locator('.cart-row').count()==2 and page.get_by_label('Name').input_value()=='Maya K.'
            for result in ['lost','empty']:
                btn('Confirm order').click()
                btn('I checked').wait_for()
                assert btn('Confirm order').is_disabled()
                btn('I checked').click()
            result='acknowledged'
            btn('Confirm order').click()
            exact('Reference: received123').wait_for()
            btn('Back to menu').last.click()
            btn('View cart, 0').wait_for()
            assert len(requests)==4
        assert not errors, errors
        print('PASS', 'preview' if preview else 'production build / intercepted API', width, height)
        page.close()
    browser.close()
