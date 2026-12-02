"""Check the built marketing pages. Run after `python src/build.py`."""
import json
from html import unescape
from pathlib import Path
import re
import unittest

SITE = Path(__file__).resolve().parents[1]
FREE = "/signup?plan=free"
STARTER = "/signup?plan=starter"
PRO = "/signup?plan=pro"
LIFETIME = "/signup?plan=lifetime"
PLANS = ("Monthly", "Lifetime", "Free")
PAID_PRICES = {"Monthly": "7.99", "Lifetime": "152"}


def page(name):
    return (SITE / (name + ".html")).read_text(encoding="utf-8")


def text(markup):
    return " ".join(unescape(re.sub(r"<[^>]+>", "", markup)).split())


def actions(markup, group):
    block = markup.split(f'<div class="{group}">', 1)[1].split("</div>", 1)[0]
    return [(text(body), href) for href, body in re.findall(r'<a\b[^>]*href="([^"]+)"[^>]*>(.*?)</a>', block, re.S)]


class PlanPages(unittest.TestCase):
    def test_home_hero_has_paid_primary_and_free_secondary(self):
        home = page("index")
        expected = [
            ("Start 3-day free trial", STARTER),
            ("Try free, no card", FREE),
            ("See pricing", "#price-strip"),
        ]
        self.assertEqual(actions(home, "hero__actions"), expected)
        self.assertIn("3-day free trial, cancel before day 3 and pay nothing. Or 12 free calls, no card.", text(home))
        self.assertIn('id="price-strip"', home)
        self.assertIn("$7.99", home.split('id="price-strip"', 1)[1].split('id="pricing"', 1)[0])
        strip = home.split('id="price-strip"', 1)[1].split('id="pricing"', 1)[0]
        self.assertIn("$152", strip)
        self.assertNotIn("$15.99", strip)
        self.assertEqual(strip.count('class="price-strip__plan"'), 2)

    def test_home_nav_has_paid_primary_and_sign_in(self):
        home = page("index")
        nav = actions(home, "nav__cta")
        self.assertIn(("Start free trial", STARTER), nav)
        self.assertIn(("Sign in", "/login"), nav)
        self.assertNotIn(("Try free, no card", FREE), nav)

    def test_home_closing_has_paid_primary_and_free_secondary(self):
        home = page("index")
        expected = [("Start 3-day free trial", STARTER), ("Try free, no card", FREE)]
        self.assertEqual(actions(home, "closing__actions"), expected)

    def test_home_price_block_has_paid_cta_and_lifetime_link(self):
        home = page("index")
        block = re.search(r'<section class="section--soft price-block" id="pricing">(.*?)</section>', home, re.S)
        if not block:
            self.fail("Missing home price block")
        body = block.group(1)
        self.assertIn('href="' + STARTER + '"', body)
        self.assertIn('href="' + FREE + '"', body)
        self.assertIn('href="' + LIFETIME + '"', body)
        self.assertIn('href="/pricing"', body)
        self.assertIn("$7.99", text(body))
        self.assertIn("was $9.99", text(body))
        self.assertIn("Lifetime: $152 once", text(body))
        self.assertIn("See all plans", text(body))

    def test_home_works_with_strip_names_only_known_clients(self):
        home = page("index")
        strip = re.search(r'<section class="works-with"[^>]*>(.*?)</section>', home, re.S)
        if not strip:
            self.fail("Missing works-with strip")
        names = re.findall(r'<li class="chip">(.*?)</li>', strip.group(1))
        self.assertEqual(names, ["Claude Code", "Cursor", "Claude Desktop", "VS Code", "Windsurf", "Zed"])

    def test_home_has_no_plan_grid(self):
        home = page("index")
        self.assertNotIn('<article class="plan', home)

    def test_pricing_radios_order_and_default(self):
        radios = re.findall(r'<input type="radio" name="plan" value="([a-z]+)"([^>]*)>', page("pricing"))
        self.assertEqual([plan for plan, _ in radios], ["starter", "lifetime"])
        self.assertEqual([plan for plan, attrs in radios if "checked" in attrs.split()], ["starter"])

    def test_pricing_cta_defaults_to_starter_and_contains_plan(self):
        pricing = page("pricing")
        cta = re.search(r'<a\b[^>]*id="plan-cta"[^>]*href="([^"]+)"[^>]*>(.*?)</a>', pricing, re.S)
        if not cta:
            self.fail("Missing #plan-cta")
        self.assertEqual(cta.group(1), STARTER)
        self.assertIn("plan=", cta.group(1))
        self.assertEqual(text(cta.group(2)), "Start 3-day free trial")

    def test_pricing_discloses_monthly_trial_terms_next_to_cta(self):
        pricing = page("pricing")
        description = re.search(r'<input\b[^>]+value="starter"[^>]+aria-describedby="([^"]+)"', pricing)
        if not description:
            self.fail("Monthly should reference its trial terms")
        note = re.search(
            r'<a\b[^>]+id="plan-cta"[^>]*>[^<]*</a>\s*<p\b[^>]+id="'
            + re.escape(description[1]) + r'"[^>]*>(.*?)</p>', pricing, re.S)
        if not note:
            self.fail("The terms should sit directly below the main button")
        self.assertEqual(text(note[1]), "Card required. $7.99/month after 3 days unless you cancel.")
        free = pricing.index('href="' + FREE + '"', note.end())
        self.assertIn("12 tool calls, no card", pricing[free:free + 120])

    def test_pricing_has_no_most_popular_and_no_plan_grid(self):
        pricing = page("pricing")
        self.assertNotIn("Most popular", pricing)
        self.assertNotIn('<article class="plan', pricing)

    def test_pricing_has_noscript_fallback(self):
        pricing = page("pricing")
        noscript = re.search(r'<noscript>(.*?)</noscript>', pricing, re.S)
        if not noscript:
            self.fail("Missing noscript fallback")
        body = noscript.group(1)
        self.assertIn('href="' + STARTER + '"', body)
        self.assertNotIn('plan=pro', body)
        self.assertIn('href="' + LIFETIME + '"', body)

    def test_pricing_has_no_countdown_or_urgency_banner(self):
        pricing = page("pricing")
        for bad in ("ends tonight", "countdown", "GONE IN", "ends in"):
            self.assertNotIn(bad.lower(), pricing.lower())

    def test_pricing_comparison_has_a_free_column_and_one_support_row(self):
        pricing = page("pricing")
        table = re.search(r'<table\b[^>]*>(.*?)</table>', pricing, re.S)
        if not table:
            self.fail("Missing comparison table")
        rows = [[text(cell) for cell in re.findall(r'<t[hd]\b[^>]*>(.*?)</t[hd]>', row, re.S)]
                for row in re.findall(r'<tr>(.*?)</tr>', table[1], re.S)]
        self.assertEqual(rows[0], ["Feature", "Free", "Monthly", "Lifetime"])
        self.assertTrue(all(len(row) == len(rows[0]) for row in rows))
        self.assertEqual(sum(row[0] == "Support" for row in rows), 1)
        self.assertEqual(next(row[1] for row in rows if row[0] == "Tool calls"), "12 in total")
        self.assertEqual(next(row[1] for row in rows if row[0] == "Billing"), "None")

    def test_signup_uses_focused_nav(self):
        signup = page("signup")
        # After build the partial is expanded; check the focused nav marker.
        self.assertIn('aria-label="Focused"', signup)
        self.assertNotIn('id="site-nav"', signup)

    def test_login_uses_focused_nav(self):
        login = page("login")
        self.assertIn('aria-label="Focused"', login)
        self.assertNotIn('id="site-nav"', login)

    def test_login_presents_sign_in_before_promotional_copy(self):
        login = page("login")
        form = login.index('class="split__main"')
        promo = login.index('class="split__aside"')
        self.assertLess(form, promo)
        self.assertIn("<h1>Sign in</h1>", login[form:promo])

    def test_signup_radios_order_and_default(self):
        radios = re.findall(r'<input type="radio" name="plan" value="([a-z]+)"([^>]*)>', page("signup"))
        self.assertEqual([plan for plan, _ in radios], ["starter", "lifetime", "free"])
        self.assertEqual([plan for plan, attrs in radios if "checked" in attrs.split()], ["starter"])

    def test_signup_oauth_hrefs_carry_plan(self):
        signup = page("signup")
        self.assertIn('href="/api/auth/google?plan=starter"', signup)
        self.assertIn('href="/api/auth/github?plan=starter"', signup)

    def test_signup_privacy_copy_matches_the_scope_of_the_policy(self):
        notice = re.search(r'<p class="auth__small">(.*?)</p>', page("signup"), re.S)
        if not notice:
            self.fail("Missing signup privacy notice")
        self.assertNotIn("and nothing else", text(notice[1]))
        self.assertIn("We use your email address to sign you in.", text(notice[1]))
        self.assertIn('<a href="/privacy">Privacy Policy</a>', notice[1])

    def test_signup_email_stays_hidden_and_there_is_no_apple(self):
        signup = page("signup")
        self.assertNotIn("Continue with Apple", signup)
        self.assertIn('class="emailauth" hidden', signup)
        self.assertIn('type="email"', signup)
        self.assertIn("data-email-on hidden", signup)

    def test_placeholder_key_is_angle_bracketed(self):
        for name in ("index", "docs"):
            with self.subTest(page=name):
                html = unescape(page(name))
                self.assertNotIn("Bearer your-key", html)
                self.assertNotIn("Bearer YOUR_KEY", html)
                self.assertIn("Bearer <YOUR_KEY>", html)

    def test_placeholder_sentence_present(self):
        for name in ("index", "docs"):
            with self.subTest(page=name):
                html = unescape(page(name))
                self.assertIn("Replace <YOUR_KEY> with the key from your account page. The server rejects the literal text.", html)

    def test_no_permanent_access_wording(self):
        for name in ("index", "pricing", "signup", "docs", "examples"):
            with self.subTest(page=name):
                self.assertNotIn("permanent access", page(name).lower())
                self.assertNotIn("no expiry", page(name).lower())

    def test_lifetime_wording_is_honest(self):
        for name in ("index", "pricing"):
            with self.subTest(page=name):
                self.assertIn("One payment. Access for as long as ThinkUI runs; no renewal.", page(name))

    def test_docs_accuracy_sentence(self):
        docs = page("docs")
        self.assertNotIn("Unknown queries come back empty rather than approximate.", docs)
        self.assertIn("find_ui_elements returns nothing when nothing matches. find_ui_references returns its nearest match and says why it matched, so check the reasoning before you use it.", docs)

    def test_docs_footer_get_started_goes_to_starter(self):
        docs = page("docs")
        self.assertIn('href="' + STARTER + '"', docs)

    def test_docs_and_examples_have_quiet_commercial_line(self):
        for name in ("docs", "examples"):
            with self.subTest(page=name):
                html = page(name)
                self.assertIn('href="' + STARTER + '"', html)
                self.assertIn('href="' + FREE + '"', html)

    def test_free_offer_matches_the_paid_offers_and_has_canonical_url(self):
        for name in ("index", "pricing"):
            with self.subTest(page=name):
                actual = {}
                for block in re.findall(r'<script type="application/ld\+json">(.*?)</script>', page(name), re.S):
                    data = json.loads(block)
                    for entry in data.get("@graph", [data]):
                        for offer in entry.get("offers", []):
                            actual[offer["name"]] = (offer["price"], offer.get("url", ""))
                self.assertEqual({plan: value[0] for plan, value in actual.items()}, {"Free": "0", **PAID_PRICES})
                self.assertTrue(actual["Free"][1].endswith(FREE))

