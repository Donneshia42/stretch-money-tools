(function () {
  "use strict";

  var STORAGE_KEY = "smt-llc-inputs-v1";

  function services() {
    var cfg = window.SITE_CONFIG || {};
    return cfg.services || {};
  }

  function loadInputs() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveInputs(data) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) { /* ignore */ }
  }

  function year1Total(svc, stateFee, includeRa) {
    var total = (svc.packagePrice || 0) + stateFee;
    if (includeRa) total += (svc.raYear1 || 0);
    return total;
  }

  function year2Total(svc, annualState, includeRa) {
    var total = annualState || 0;
    if (includeRa) total += (svc.raRenewal || 0);
    return total;
  }

  function populateStates(select, preferred) {
    var data = window.LLC_FEES;
    if (!data || !data.states) return;
    select.innerHTML = "";
    var placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Choose a state";
    select.appendChild(placeholder);

    // Pin Arkansas at the top as a courtesy for this brand, then A–Z including DC.
    var states = data.states.slice().sort(function (a, b) {
      if (a.code === "AR") return -1;
      if (b.code === "AR") return 1;
      return a.name.localeCompare(b.name);
    });

    states.forEach(function (s) {
      var opt = document.createElement("option");
      opt.value = s.code;
      var pin = s.code === "AR" ? " — often searched here" : "";
      opt.textContent = s.name + " · " + s.feeLabel + pin;
      select.appendChild(opt);
    });

    if (preferred) select.value = preferred;
  }

  function renderComparisonCards(mount, state, monthly, includeRa) {
    if (!mount) return;
    var money = window.SMT.money;
    var stateFee = state ? state.onlineFee : 0;
    var svc = services();
    var diyYear1 = stateFee;
    var diyNote = state
      ? "You pay only the state fee if you file yourself and serve as your own registered agent (allowed in most states if you have a physical in-state street address). Your home address may appear on the public record."
      : "Pick a state in the calculator to see exact numbers.";

    var cards = [
      {
        id: "diy",
        klass: "diy",
        kicker: "Always an option",
        name: "Do it yourself with your state",
        price: state ? money(diyYear1) : "State fee only",
        priceSub: state ? "year one, if you are your own agent" : "+ your official filing fee",
        body: diyNote,
        bullets: [
          "File Articles / Certificate of Organization with your Secretary of State.",
          "Get an EIN free at IRS.gov — you do not need to pay a service for this.",
          "Cheapest path when you are comfortable with the paperwork.",
        ],
        href: state ? state.sosUrl : "#llc-calculator",
        cta: state ? "File with " + state.sosName : "Pick a state first",
        external: !!state,
        affiliate: null,
      },
      cardFromService(svc.northwest, "northwest", "Often the lower ongoing cost", state, stateFee, includeRa),
      cardFromService(svc.zenbusiness, "zenbusiness", "Lowest advertised formation fee", state, stateFee, includeRa),
      cardFromService(svc.legalzoom, "legalzoom", "Known brand, watch add-ons", state, stateFee, includeRa),
    ];

    mount.innerHTML = cards.map(function (c) {
      if (!c) return "";
      var rel = c.external ? ' target="_blank" rel="noopener noreferrer"' : "";
      var data = c.affiliate ? ' data-affiliate="' + c.affiliate + '"' : "";
      return (
        '<article class="compare-card' + (c.klass ? " " + c.klass : "") + '">' +
          '<div class="compare-kicker">' + escapeHtml(c.kicker) + "</div>" +
          "<h3>" + escapeHtml(c.name) + "</h3>" +
          '<div class="compare-price">' + c.price + (c.priceSub ? " <span>" + escapeHtml(c.priceSub) + "</span>" : "") + "</div>" +
          (c.footnote ? '<p class="price-footnote">' + escapeHtml(c.footnote) + "</p>" : "") +
          "<p>" + escapeHtml(c.body) + "</p>" +
          "<ul>" + c.bullets.map(function (b) { return "<li>" + escapeHtml(b) + "</li>"; }).join("") + "</ul>" +
          '<a class="btn ' + (c.klass === "diy" ? "btn-secondary" : "btn-primary") + ' btn-block" href="' + escapeHtml(c.href) + '"' + rel + data + ">" + escapeHtml(c.cta) + "</a>" +
        "</article>"
      );
    }).join("");

    if (window.SMT) window.SMT.wireLinks(mount);
  }

  function cardFromService(svc, key, kicker, state, stateFee, includeRa) {
    if (!svc) return null;
    var money = window.SMT.money;
    var y1 = state ? year1Total(svc, stateFee, includeRa) : null;
    var raBit = includeRa
      ? (svc.raYear1 === 0 ? "including first-year registered agent" : "including a typical first-year registered agent")
      : "plus registered agent if you add one";
    return {
      id: key,
      kicker: kicker,
      name: svc.name,
      price: y1 === null ? money(svc.packagePrice) : money(y1),
      priceSub: state ? "est. year one" : "package, plus state fees",
      footnote: state
        ? (svc.packageName + " at " + money(svc.packagePrice) + " + " + money(stateFee) + " state fee" + (includeRa ? " + agent " + (svc.raYear1 === 0 ? "included" : money(svc.raYear1)) : "") + ". Year 2+ agent: " + money(svc.raRenewal) + ".")
        : "Prices are plus your state's filing fee and were typical advertised rates in late 2026.",
      body: svc.notes,
      bullets: [
        "State filing fee is always extra — the service does not replace it.",
        svc.raYear1 === 0 ? "Registered agent is included for year one, then " + money(svc.raRenewal) + "/year." : "Registered agent is a separate add-on, typically " + money(svc.raRenewal) + "/year after any intro rate.",
        "Useful if you want a commercial agent, help with paperwork, or to keep your home address off the public record.",
      ],
      href: window.SMT ? window.SMT.resolveLink(key) : "#",
      cta: "See " + svc.name,
      external: true,
      affiliate: key,
    };
  }

  function init(root) {
    if (!root || !window.LLC_FEES) return;
    var money = window.SMT.money;
    var parseMoney = window.SMT.parseMoney;
    var saved = loadInputs();

    var stateSelect = root.querySelector("[data-llc-state]");
    var revenueInput = root.querySelector("[data-llc-revenue]");
    var saleInput = root.querySelector("[data-llc-sale]");
    var includeRa = root.querySelector("[data-llc-include-ra]");
    var results = root.querySelector("[data-llc-results]");
    var compareMount = document.querySelector("[data-compare-cards]");

    populateStates(stateSelect, saved.state || "AR");
    if (saved.revenue != null && revenueInput) revenueInput.value = saved.revenue;
    if (saved.sale != null && saleInput) saleInput.value = saved.sale;
    if (includeRa && saved.includeRa === false) includeRa.checked = false;

    function current() {
      return {
        state: stateSelect.value,
        revenue: parseMoney(revenueInput && revenueInput.value),
        sale: parseMoney(saleInput && saleInput.value),
        includeRa: includeRa ? includeRa.checked : true,
      };
    }

    function render() {
      var input = current();
      saveInputs(input);
      var state = window.LLC_FEES.byCode(input.state);
      var inc = input.includeRa;
      renderComparisonCards(compareMount, state, input.revenue, inc);

      if (!state) {
        results.innerHTML = '<div class="empty-state">Choose a state to see filing fees, first-year totals, and how many sales would cover the cost.</div>';
        return;
      }

      var fee = state.onlineFee;
      var svc = services();
      var rows = [
        { name: "DIY with " + state.name, y1: fee, y2: state.annualCost || 0, note: "Assumes you serve as your own registered agent." },
        svc.northwest && { name: svc.northwest.name, y1: year1Total(svc.northwest, fee, inc), y2: year2Total(svc.northwest, state.annualCost, inc), note: inc && svc.northwest.raYear1 === 0 ? "Agent included in year one." : "" },
        svc.zenbusiness && { name: svc.zenbusiness.name + " Starter", y1: year1Total(svc.zenbusiness, fee, inc), y2: year2Total(svc.zenbusiness, state.annualCost, inc), note: "" },
        svc.legalzoom && { name: svc.legalzoom.name + " Basic", y1: year1Total(svc.legalzoom, fee, inc), y2: year2Total(svc.legalzoom, state.annualCost, inc), note: "" },
      ].filter(Boolean);

      var cheapest = rows.reduce(function (a, b) { return a.y1 <= b.y1 ? a : b; });
      var months = input.revenue > 0 ? Math.ceil((cheapest.y1 / input.revenue) * 10) / 10 : null;
      var sales = input.sale > 0 ? Math.ceil(cheapest.y1 / input.sale) : null;

      var annualCallout = state.annualNote
        ? '<div class="callout"><strong>After year one.</strong> ' + escapeHtml(state.annualNote) + "</div>"
        : "";
      var extraNotes = state.notes
        ? '<p class="help">' + escapeHtml(state.notes) + "</p>"
        : "";

      var beHtml = "";
      if (input.revenue > 0 || input.sale > 0) {
        beHtml = '<div class="stat-grid">' +
          (input.revenue > 0
            ? stat("Months of revenue to cover the cheapest year-one path", months < 1 ? "Under 1 month" : months + (months === 1 ? " month" : " months"), money(input.revenue) + " typical monthly side-hustle revenue vs. " + money(cheapest.y1) + " (" + cheapest.name + ")", "ok")
            : "") +
          (input.sale > 0
            ? stat("Sales to cover the cheapest year-one path", String(sales) + (sales === 1 ? " sale" : " sales"), "At " + money(input.sale) + " per sale, before other expenses and taxes", "ok")
            : "") +
        "</div>";
        if (input.revenue > 0 && months <= 1) {
          beHtml += '<p class="help">At this revenue level, the state filing fee itself is a small, one-time speed bump. The number to watch is any annual franchise tax or report (and a registered agent, if you hire one).</p>';
        }
      } else {
        beHtml = '<p class="help">Enter monthly revenue or an average sale amount to see how quickly the cheapest path pays for itself.</p>';
      }

      var table = '<div class="table-wrap"><table class="plain"><thead><tr><th>Path</th><th>Est. year one</th><th>Typical year two (state + agent if included)</th></tr></thead><tbody>' +
        rows.map(function (r) {
          return "<tr><td><strong>" + escapeHtml(r.name) + "</strong>" + (r.note ? "<br><span class='fine'>" + escapeHtml(r.note) + "</span>" : "") + "</td><td>" + money(r.y1) + "</td><td>" + money(r.y2) + "</td></tr>";
        }).join("") +
        "</tbody></table></div>";

      results.innerHTML =
        '<div class="fee-box">' +
          "<h3>" + escapeHtml(state.name) + " LLC filing fee</h3>" +
          '<div class="stat-value">' + escapeHtml(state.feeLabel) + "</div>" +
          '<p class="help">This calculator uses <strong>' + money(fee) + "</strong> as the typical online formation total a filer actually pays the state" +
          (state.paperFee !== state.onlineFee ? " (paper is " + money(state.paperFee) + ")" : "") +
          '. <a class="sos-link" href="' + escapeHtml(state.sosUrl) + '" target="_blank" rel="noopener noreferrer">Confirm on the official ' + escapeHtml(state.sosName) + " site</a>.</p>" +
          extraNotes +
        "</div>" +
        annualCallout +
        beHtml +
        "<h3>Year-one and year-two snapshot</h3>" +
        table +
        '<p class="fine">' + escapeHtml(window.LLC_FEES.disclaimer) + " Service prices were typical advertised rates in late 2026 and exclude optional extras such as expedited filing, operating agreements, websites, or attorney plans. Fees last reviewed " + escapeHtml(window.LLC_FEES.lastReviewed) + ".</p>";
    }

    ["change", "input"].forEach(function (evt) {
      stateSelect.addEventListener(evt, render);
      if (revenueInput) revenueInput.addEventListener(evt, render);
      if (saleInput) saleInput.addEventListener(evt, render);
      if (includeRa) includeRa.addEventListener(evt, render);
    });

    render();
  }

  function stat(label, value, hint, klass) {
    return (
      '<div class="stat"><span class="stat-label">' + label + '</span>' +
      '<span class="stat-value' + (klass ? " " + klass : "") + '">' + value + "</span>" +
      (hint ? '<span class="stat-hint">' + hint + "</span>" : "") +
      "</div>"
    );
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  window.initLlcCalculator = init;
  window.renderLlcComparison = function (mount) {
    var saved = loadInputs();
    var state = window.LLC_FEES ? window.LLC_FEES.byCode(saved.state || "AR") : null;
    renderComparisonCards(mount, state, saved.revenue, saved.includeRa !== false);
  };

  function boot() {
    document.querySelectorAll("[data-llc-calculator]").forEach(init);
    var compare = document.querySelector("[data-compare-cards]");
    if (compare && !document.querySelector("[data-llc-calculator]")) {
      window.renderLlcComparison(compare);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
