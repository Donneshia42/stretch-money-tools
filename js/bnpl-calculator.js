(function () {
  "use strict";

  var STORAGE_KEY = "smt-bnpl-plans-v1";
  var FREQ = {
    weekly: { label: "Weekly", days: 7, perYear: 52 },
    biweekly: { label: "Every 2 weeks", days: 14, perYear: 26 },
    monthly: { label: "Monthly", days: 30.4375, perYear: 12 },
  };

  function uid() {
    return "p" + Math.random().toString(36).slice(2, 9);
  }

  function startOfDay(d) {
    var x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    return x;
  }

  function parseDate(value) {
    if (!value) return null;
    var parts = String(value).split("-");
    if (parts.length !== 3) return null;
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return isNaN(d.getTime()) ? null : startOfDay(d);
  }

  function addDays(d, n) {
    var x = new Date(d.getTime());
    x.setDate(x.getDate() + n);
    return startOfDay(x);
  }

  function nextDate(current, freq) {
    if (freq === "monthly") {
      var x = new Date(current.getFullYear(), current.getMonth() + 1, current.getDate());
      // Handle month overflow (e.g. Jan 31 -> Feb 28)
      if (x.getDate() !== current.getDate()) {
        x = new Date(current.getFullYear(), current.getMonth() + 2, 0);
      }
      return startOfDay(x);
    }
    return addDays(current, FREQ[freq] ? FREQ[freq].days : 14);
  }

  function fmtDate(d) {
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  function loadPlans() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return [];
    }
  }

  function savePlans(plans) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
    } catch (e) { /* ignore quota / private mode */ }
  }

  function remainingPayments(plan) {
    if (!plan.installment || plan.installment <= 0) return 0;
    return Math.ceil((plan.remaining - 0.0001) / plan.installment);
  }

  function dueInWindow(plans, days) {
    var today = startOfDay(new Date());
    var end = addDays(today, days);
    var total = 0;
    plans.forEach(function (plan) {
      var due = parseDate(plan.nextDue);
      if (!due) return;
      var remaining = plan.remaining;
      var guard = 0;
      // The entered date is the next unpaid installment. If it is already
      // past, count that one payment as due now, then resume the schedule
      // on or after today — do not invent a chain of missed drafts.
      if (due < today && remaining > 0.004) {
        var overduePay = Math.min(plan.installment, remaining);
        total += overduePay;
        remaining -= overduePay;
        due = nextDate(due, plan.frequency);
        while (due < today && guard < 40) {
          due = nextDate(due, plan.frequency);
          guard += 1;
        }
      }
      guard = 0;
      while (remaining > 0.004 && guard < 80) {
        if (due > end) break;
        var payment = Math.min(plan.installment, remaining);
        total += payment;
        remaining -= payment;
        due = nextDate(due, plan.frequency);
        guard += 1;
      }
    });
    return total;
  }

  function biweeklyEquivalent(plans) {
    return plans.reduce(function (sum, plan) {
      var freq = FREQ[plan.frequency] || FREQ.biweekly;
      return sum + plan.installment * (freq.perYear / 26);
    }, 0);
  }

  function estimatedPayoffDate(plan, extraPerPeriod) {
    extraPerPeriod = extraPerPeriod || 0;
    var remaining = plan.remaining;
    var payment = plan.installment + extraPerPeriod;
    if (payment <= 0) return null;
    var due = parseDate(plan.nextDue) || startOfDay(new Date());
    var today = startOfDay(new Date());
    if (due < today) due = today;
    var guard = 0;
    while (remaining > 0.004 && guard < 400) {
      remaining -= Math.min(payment, remaining);
      if (remaining <= 0.004) return due;
      due = nextDate(due, plan.frequency);
      guard += 1;
    }
    return due;
  }

  function snowball(plans, extraBiweekly) {
    extraBiweekly = extraBiweekly || 0;
    var sorted = plans.slice().sort(function (a, b) {
      if (a.remaining !== b.remaining) return a.remaining - b.remaining;
      return a.installment - b.installment;
    });
    // Convert a biweekly extra into an approximate per-period extra for the
    // current target plan, based on that plan's frequency.
    return sorted.map(function (plan, index) {
      var extra = 0;
      if (index === 0 && extraBiweekly > 0) {
        var freq = FREQ[plan.frequency] || FREQ.biweekly;
        extra = extraBiweekly * (26 / freq.perYear);
      }
      return {
        plan: plan,
        paymentsLeft: remainingPayments(plan),
        payoff: estimatedPayoffDate(plan, extra),
        extra: extra,
      };
    });
  }

  function hasOverdue(plan) {
    var due = parseDate(plan.nextDue);
    if (!due) return false;
    return due < startOfDay(new Date());
  }

  var SAMPLE = [
    { id: uid(), store: "Target (clothes)", provider: "Klarna", remaining: 84, installment: 21, frequency: "biweekly", nextDue: null },
    { id: uid(), store: "Walmart (household)", provider: "Afterpay", remaining: 60, installment: 30, frequency: "biweekly", nextDue: null },
    { id: uid(), store: "Laptop stand", provider: "Affirm", remaining: 180, installment: 45, frequency: "monthly", nextDue: null },
  ];

  function withSampleDates(list) {
    var today = startOfDay(new Date());
    return list.map(function (p, i) {
      var copy = Object.assign({}, p, { id: uid() });
      copy.nextDue = iso(addDays(today, 3 + i * 5));
      return copy;
    });
  }

  function iso(d) {
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  }

  function init(root) {
    if (!root) return;
    var money = window.SMT ? window.SMT.money : function (n) { return "$" + n.toFixed(2); };
    var parseMoney = window.SMT ? window.SMT.parseMoney : parseFloat;

    var plans = loadPlans();
    var editingId = null;

    var form = root.querySelector("[data-bnpl-form]");
    var listEl = root.querySelector("[data-bnpl-list]");
    var resultsEl = root.querySelector("[data-bnpl-results]");
    var extraInput = root.querySelector("[data-bnpl-extra]");

    function readForm() {
      var fd = new FormData(form);
      return {
        id: editingId || uid(),
        store: String(fd.get("store") || "").trim(),
        provider: String(fd.get("provider") || "Other").trim(),
        remaining: Math.max(0, parseMoney(fd.get("remaining"))),
        installment: Math.max(0, parseMoney(fd.get("installment"))),
        frequency: String(fd.get("frequency") || "biweekly"),
        nextDue: String(fd.get("nextDue") || ""),
      };
    }

    function resetForm() {
      editingId = null;
      form.reset();
      form.querySelector("[data-bnpl-submit]").textContent = "Add plan";
      form.querySelector("[data-bnpl-cancel]").hidden = true;
    }

    function fillForm(plan) {
      editingId = plan.id;
      form.store.value = plan.store;
      form.provider.value = plan.provider;
      form.remaining.value = plan.remaining;
      form.installment.value = plan.installment;
      form.frequency.value = plan.frequency;
      form.nextDue.value = plan.nextDue || "";
      form.querySelector("[data-bnpl-submit]").textContent = "Save changes";
      form.querySelector("[data-bnpl-cancel]").hidden = false;
      form.store.focus();
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var plan = readForm();
      if (!plan.store) {
        form.store.reportValidity ? form.store.reportValidity() : alert("Add a store or description.");
        return;
      }
      if (plan.remaining <= 0 || plan.installment <= 0) {
        alert("Enter a remaining balance and an installment amount greater than zero.");
        return;
      }
      if (plan.installment > plan.remaining) plan.installment = plan.remaining;
      var idx = plans.findIndex(function (p) { return p.id === plan.id; });
      if (idx >= 0) plans[idx] = plan;
      else plans.push(plan);
      savePlans(plans);
      resetForm();
      render();
    });

    form.querySelector("[data-bnpl-cancel]").addEventListener("click", function () {
      resetForm();
    });

    root.querySelector("[data-bnpl-sample]").addEventListener("click", function () {
      if (plans.length && !confirm("Replace your current list with a short sample household?")) return;
      plans = withSampleDates(SAMPLE);
      savePlans(plans);
      render();
    });

    root.querySelector("[data-bnpl-clear]").addEventListener("click", function () {
      if (!plans.length) return;
      if (!confirm("Clear all BNPL plans from this browser?")) return;
      plans = [];
      savePlans(plans);
      resetForm();
      render();
    });

    if (extraInput) {
      extraInput.addEventListener("input", render);
    }

    function renderList() {
      if (!plans.length) {
        listEl.innerHTML = '<div class="empty-state">No plans yet. Add each Klarna, Afterpay, Affirm, or PayPal Pay-in-4 plan you still owe, or load a sample to see how the math works.</div>';
        return;
      }
      listEl.innerHTML = plans.map(function (p) {
        var overdue = hasOverdue(p) ? '<span class="overdue-flag">Past due</span>' : "";
        var dueLabel = p.nextDue ? fmtDate(parseDate(p.nextDue)) : "No due date";
        var freq = (FREQ[p.frequency] || FREQ.biweekly).label;
        return (
          '<article class="plan-card" data-id="' + p.id + '">' +
            '<div class="plan-card-top">' +
              '<div class="plan-store">' + escapeHtml(p.store) + overdue + "</div>" +
              '<div class="plan-provider">' + escapeHtml(p.provider) + "</div>" +
            "</div>" +
            '<div class="plan-meta">' + money(p.remaining) + " left · " + money(p.installment) + " " + freq.toLowerCase() + " · next due " + dueLabel + "</div>" +
            '<div class="plan-actions">' +
              '<button type="button" data-edit>Edit</button>' +
              '<button type="button" data-delete>Remove</button>' +
            "</div>" +
          "</article>"
        );
      }).join("");

      listEl.querySelectorAll("[data-edit]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var id = btn.closest("[data-id]").getAttribute("data-id");
          var plan = plans.find(function (p) { return p.id === id; });
          if (plan) fillForm(plan);
        });
      });
      listEl.querySelectorAll("[data-delete]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var id = btn.closest("[data-id]").getAttribute("data-id");
          plans = plans.filter(function (p) { return p.id !== id; });
          savePlans(plans);
          if (editingId === id) resetForm();
          render();
        });
      });
    }

    function renderResults() {
      var total = plans.reduce(function (s, p) { return s + p.remaining; }, 0);
      var d14 = dueInWindow(plans, 14);
      var d30 = dueInWindow(plans, 30);
      var bi = biweeklyEquivalent(plans);
      var overdueCount = plans.filter(hasOverdue).length;
      var extra = extraInput ? parseMoney(extraInput.value) : 0;
      var order = snowball(plans, extra);

      var overdueNote = overdueCount
        ? '<p class="help" style="color:var(--terracotta)"><strong>' + overdueCount + " plan" + (overdueCount > 1 ? "s are" : " is") + " past due.</strong> Treat those as part of what is due now, and contact the provider if you need a new date.</p>"
        : "";

      var orderHtml;
      if (!plans.length) {
        orderHtml = '<div class="empty-state">Add a plan to see your snowball order.</div>';
      } else {
        orderHtml = '<ol class="order-list">' + order.map(function (item, i) {
          var p = item.plan;
          var date = item.payoff ? fmtDate(item.payoff) : "—";
          var extraNote = item.extra ? " including your extra toward this one" : " at the scheduled installment";
          return (
            '<li class="order-item">' +
              '<span class="order-num">' + (i + 1) + "</span>" +
              "<div><strong>" + escapeHtml(p.store) + "</strong><span>" + item.paymentsLeft + " payment" + (item.paymentsLeft === 1 ? "" : "s") + " left · payoff about " + date + extraNote + "</span></div>" +
              "<div>" + money(p.remaining) + "</div>" +
            "</li>"
          );
        }).join("") + "</ol>";
      }

      resultsEl.innerHTML =
        '<div class="stat-grid">' +
          stat("Total remaining", money(total), plans.length ? plans.length + " active plan" + (plans.length === 1 ? "" : "s") : "Add a plan to start", "") +
          stat("Due in the next 14 days", money(d14), "Actual payments that fall in the next two weeks", d14 > 0 && d14 >= bi ? "warn" : "") +
          stat("Due in the next 30 days", money(d30), "Includes every installment dated in the next month", "") +
          stat("Typical biweekly hit", money(bi), "Your installment load converted to a two-week rhythm", "") +
        "</div>" +
        overdueNote +
        "<h3>Snowball order — smallest balance first</h3>" +
        '<p class="help" style="margin-top:-0.4rem;margin-bottom:0.8rem">Most BNPL plans are 0% if you pay on time, so paying the smallest remaining balance first usually frees up a payment slot the fastest. Order does not change the total you owe — it changes how quickly individual plans disappear.</p>' +
        orderHtml;
    }

    function stat(label, value, hint, klass) {
      return (
        '<div class="stat"><span class="stat-label">' + label + '</span>' +
        '<span class="stat-value' + (klass ? " " + klass : "") + '">' + value + "</span>" +
        (hint ? '<span class="stat-hint">' + hint + "</span>" : "") +
        "</div>"
      );
    }

    function render() {
      renderList();
      renderResults();
    }

    render();
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  window.initBnplCalculator = init;

  function boot() {
    document.querySelectorAll("[data-bnpl-calculator]").forEach(init);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
