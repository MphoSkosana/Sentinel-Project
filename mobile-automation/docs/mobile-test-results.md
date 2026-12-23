# WS4 results and candidate defects

**Build:** My Demo App RN v1.3.0 · **Device:** Android 12 emulator, Pixel 3a profile · **CI run #4**, 22 Dec 2026
**Result: 20 tests, 17 passed, 3 failed.** The same 3 tests failed for the same reasons in runs #3, #4 and #5. All 3
failures are **candidate product defects**, not test problems. The tester must reproduce each one by hand before
logging it.

| ID | Result | | ID | Result |
|---|---|---|---|---|
| MOB-01 | ✅ | | MOB-11 | ✅ |
| MOB-02 | ✅ | | MOB-12 | ✅ |
| MOB-03 | ✅ | | MOB-13 | ❌ crash (D-M1) |
| MOB-04 | ✅ | | MOB-14 | ✅ |
| MOB-05 | ✅ | | MOB-15 | ✅ |
| MOB-06 | ✅ | | MOB-16 | ✅ |
| MOB-07 | ✅ | | MOB-17 | ✅ |
| MOB-08 | ❌ (D-M3) | | MOB-18 | ✅ |
| MOB-09 | ✅ | | MOB-19 | ✅ |
| MOB-10 | ✅ | | MOB-20 | ❌ crash (D-M2) |

---

### D-M1: App crashes when the cart is opened after adding the same product a second time
- **Test:** MOB-13 · **Risk:** MR-04 · **Area:** Basket
- **Steps:**
  1. Open *Sauce Labs Bolt T-Shirt*.
  2. Tap **+** once, so the quantity shows 2.
  3. Tap **Add To Cart**. The badge shows 2.
  4. Tap **Add To Cart** again. The badge shows 4.
  5. Tap the cart icon.
- **Expected:** the cart shows 1 row, "4 items", total $63.96.
- **Actual:** the app closes to the Android home screen.
- **Evidence:** CI crash log:
  `FATAL EXCEPTION: mqt_native_modules … JavascriptException: Error: Text strings must be rendered within a <Text> component … in CheckoutFooter … in CartPage`.
  Screenshot, page source and crash log are in the `mobile-results-*` artifact.
- **Severity: Critical.** The app crashes, the customer's cart is unusable and they cannot check out.
- **Priority: High.** Adding more of an item you already have is a normal shopping action.

### D-M2: Opening a cart link that names an unknown product crashes the app
- **Test:** MOB-20 · **Risk:** MR-08 · **Area:** Basket / deep links
- **Steps:** with the app installed, open the link `mydemoapprn://cart/id=999&amount=1`, for example:
  `adb shell am force-stop com.saucelabs.mydemoapp.rn` then
  `adb shell "am start -W -a android.intent.action.VIEW -d 'mydemoapprn://cart/id=999&amount=1' com.saucelabs.mydemoapp.rn"`
  (the inner single quotes matter: without them the phone's shell treats `&` as "run in background" and
  drops `&amount=1`).
- **Expected:** the cart opens (empty, or with a "product not available" message) and the app keeps running.
  This is how the product-details link already behaves (MOB-19 passes).
- **Actual:** the app crashes to the home screen.
- **Evidence:** CI crash log:
  `JavascriptException: TypeError: Cannot read property 'defaultColor' of undefined … in CartPage`.
- **Severity: High.** The app crashes.
- **Priority: Medium.** It needs an outdated or edited link, but anyone who can send a link can trigger it, for
  example an old marketing SMS after a product is removed.

### D-M3: Login fails when the username has a trailing space (keyboard autocomplete)
- **Test:** MOB-08 · **Risk:** MR-03 · **Area:** Login (deep-dive area A)
- **Steps:**
  1. Menu > **Log In**.
  2. Username `bob@example.com ` (with a space at the end, which Android keyboards add after an e-mail
     suggestion), password `10203040`.
  3. Tap **Login**.
- **Expected:** the space is trimmed and the user is logged in, as on most login forms.
- **Actual:** "Provided credentials do not match any user in this service." The page dump shows the field
  holding `bob@example.com ` with the space.
- **Severity: Medium.** A valid customer is blocked and the message wrongly suggests their details are wrong.
  The workaround is to delete the space, but customers can't see it.
- **Priority: Medium.** It is common on mobile and in the deep-dive area, but has a workaround.

> After logging, add the Jira key to each failing test's title (for example `[URG-123]`). The job stays red until
> the defects are fixed, which is intended.

## AI use
Drafted with an AI assistant from CI logs. The defects are candidates until the tester reproduces them by hand.
