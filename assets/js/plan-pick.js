(function () {
  'use strict';

  var form = document.getElementById('plan-pick');
  var cta = document.getElementById('plan-cta');
  if (!form || !cta) return;

  var LABELS = {
    starter: 'Start 3-day free trial',
    pro: 'Get Pro, $15.99/mo',
    lifetime: 'Get Lifetime, $152 once'
  };

  var monthlyTerms = form.querySelector('[data-plan-terms]');
  var proTerms = form.querySelector('[data-pro-terms]');

  function setPlan(plan) {
    if (!LABELS[plan]) return;
    cta.setAttribute('href', '/signup?plan=' + plan);
    cta.textContent = LABELS[plan];
    if (window.tuLocalPrice) window.tuLocalPrice();
    // Pro is billed at checkout: show its own terms line instead of Monthly's.
    if (monthlyTerms && proTerms) {
      monthlyTerms.hidden = plan !== 'starter';
      proTerms.hidden = plan !== 'pro';
    }
  }

  function currentPlan() {
    var checked = form.querySelector('input[name="plan"]:checked');
    return checked ? checked.value : 'starter';
  }

  form.addEventListener('change', function (event) {
    if (event.target && event.target.name === 'plan') {
      setPlan(event.target.value);
    }
  });

  // Read ?plan= from the URL on load.
  var params = new URLSearchParams(window.location.search);
  var fromQuery = params.get('plan');
  if (fromQuery && LABELS[fromQuery]) {
    var radio = form.querySelector('input[name="plan"][value="' + fromQuery + '"]');
    if (radio) {
      radio.checked = true;
      setPlan(fromQuery);
    }
  }

  // Read #plan hashes on load (e.g. /pricing#plan=lifetime).
  var hash = window.location.hash;
  if (hash && hash.indexOf('plan=') !== -1) {
    var hashPlan = hash.split('plan=')[1].split('&')[0];
    if (LABELS[hashPlan]) {
      var hashRadio = form.querySelector('input[name="plan"][value="' + hashPlan + '"]');
      if (hashRadio) {
        hashRadio.checked = true;
        setPlan(hashPlan);
      }
    }
  }

  // Ensure the CTA href always contains plan= even if nothing else ran.
  if (cta.getAttribute('href').indexOf('plan=') === -1) {
    setPlan(currentPlan());
  }
})();
