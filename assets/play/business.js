// Business seat calculator (Home and Pricing). £79 per person a year; no VAT
// added (founder, 9 Dec 2026). The button opens an email to support with the
// number of seats: business seats are invoiced by us, not through Paddle.
(function () {
  var PRICE = 79, MIN = 1, MAX = 100;
  document.querySelectorAll('[data-biz-calc]').forEach(function (calc) {
    var input = calc.querySelector('.seats'), range = calc.querySelector('input[type=range]');
    var minus = calc.querySelector('.minus'), plus = calc.querySelector('.plus');
    var total = calc.querySelector('.total'), sum = calc.querySelector('.sum'), cta = calc.querySelector('.cta');
    var money = function (n) { return '£' + n.toLocaleString('en-GB', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); };
    var set = function (n) {
      n = Math.round(Number(n));
      if (!isFinite(n)) n = MIN;
      n = Math.max(MIN, Math.min(MAX, n));
      input.value = n; range.value = n;
      minus.disabled = n <= MIN; plus.disabled = n >= MAX;
      var year = n * PRICE;
      total.textContent = money(year) + ' a year';
      sum.textContent = n + (n === 1 ? ' person' : ' people') + ' × £' + PRICE + ' · about ' + money(Math.round(PRICE / 52 * 100) / 100) + ' per person a week';
      var seats = n + (n === 1 ? ' seat' : ' seats');
      cta.textContent = 'Email us for ' + seats;
      cta.href = 'mailto:support@repeit.com?subject=' + encodeURIComponent('Repeit Business: ' + seats);
    };
    minus.addEventListener('click', function () { set(+input.value - 1); });
    plus.addEventListener('click', function () { set(+input.value + 1); });
    range.addEventListener('input', function () { set(range.value); });
    input.addEventListener('change', function () { set(input.value); });
    set(input.value);
  });
})();
