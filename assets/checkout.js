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

  window.RepeitCheckout = {
    canOpen: canOpen,
    open: open,
    onError: function (fn) { onError = fn; }
  };
})();
