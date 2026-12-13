// One Paddle checkout for every page (founder, 29 Nov 2026: a Buy button
// opens Paddle's checkout itself, not the pricing page). Load after
// assets/checkout-config.js and Paddle's paddle.js.
//
// Any element with data-checkout="yearly" or data-checkout="once" opens the
// matching checkout when it's clicked. If checkout can't open (not on sale
// yet, or Paddle's script didn't load), the click does what it would have
// done anyway: a link still goes to its href (the pricing page).
(function () {
  var cfg = window.REPEIT_CHECKOUT || {};
  var prices = { yearly: cfg.LICENCE_PRICE_ID, once: cfg.PAY_ONCE_PRICE_ID };
  var ready = false;
  var onError = function () {};

  if (cfg.PADDLE_CLIENT_TOKEN && cfg.LICENCE_PRICE_ID && window.Paddle) {
    if (cfg.PADDLE_ENV === 'sandbox') Paddle.Environment.set('sandbox');
    Paddle.Initialize({
      token: cfg.PADDLE_CLIENT_TOKEN,
      eventCallback: function (event) {
        // The key itself comes from the licence server's webhook, never from
        // this page. Here we only send the buyer somewhere that can show it.
        if (event.name === 'checkout.completed' && event.data && event.data.transaction_id) {
          if (window.repeitTrack) { var tot = event.data.totals || {}; window.repeitTrack('purchase', { transaction_id: event.data.transaction_id, currency: event.data.currency_code, value: tot.total }); }
          Paddle.Checkout.close();
          location.href = 'thanks.html?transaction_id=' + encodeURIComponent(event.data.transaction_id);
        }
        if (event.name === 'checkout.error') onError();
      }
    });
    ready = true;
  }

  var canOpen = function (plan) { return ready && !!prices[plan]; };
  var open = function (plan) {
    if (!canOpen(plan)) return false;
    Paddle.Checkout.open({ items: [{ priceId: prices[plan], quantity: 1 }], settings: { variant: 'one-page' } });
    return true;
  };

  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-checkout]');
    if (!el) return;
    if (open(el.getAttribute('data-checkout'))) e.preventDefault();
  });

  // Brief 62: an extra device for a key the person already has. The page
  // first asks the licence server what that key can take (the key goes in
  // the body, never the address), then opens Paddle with the key attached
  // as custom data, so the server adds the device to that key.
  var extraPrices = { yearly: cfg.EXTRA_DEVICE_YEARLY_PRICE_ID, pay_once: cfg.EXTRA_DEVICE_PAY_ONCE_PRICE_ID };
  var canAddDevices = function () { return ready && !!(extraPrices.yearly || extraPrices.pay_once); };
  var checkKey = function (key) {
    // text/plain keeps this a simple request: no preflight.
    return fetch(cfg.LICENCE_SERVER_URL + 'extra-device', {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({ key: key })
    }).then(function (r) {
      if (r.status === 404) return { error: 'unknown' };
      if (r.status === 403) return { error: 'revoked' };
      if (!r.ok) return { error: 'server' };
      return r.json();
    }, function () { return { error: 'server' }; });
  };
  // `qty`: how many devices to add (1 to 100, the prices' range).
  var openExtra = function (key, extra, qty) {
    if (!ready || !extraPrices[extra]) return false;
    qty = Math.max(1, Math.min(100, parseInt(qty, 10) || 1));
    Paddle.Checkout.open({
      items: [{ priceId: extraPrices[extra], quantity: qty }],
      customData: { licence_key: key },
      settings: { variant: 'one-page' }
    });
    return true;
  };

  window.RepeitCheckout = {
    canOpen: canOpen,
    open: open,
    canAddDevices: canAddDevices,
    checkKey: checkKey,
    openExtra: openExtra,
    onError: function (fn) { onError = fn; }
  };
})();
