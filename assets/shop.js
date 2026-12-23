(function () {
  "use strict";
  var SHOP = window.SHOP;
  var CART_KEY = "kenlisue-order", SENT_KEY = "kenlisue-sent";
  var FONTS = { Script: "Yellowtail", Serif: "Libre Caslon Text", Block: "Instrument Sans" };
  var uid = 0;

  /* ---------- helpers ---------- */
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "on") Object.keys(attrs.on).forEach(function (e) { el.addEventListener(e, attrs.on[e]); });
      else if (attrs[k] === true) el.setAttribute(k, "");
      else if (attrs[k] !== false && attrs[k] != null) el.setAttribute(k, attrs[k]);
    });
    [].concat(kids || []).forEach(function (c) { if (c != null) el.append(c); });
    return el;
  }
  function read(store, key, fallback) {
    try { return JSON.parse(store().getItem(key)) || fallback; } catch (e) { return fallback; }
  }
  function write(store, key, value) {
    try { store().setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
  }
  var local = function () { return window.localStorage; };
  var session = function () { return window.sessionStorage; };
  function money(n) { return "$" + n.toFixed(2); }
  function product(id) { return SHOP.products.find(function (p) { return p.id === id; }); }
  function hasPrice(p) { return typeof p.price === "number" && p.price > 0; }
  function priceText(p) { return hasPrice(p) ? money(p.price) : "Priced per order"; }

  /* ---------- order storage ---------- */
  var memoryCart = null;
  function getCart() {
    var saved = memoryCart || read(local, CART_KEY, []);
    return Array.isArray(saved) ? saved.filter(function (i) { return i && product(i.id); }) : [];
  }
  function setCart(items) {
    memoryCart = write(local, CART_KEY, items) ? null : items;
    showCount();
  }
  function showCount() {
    var n = getCart().reduce(function (s, i) { return s + i.qty; }, 0);
    document.querySelectorAll("[data-count]").forEach(function (el) { el.textContent = n ? " (" + n + ")" : ""; });
  }
  // null means at least one item still needs a price from the shop.
  function cartTotal(items) {
    var cents = 0;
    for (var i = 0; i < items.length; i++) {
      var p = product(items[i].id);
      if (!hasPrice(p)) return null;
      cents += Math.round(p.price * 100) * items[i].qty;
    }
    return cents / 100;
  }
  function venmoUser() { return String(SHOP.venmo || "").trim().replace(/^@/, ""); }
  function venmoLink(amount, note) {
    return "https://venmo.com/" + encodeURIComponent(venmoUser()) +
      "?txn=pay&amount=" + amount.toFixed(2) + "&note=" + encodeURIComponent(note);
  }

  /* ---------- live leather and wood previews ---------- */
  function plateSvg(o) {
    var id = "p" + (++uid), wood = o.material === "wood", W = 480, H = wood ? 220 : 270;
    var rx = wood ? 14 : { Rectangle: 14, Rounded: 58, Oval: H / 2 }[o.shape || "Rounded"];
    var base = wood ? "#e6c68f" : "#87481f", ink = wood ? "#5a2f14" : "#24100a";
    var grain = wood ? 'baseFrequency="0.006 0.16" numOctaves="4"' : 'baseFrequency="0.09 0.11" numOctaves="3"';
    var shade = wood ? "0 0 0 0 .42  0 0 0 0 .24  0 0 0 0 .08  .9 0 0 0 -.32" : "0 0 0 0 .12  0 0 0 0 .04  0 0 0 0 .01  1.5 0 0 0 -.55";
    var shape = function (inset, extra) {
      return '<rect x="' + (6 + inset) + '" y="' + (6 + inset) + '" width="' + (W - 12 - inset * 2) + '" height="' + (H - 12 - inset * 2) +
        '" rx="' + Math.max(4, rx - inset) + '" ' + extra + "/>";
    };
    return '<svg class="plate" viewBox="0 0 ' + W + " " + H + '" role="img" data-w="' + W + '" data-h="' + H + '">' +
      '<defs><filter id="' + id + 'g" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" ' + grain + ' seed="4"/>' +
      '<feColorMatrix values="' + shade + '"/><feComposite in2="SourceGraphic" operator="in"/></filter>' +
      '<radialGradient id="' + id + 'l" cx=".38" cy=".25" r=".9"><stop offset="0" stop-color="#fff" stop-opacity="' + (wood ? ".3" : ".22") + '"/>' +
      '<stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#1a0903" stop-opacity="' + (wood ? ".14" : ".4") + '"/></radialGradient></defs>' +
      shape(0, 'fill="' + base + '"') + shape(0, 'filter="url(#' + id + 'g)"') + shape(0, 'fill="url(#' + id + 'l)" stroke="#2b1408" stroke-width="' + (wood ? 5 : 3) + '"') +
      (wood ? "" : shape(17, 'fill="none" stroke="#f3dcb4" stroke-width="3.2" stroke-dasharray="11 6" stroke-linecap="round"')) +
      '<text x="' + W / 2 + '" y="' + H / 2 + '" text-anchor="middle" fill="' + ink + '" font-family="' + FONTS[o.font || "Serif"] + '" font-weight="' + (o.font === "Block" ? 700 : 400) + '"></text></svg>';
  }
  function fitText(svg, text) {
    var t = svg.querySelector("text"), W = +svg.dataset.w, H = +svg.dataset.h, size = 120;
    t.textContent = text;
    svg.setAttribute("aria-label", "Preview that reads " + text);
    t.setAttribute("font-size", size);
    var box = t.getBBox();
    if (!box.width) return;
    size = Math.min(size, size * (W * 0.74) / box.width, size * (H * 0.72) / box.height);
    t.setAttribute("font-size", size.toFixed(1));
    t.setAttribute("dy", (size * 0.33).toFixed(1));
  }
  function hatSvg() {
    return '<svg class="hat" viewBox="0 0 520 400" aria-hidden="true"><defs><pattern id="mesh" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#e9dcc8"/><rect width="4.5" height="4.5" x="2" y="2" rx="1.4" fill="#cdbb9f"/></pattern></defs>' +
      '<path d="M66 292C48 150 126 46 260 46s212 104 194 246Z" fill="url(#mesh)"/>' +
      '<path d="M104 296C96 158 150 46 260 46s164 112 156 250Z" fill="#d9bf97"/>' +
      '<path d="M260 46v250" stroke="#b89a6d" stroke-width="2"/><rect x="243" y="36" width="34" height="14" rx="7" fill="#b89a6d"/>' +
      '<path d="M50 290c60-38 360-38 420 0 26 18 34 52 22 62-62-34-402-34-464 0-12-10-4-44 22-62Z" fill="#4a2a1c"/>' +
      '<path d="M58 306c70-32 334-32 404 0M50 322c74-32 346-32 420 0" fill="none" stroke="#7d553d" stroke-width="2" stroke-dasharray="7 5"/></svg>';
  }
  function drawPreview(box, o) {
    box.innerHTML = (o.hat ? hatSvg() : "") + plateSvg(o);
    box.classList.toggle("on-hat", !!o.hat);
    var svg = box.querySelector(".plate"), text = o.text || "Your name";
    fitText(svg, text);
    if (document.fonts && document.fonts.load) {
      document.fonts.load("40px '" + FONTS[o.font || "Serif"] + "'").then(function () { if (svg.isConnected) fitText(svg, text); });
    }
  }

  /* ---------- small drawings for items without a photo ---------- */
  var S = 'stroke="#2b1712" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
  function svg(body) { return '<svg viewBox="0 0 240 180" aria-hidden="true">' + body + "</svg>"; }
  function puff(c) { return '<path d="M78 100c-26-4-26-40 0-42 2-28 40-34 52-14 24-10 46 12 34 32 18 14 4 40-18 34-14 16-52 14-68-10Z" fill="' + c + '" ' + S + "/>"; }
  var TEE = '<path d="M84 40 48 62l14 32 18-8v64h80V86l18 8 14-32-36-22c-8 16-64 16-72 0Z" fill="#cfe9f5" ' + S + "/>";
  var CAP = '<path d="M66 112c-4-46 22-70 54-70s58 24 54 70Z" fill="#f3a6c6" ' + S + '/><path d="M58 112c30-14 94-14 124 0 12 8 14 20 8 24-36-14-104-14-140 0-6-4-4-16 8-24Z" fill="#fff" ' + S + "/>";
  var ART = {
    tee: svg(TEE + '<path d="M104 96h32M110 110h20" ' + S + "/>"),
    cap: svg(CAP + '<path d="M104 86h32" ' + S + "/>"),
    set: svg('<g transform="translate(-34 26) scale(.85)">' + TEE + '</g><g transform="translate(92 -2) scale(.68)">' + CAP + "</g>"),
    idea: svg('<path d="M40 60h160v84H40z" fill="#efd4a2" ' + S + '/><path d="M58 84c30-10 60 8 124-4M58 120c40 8 70-10 124 2" fill="none" stroke="#c79a5b" stroke-width="3"/><path d="m92 118 58-76 16 12-58 76-22 8Z" fill="#f3a6c6" ' + S + "/>"),
    candybag: svg('<path d="M66 44h108l-8 116H74Z" fill="#fff" ' + S + '/><g transform="translate(18 40) scale(.84)">' + puff("#f3a6c6") + '</g><path d="M66 44 84 22h72l18 22Z" fill="#cfe9f5" ' + S + "/>"),
    candytub: svg('<g transform="translate(0 -12)">' + puff("#a9d8ee") + '</g><path d="M66 84h108l-10 76H76Z" fill="#fff" ' + S + '/><path d="M58 76h124v16H58z" fill="#f3a6c6" ' + S + "/>"),
    candyparty: svg('<g transform="translate(-34 -10) scale(.9)">' + puff("#f3a6c6") + '</g><g transform="translate(46 -10) scale(.9)">' + puff("#a9d8ee") + '</g><path d="M44 96h152v62H44z" fill="#fff" ' + S + '/><path d="M120 96v62" ' + S + "/>")
  };

  /* ---------- product options ---------- */
  function optionsForm(p, onAdded) {
    var hasPlate = p.fields.some(function (f) { return f.preview === "text"; });
    var preview = hasPlate ? h("div", { class: "preview" }) : null;
    var state = { material: p.group === "wood" ? "wood" : "leather", hat: p.id === "patch-hat" };
    var controls = p.fields.map(function (f, n) {
      var id = "f" + (++uid), attrs = { id: id, required: !!f.required, maxlength: f.max }, input;
      if (f.type === "select") input = h("select", { id: id }, f.options.map(function (o) { return h("option", {}, o); }));
      else if (f.type === "textarea") input = h("textarea", Object.assign(attrs, { rows: 4 }));
      else input = h("input", Object.assign(attrs, { type: "text", autocomplete: "off" }));
      if (f.hint) input.setAttribute("aria-describedby", id + "h");
      if (f.preview) {
        var sync = function () { state[f.preview] = input.value.trim(); drawPreview(preview, state); };
        state[f.preview] = input.value;
        input.addEventListener("input", sync);
      }
      return { field: f, input: input, row: h("div", { class: "field" }, [
        h("label", { for: id }, f.name), input, f.hint ? h("small", { id: id + "h" }, f.hint) : null]) };
    });
    var qtyId = "f" + (++uid);
    var qty = h("input", { id: qtyId, type: "number", min: 1, max: 500, step: 1, value: 1, required: true, inputmode: "numeric" });
    var status = h("p", { class: "status", role: "status" });
    var form = h("form", { class: "options", on: { submit: function (e) {
      e.preventDefault();
      var details = controls.map(function (c) { return [c.field.name, c.input.value.trim()]; }).filter(function (d) { return d[1]; });
      var items = getCart();
      items.push({ id: p.id, qty: Math.max(1, Math.min(500, parseInt(qty.value, 10) || 1)), details: details });
      setCart(items);
      status.replaceChildren("Added. ", h("a", { href: "/order" }, "View your order"));
      if (onAdded) onAdded();
    } } }, controls.map(function (c) { return c.row; }).concat([
      h("div", { class: "field qty" }, [h("label", { for: qtyId }, "Quantity"), qty]),
      h("div", { class: "add" }, [h("button", { class: "btn", type: "submit" }, "Add to order"), h("span", { class: "price" }, priceText(p))]),
      status]));
    var wrap = h("div", { class: "builder" + (hasPlate ? "" : " plain") }, [preview, form]);
    wrap.start = function () { if (hasPlate) drawPreview(preview, state); };
    return wrap;
  }

  function openOptions(p) {
    var body = optionsForm(p), titleId = "f" + (++uid);
    var dialog = h("dialog", { class: "sheet", "aria-labelledby": titleId }, [
      h("div", { class: "sheet-head" }, [h("h2", { id: titleId }, p.name),
        h("button", { class: "close", type: "button", on: { click: function () { dialog.close(); } } }, "Close")]),
      body]);
    dialog.addEventListener("close", function () { dialog.remove(); });
    dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
    document.body.append(dialog);
    dialog.showModal();
    body.start();
  }

  function productCard(p) {
    var art = h("div", { class: "art" }), after = null;
    if (p.photo) art.append(h("img", { src: p.photo, alt: p.alt || "", loading: "lazy" }));
    else if (ART[p.art]) art.innerHTML = ART[p.art];
    else after = function () {
      drawPreview(art, { material: p.art === "wood" ? "wood" : "leather", hat: p.art === "hat", font: p.art === "wood" ? "Script" : "Serif", text: "Your name" });
    };
    var card = h("article", { class: "product" }, [art, h("div", { class: "product-body" }, [
      h("h3", {}, p.name), h("p", {}, p.blurb),
      h("div", { class: "add" }, [
        h("button", { class: "btn small", type: "button", "aria-label": "Choose options for " + p.name, on: { click: function () { openOptions(p); } } }, "Choose options"),
        h("span", { class: "price" }, priceText(p))])])]);
    return { card: card, after: after };
  }

  document.querySelectorAll("[data-products]").forEach(function (box) {
    var skip = box.dataset.skip;
    var cards = SHOP.products.filter(function (p) { return p.group === box.dataset.products && p.id !== skip; }).map(productCard);
    box.replaceChildren.apply(box, cards.map(function (c) { return c.card; }));
    cards.forEach(function (c) { if (c.after) c.after(); });
  });
  document.querySelectorAll("[data-builder]").forEach(function (box) {
    var b = optionsForm(product(box.dataset.builder));
    box.replaceChildren(b);
    b.start();
  });

  /* ---------- home page name maker ---------- */
  var maker = document.querySelector("[data-maker]");
  if (maker) {
    var nameInput = maker.querySelector("input[type=text]"), stage = document.querySelector("[data-stage]"), go = maker.querySelector("[data-go]");
    var drawMaker = function () {
      var wood = maker.querySelector("input[type=radio]:checked").value === "wood";
      drawPreview(stage, { material: wood ? "wood" : "leather", font: wood ? "Script" : "Serif", text: nameInput.value.trim() || "Your name" });
      go.href = wood ? "/wood" : "/patches";
      go.textContent = wood ? "Shop wood" : "Shop patches";
    };
    maker.addEventListener("input", drawMaker);
    maker.addEventListener("submit", function (e) { e.preventDefault(); location.href = go.href; });
    drawMaker();
  }
  document.querySelectorAll("[data-plate]").forEach(function (box) {
    drawPreview(box, { material: box.dataset.plate, font: box.dataset.font, text: box.dataset.text });
  });

  /* ---------- contact details ---------- */
  (function () {
    var c = SHOP.contact || {}, links = [];
    if (c.email) links.push(["Email", c.email, "mailto:" + c.email]);
    if (c.phone) links.push(["Text or call", c.phone, "sms:" + c.phone.replace(/[^\d+]/g, "")]);
    if (c.instagram) links.push(["Instagram", "@" + c.instagram.replace(/^@/, ""), "https://instagram.com/" + c.instagram.replace(/^@/, "")]);
    if (c.facebook) links.push([null, "Find us on Facebook", c.facebook]);
    document.querySelectorAll("[data-contact]").forEach(function (box) {
      box.replaceChildren.apply(box, links.map(function (l) {
        return h("li", {}, [l[0] ? h("span", {}, l[0]) : null, h("a", { href: l[2] }, l[1])]);
      }));
      box.hidden = !links.length;
    });
  })();

  /* ---------- sending forms to Netlify ---------- */
  function sendForm(form) {
    return fetch("/", { method: "POST", body: new FormData(form) }).then(function (r) {
      if (!r.ok) throw new Error("Form was not accepted: " + r.status);
    });
  }
  var MAX_FILE = 7 * 1024 * 1024;
  function wireForm(form, before, done) {
    var status = form.querySelector(".status"), button = form.querySelector("button[type=submit]"), label = button.textContent;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var file = form.querySelector("input[type=file]");
      if (file && file.files[0] && file.files[0].size > MAX_FILE) {
        status.textContent = "That picture is over 7 MB. Choose a smaller one, or send the order without it.";
        file.focus();
        return;
      }
      var result = before();
      button.disabled = true;
      button.textContent = "Sending";
      status.textContent = "";
      sendForm(form).then(function () { done(result); }).catch(function () {
        status.textContent = "That did not go through, and nothing was sent. Check your connection and try again.";
      }).finally(function () { button.disabled = false; button.textContent = label; });
    });
  }

  var message = document.querySelector("form[name=message]");
  if (message) wireForm(message, function () {}, function () {
    message.replaceWith(h("div", { class: "panel done", role: "status" }, [h("h2", {}, "Message sent"), h("p", {}, "Thanks for writing. We will reply to the email you gave us.")]));
  });

  /* ---------- order page ---------- */
  var page = document.querySelector("[data-order]");
  if (page) {
    var list = page.querySelector("[data-items]"), form = page.querySelector("form[name=order]"), totals = page.querySelector("[data-total]");
    var full = page.querySelector("[data-full]"), empty = page.querySelector("[data-empty]"), sent = page.querySelector("[data-sent]");
    var plan = page.querySelector("[data-plan]");
    var isPickup = function () { return form.elements.handoff.value === "Pickup"; };
    // An order can be paid right away only when nothing about its total is still open.
    var payable = function (total) { return total !== null && isPickup() && !!venmoUser(); };

    var renderTotal = function () {
      var total = cartTotal(getCart());
      totals.textContent = total === null ? "We will confirm" : money(total) + (isPickup() ? "" : " plus delivery");
      plan.textContent = payable(total)
        ? "After you send this order, you will get a button to pay " + money(total) + " with Venmo."
        : "No payment yet. We will reply with your total, and you can pay with Venmo then.";
    };
    var render = function () {
      var items = getCart();
      full.hidden = !items.length;
      empty.hidden = !!items.length;
      list.replaceChildren.apply(list, items.map(function (item, n) {
        var p = product(item.id), qid = "q" + n;
        var qty = h("input", { id: qid, type: "number", min: 1, max: 500, value: item.qty, inputmode: "numeric", on: { change: function () {
          items[n].qty = Math.max(1, Math.min(500, parseInt(qty.value, 10) || 1));
          setCart(items); render();
        } } });
        return h("li", {}, [
          h("div", { class: "item-main" }, [h("h3", {}, p.name),
            h("dl", {}, item.details.map(function (d) { return h("div", {}, [h("dt", {}, d[0]), h("dd", {}, d[1])]); }))]),
          h("div", { class: "item-side" }, [
            h("span", { class: "price" }, hasPrice(p) ? money(p.price * item.qty) : "Priced per order"),
            h("label", { for: qid }, "Quantity"), qty,
            h("button", { type: "button", class: "text-btn", "aria-label": "Remove " + p.name, on: { click: function () {
              items.splice(n, 1); setCart(items); render();
            } } }, "Remove")])]);
      }));
      if (items.length) renderTotal();
    };
    var showSent = function (o) {
      full.hidden = empty.hidden = true;
      sent.hidden = false;
      var kids = [h("h2", { tabindex: "-1" }, "Order sent"), h("p", { class: "order-no" }, ["Order number ", h("strong", {}, o.number)])];
      if (o.pay) {
        kids.push(h("p", {}, "Pay with Venmo so we can start on it. The amount and order number should be filled in for you. Check them before you pay."),
          h("a", { class: "btn venmo", href: venmoLink(o.pay, "Kenlisue Creations order " + o.number), target: "_blank", rel: "noopener" }, "Pay " + money(o.pay) + " with Venmo"),
          h("p", { class: "fine" }, "If the page does not open, pay @" + venmoUser() + " in the Venmo app and put " + o.number + " in the note."));
      } else {
        kids.push(h("p", {}, "We will look it over and reply with your total. You can pay with Venmo once you are happy with it."));
      }
      kids.push(h("p", {}, h("a", { href: "/", on: { click: function () { try { sessionStorage.removeItem(SENT_KEY); } catch (e) {} } } }, "Back to the shop")));
      sent.replaceChildren.apply(sent, kids);
    };

    form.addEventListener("change", renderTotal);
    wireForm(form, function () {
      var items = getCart(), total = cartTotal(items), d = new Date();
      var code = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, "0");
      var number = "KC-" + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0") + "-" + code;
      form.elements["order-number"].value = number;
      form.elements.items.value = items.map(function (i) {
        var p = product(i.id);
        return i.qty + " x " + p.name + " (" + (hasPrice(p) ? money(p.price) + " each" : "needs a price") + ")\n" +
          i.details.map(function (x) { return "   " + x[0] + ": " + x[1]; }).join("\n");
      }).join("\n\n");
      var pay = payable(total) ? total : null;
      form.elements.total.value = total === null ? "Needs a quote" : money(total) + (isPickup() ? "" : " plus delivery");
      form.elements.payment.value = pay ? "Customer was asked to pay by Venmo. Check Venmo for " + number : "Waiting for you to confirm the total";
      return { number: number, pay: pay };
    }, function (o) {
      write(session, SENT_KEY, o);
      setCart([]);
      history.replaceState(null, "", "#sent");
      showSent(o);
      sent.querySelector("h2").focus();
    });

    var last = read(session, SENT_KEY, null);
    if (location.hash === "#sent" && last && !getCart().length) showSent(last);
    else render();
  }

  /* ---------- menu ---------- */
  var toggle = document.querySelector(".menu-btn");
  if (toggle) toggle.addEventListener("click", function () {
    toggle.setAttribute("aria-expanded", String(document.body.classList.toggle("menu-open")));
  });
  showCount();
})();
