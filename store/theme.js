/* Northwind Supply — theme behaviour. No dependencies.
   Cart uses Shopify's /cart/add.js and /cart/change.js JSON endpoints, so it
   works on any store without an app. */

(function () {
  "use strict";

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- mobile nav ---------- */
  function initNav() {
    var toggle = $("[data-menu-toggle]");
    var nav = $(".mobile-nav");
    if (!toggle || !nav) return;
    toggle.addEventListener("click", function () {
      var open = nav.getAttribute("data-open") === "true";
      nav.setAttribute("data-open", String(!open));
      toggle.setAttribute("aria-expanded", String(!open));
    });
  }

  /* ---------- drawer + scrim ---------- */
  function openDrawer(open) {
    var drawer = $("[data-cart-drawer]");
    var scrim = $("[data-scrim]");
    if (drawer) drawer.setAttribute("data-open", String(open));
    if (scrim) scrim.setAttribute("data-open", String(open));
    if (open) {
      var close = $("[data-drawer-close]");
      if (close) close.focus();
    }
  }

  function money(cents, format) {
    var value = (cents || 0) / 100;
    if (format === "money_with_currency") return "$" + value.toFixed(2) + " USD";
    return "$" + value.toFixed(2);
  }

  /* ---------- cart rendering ---------- */
  function renderCart(cart) {
    var body = $("[data-cart-body]");
    var foot = $("[data-cart-foot]");
    var count = $("[data-cart-count]");
    if (count) count.textContent = String(cart.item_count || 0);
    if (!body) return;
    if (!cart.items || !cart.items.length) {
      body.innerHTML = '<p class="notice">Your cart is empty.</p>';
      if (foot) foot.innerHTML = "";
      return;
    }
    var rows = cart.items.map(function (item) {
      return (
        '<div class="drawer__line" style="display:flex;gap:12px;padding:12px 0;border-bottom:1px solid var(--line)">' +
          '<img src="' + item.image + '" alt="" width="56" height="56" style="border-radius:8px;object-fit:cover">' +
          "<div style=\"flex:1\">" +
            '<div style="font-weight:600;font-size:14px">' + item.product_title + "</div>" +
            '<div style="color:var(--ink-soft);font-size:13px">' + (item.variant_title || "") + " × " + item.quantity + "</div>" +
          "</div>" +
          '<div class="price" style="font-size:14px">' + money(item.final_line_price) + "</div>" +
        "</div>"
      );
    }).join("");
    body.innerHTML = rows;
    if (foot) {
      foot.innerHTML =
        '<div style="display:flex;justify-content:space-between;margin-bottom:10px"><span>Subtotal</span><strong>' +
        money(cart.total_price) + "</strong></div>" +
        '<a class="btn btn--block" href="/cart">Checkout</a>';
    }
  }

  function fetchCart() {
    return fetch("/cart.js", { headers: { Accept: "application/json" } })
      .then(function (r) { return r.json(); })
      .then(renderCart)
      .catch(function () { /* store not connected: demo mode */ });
  }

  /* ---------- add to cart ---------- */
  function initProductForm() {
    var form = $("[data-product-form]");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var id = form.querySelector("[name=id]");
      var qty = form.querySelector("[name=quantity]");
      var payload = { items: [{ id: id ? id.value : null, quantity: qty ? parseInt(qty.value, 10) : 1 }] };
      fetch("/cart/add.js", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload)
      })
        .then(fetchCart)
        .then(function () { openDrawer(true); })
        .catch(function () {
          var btn = form.querySelector("[type=submit]");
          if (btn) { btn.textContent = "Connect this theme to a store first"; }
        });
    });
  }

  /* ---------- quantity stepper ---------- */
  function initQty() {
    $$("[data-qty]").forEach(function (box) {
      var input = box.querySelector("input");
      box.addEventListener("click", function (e) {
        var btn = e.target.closest("button");
        if (!btn || !input) return;
        var step = btn.getAttribute("data-step") === "-1" ? -1 : 1;
        var next = Math.max(1, (parseInt(input.value, 10) || 1) + step);
        input.value = String(next);
      });
    });
  }

  /* ---------- variant select ---------- */
  function initVariants() {
    var select = $("[data-variant-select]");
    if (!select) return;
    select.addEventListener("change", function () {
      var opt = select.options[select.selectedIndex];
      var priceEl = $("[data-price]");
      var idInput = $("[name=id]");
      if (idInput) idInput.value = opt.value;
      if (priceEl && opt.dataset.price) priceEl.textContent = "$" + (parseInt(opt.dataset.price, 10) / 100).toFixed(2);
      var url = new URL(window.location.href);
      url.searchParams.set("variant", opt.value);
      window.history.replaceState({}, "", url.toString());
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initNav();
    initQty();
    initVariants();
    initProductForm();
    $$("[data-cart-open]").forEach(function (b) { b.addEventListener("click", function () { fetchCart(); openDrawer(true); }); });
    $$("[data-drawer-close], [data-scrim]").forEach(function (b) { b.addEventListener("click", function () { openDrawer(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") openDrawer(false); });
  });
})();