class ProRetired(unittest.TestCase):
    """GB-36: Pro is no longer sold and Starter is shown as Monthly. Internal ids stay."""
    PAGES = ("index", "pricing", "signup", "docs", "examples", "terms", "privacy", "skills",
             "x", "404", "login", "cursor-ui-design", "claude-code-ui-design",
             "figma-mcp-alternative", "mcp-server-for-ui-design")

    def test_no_pro_plan_or_starter_label_visible_anywhere(self):
        for name in self.PAGES:
            with self.subTest(page=name):
                markup = page(name)
                self.assertNotIn("plan=pro", markup)
                self.assertNotIn("15.99", markup)
                self.assertNotIn("19.99", markup)
                visible = text(re.sub(r"<script.*?</script>", "", markup, flags=re.S))
                self.assertNotRegex(visible, r"\bPro\b")
                self.assertNotRegex(visible, r"\bStarter\b")

    def test_llms_txt_lists_monthly_and_lifetime_only(self):
        llms = (SITE / "llms.txt").read_text(encoding="utf-8")
        self.assertIn("| Monthly |", llms)
        self.assertIn("| Lifetime |", llms)
        self.assertNotRegex(llms, r"\bPro\b")
        self.assertNotRegex(llms, r"\bStarter\b")

    def test_pricing_shows_two_paid_options(self):
        pricing = page("pricing")
        self.assertEqual(len(re.findall(r'class="planpick__opt"', pricing)), 2)


class XLanding(unittest.TestCase):
    def test_x_is_noindex_with_one_free_cta_and_slider(self):
        markup = page("x")
        self.assertIn("noindex", markup)
        self.assertIn("/signup?plan=free", markup)
        self.assertIn("Try free, no card", markup)
        self.assertIn("data-ba", markup)
        self.assertIn("dashboard-after-1600.webp", markup)
        # the page body (main) must not start a paid trial
        main = markup.split("<main", 1)[1].split("</main>", 1)[0]
        self.assertNotIn("plan=starter", main)
        self.assertNotIn("Start 3-day free trial", main)
        self.assertIn("vibecoded", main)


if __name__ == "__main__":
    unittest.main()
