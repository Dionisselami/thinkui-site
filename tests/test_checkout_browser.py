"""Offline browser checks: uv run --with playwright python tests/test_checkout_browser.py"""
import unittest
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
HOST = 'https://store.test'


class Checkout(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pw = sync_playwright().start()
        cls.browser = cls.pw.chromium.launch(channel='chrome')

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.pw.stop()

    def setUp(self):
        self.page = self.browser.new_page(service_workers='block', reduced_motion='reduce')
        self.addCleanup(self.page.close)
        self.page.set_default_timeout(3500)
        self.page.route('**/*', self.route)
        self.arm = ''
        self.auth = False
        self.orders = []
        self.state = dict(state='off', eligible=False)
        self.status = 200

    def route(self, route):
        req = route.request
        path = urlsplit(req.url).path
        if not req.url.startswith(HOST + '/'):
            return route.abort()
        if req.resource_type in ('image', 'font', 'media'):
            return route.abort()
        if path.startswith('/assets/'):
            file = ROOT / path[1:]
            return route.fulfill(path=file) if file.is_file() else route.abort()
        if path in ('/pricing', '/signup', '/login', '/'):
            name = path[1:] or 'index-p30'
            return route.fulfill(path=ROOT / self.arm / (name + '.html'))
        if path == '/hosted':
            return route.fulfill(body='Hosted checkout', content_type='text/html')
        if path == '/api/billing/checkout':
            self.orders.append(req.post_data)
            return route.fulfill(json={'url': HOST + '/hosted'}, status=self.status)
        if path == '/api/auth/email':
            self.orders.append(req.post_data_json['plan'])
            return route.fulfill(json={'ok': True, 'challenge': 'stub'})
        if path == '/api/offer30/start':
            self.assertEqual(req.method, 'POST')
            self.orders.append('start')
            self.state.update(state='active', remaining=1200, duration=1200)
        if path == '/api/offer30/claim':
            plan = req.post_data_json['plan']
            self.orders.append(plan)
            self.state['claimed'] = True
            result = {'url': HOST + '/hosted'} if self.auth else {'next': '/signup?plan=' + plan}
            if getattr(self, 'wrong_plan', False):
                result['plan'] = 'pro'
            return route.fulfill(json=result if self.status == 200 else {'error':'off'}, status=self.status)
        data = {'/api/auth/session': {'authenticated': self.auth}, '/api/auth/methods': {'email': True},
                '/api/offer30/state': self.state, '/api/offer30/start': self.state}
        return route.fulfill(json=data.get(path, {}))

    def test_signed_in_without_embed(self):
        self.auth = True
        for self.arm, plan in [('', 'starter'), ('nt', 'pro'), ('nt', 'lifetime')]:
            self.page.goto(HOST + '/pricing?plan=' + plan, wait_until='networkidle')
            self.page.click('#plan-cta')
            self.page.wait_for_url(HOST + '/hosted')
            self.assertIn(plan, self.orders[-1])

    def test_signup(self):
        for self.arm in ['', 'nt']:
            self.page.goto(HOST + '/pricing?plan=lifetime')
            self.assertFalse(self.page.locator('[data-plan-terms]').is_visible())
            self.page.click('#plan-cta')
            expect(self.page.locator('input[value=lifetime]')).to_be_checked()
            for plan in ['lifetime', 'starter']:
                self.page.locator('label').filter(has=self.page.locator('input[value=' + plan + ']')).click()
                for provider in ['google', 'github']:
                    expect(self.page.locator('.oauth a[href*=' + provider + ']')).to_have_attribute('href', '/api/auth/' + provider + '?plan=' + plan)
                expect(self.page.locator('.auth__foot a')).to_have_attribute('href', '/login?plan=' + plan)
            self.assertEqual('3-day' in self.page.inner_text('.planpick'), not self.arm)


    def popup(self, width=390):
        self.arm = 'nt'
        self.state = dict(state='active', eligible=True, remaining=1200, duration=1200,
                          prices={'monthly': dict(net='$6.99', list='$9.99', suffix='/month'),
                                  'lifetime': dict(net='$133', list='$190', suffix='once')})
        self.page.set_viewport_size(dict(width=width, height=800))
        self.page.goto(HOST + '/')
        expect(self.page.locator('[data-o30-time]')).to_have_text('20:00', timeout=1500)
        self.assertTrue(self.page.locator('.o30__card').evaluate('(el)=>el.scrollWidth<=el.clientWidth'))
        self.assertEqual(self.page.locator('.o30__plan').count(), 2)

    def test_claim_signup(self):
        self.popup(320)
        self.page.click('[data-plan=lifetime]')
        expect(self.page.locator('[data-o30-cta]')).to_contain_text('$133')
        self.page.click('[data-o30-cta]')
        self.page.wait_for_url(HOST + '/signup?plan=lifetime')
        self.assertEqual(self.orders, ['lifetime'])
        expect(self.page.locator('input[value=lifetime]')).to_be_checked()
        expect(self.page.locator('.o30-signup')).to_contain_text('$133')
        self.assertNotIn('$152', self.page.inner_text('body'))
        self.page.locator('label').filter(has_text='Free').first.click()
        expect(self.page.locator('.o30-signup')).to_be_hidden()
        self.page.locator('label').filter(has_text='Monthly').first.click()
        expect(self.page.locator('.o30-signup')).to_contain_text('$6.99')
        self.state['remaining'] = 1
        self.page.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
        expect(self.page.locator('.o30-signup')).to_contain_text('ended', timeout=2500)
        self.assertIn('$152', self.page.inner_text('.planpick'))

    def test_claim_refused(self):
        self.status = 403
        self.popup(1280)
        self.page.click('[data-o30-cta]')
        expect(self.page.locator('.o30__card')).to_contain_text('unavailable', timeout=1200)
        self.assertEqual(self.orders, ['starter'])

    def test_expiry(self):
        self.popup()
        self.state['remaining'] = 1
        self.page.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
        expect(self.page.locator('.o30__card')).to_contain_text('ended', timeout=2500)
        self.assertEqual(self.orders, [])

    def test_claim_hosted(self):
        self.auth = True
        self.popup()
        self.page.click('[data-o30-cta]')
        self.page.wait_for_url(HOST + '/hosted')
        self.assertEqual(self.orders, ['starter'])


    def test_wrong_checkout_refused(self):
        self.auth = self.wrong_plan = True
        self.popup()
        self.page.click('[data-o30-cta]')
        expect(self.page.locator('[data-o30-err]')).to_be_visible(timeout=1000)
        self.assertEqual(self.page.url, HOST + '/')

    def test_trial_arm_no_popup(self):
        self.state = dict(state='active', eligible=True, remaining=1200, duration=1200)
        self.page.goto(HOST + '/', wait_until='networkidle')
        self.assertFalse(self.page.locator('.o30__card').is_visible())

    def test_new_timer_and_reopen(self):
        self.arm = 'hm/nt'
        self.state = dict(state='none', eligible=True, remaining=0, duration=1200)
        self.page.clock.install()
        self.page.goto(HOST + '/', wait_until='networkidle')
        self.page.clock.fast_forward(8001)
        expect(self.page.locator('[data-o30-time]')).to_have_text('20:00', timeout=1500)
        self.page.get_by_text('No thanks', exact=True).click()
        self.page.clock.fast_forward(61000)
        self.page.click('.o30bar__claim')
        expect(self.page.locator('[data-o30-time]')).to_have_text('18:59', timeout=1000)
        self.assertEqual(self.orders, ['start'])

    def test_pro_email(self):
        self.arm = 'nt'
        self.state = dict(state='active', eligible=True, remaining=600, claimed=True,
                          prices={'monthly': {'net': '$6.99'}, 'lifetime': {'net': '$133'}})
        self.page.goto(HOST + '/signup?plan=pro', wait_until='networkidle')
        expect(self.page.locator('input[value=pro]')).to_be_checked()
        expect(self.page.locator('.o30-signup')).to_be_hidden()
        self.assertIn('$15.99', self.page.inner_text('[data-pro-opt]'))
        self.page.fill('#emailauth-email', 'buyer@example.test')
        with self.page.expect_request(HOST + '/api/auth/email'):
            self.page.click('.emailauth__start button')
        self.assertEqual(self.orders, ['pro'])


    def test_signup_refresh_and_login(self):
        self.page.goto(HOST + '/signup?plan=starter')
        self.page.locator('label').filter(has_text='Lifetime').first.click()
        self.page.reload()
        expect(self.page.locator('input[value=lifetime]')).to_be_checked(timeout=1000)
        self.page.click('.auth__foot a')
        self.page.wait_for_url(HOST + '/login?plan=lifetime')
        expect(self.page.locator('.oauth a[href*=google]')).to_have_attribute('href', '/api/auth/google?plan=lifetime')


if __name__ == '__main__':
    unittest.main()
