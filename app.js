(function () {
  "use strict";

  var grid = document.getElementById("product-grid");

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function pad(value) {
    return String(value).padStart(2, "0");
  }

  function productCard(p, index) {
    var category = p.category || "أصناف";
    var name = p.name || "صنف";
    var unit = p.unit || "";
    var details = p.details || "";
    var badge = p.badge || "مورّد/تاجر";
    var minQty = p.minQty || "يحدده المورّد";
    var shipping = p.shipping || "شحن حسب المورد";
    var status = p.status || "قيد الاعتماد";
    var number = pad(index + 1);

    return (
      '<article class="product">' +
        '<div class="product-media">' +
          '<span class="product-media-index">' + number + '</span>' +
          '<span class="product-media-cat">' + esc(category) + '</span>' +
        '</div>' +
        '<div class="product-info">' +
          '<h3>' + esc(name) + '</h3>' +
          '<p class="product-meta">' + esc(unit) + ' · ' + esc(details) + '</p>' +
          '<span class="product-status">' + esc(status) + ' · سعر الجملة بعد التسجيل</span>' +
          '<button type="button" class="text-link js-ask" data-product="' + esc(name) + '" data-category="' + esc(category) + '">اطلب عرض</button>' +
        '</div>' +
      '</article>'
    );
  }

  if (grid) {
    fetch("products.json")
      .then(function (response) {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.json();
      })
      .then(function (data) {
        if (!data.products || !data.products.length) {
          grid.innerHTML = '<p class="note">لا توجد أصناف معروضة بعد. أرسل بياناتك عبر النموذج.</p>';
          return;
        }
        grid.innerHTML = data.products.map(productCard).join("");
      })
      .catch(function () {
        grid.innerHTML = '<p class="note">تعذّر تحميل الأصناف. استخدم نموذج الطلب/التواصل.</p>';
      });
  }

  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("nav");

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    nav.addEventListener("click", function (event) {
      if (event.target.tagName === "A") {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  document.addEventListener("click", function (event) {
    var ask = event.target.closest(".js-ask");
    if (ask) {
      var form = document.getElementById("request-form");
      if (!form) return;
      var category = form.querySelector('[name="category"]');
      var message = form.querySelector('[name="message"]');
      if (category) category.value = ask.getAttribute("data-category") || ask.getAttribute("data-product");
      if (message) {
        message.value = "أرسل معلومات عن: " + ask.getAttribute("data-product") + ". أحتاج السعر/الحد الأدنى/الشحن/الكمية.";
      }
      document.getElementById("request").scrollIntoView({ behavior: "smooth", block: "start" });
      window.setTimeout(function () {
        if (message) message.focus();
      }, 350);
      return;
    }

    var fillType = event.target.closest(".js-fill");
    if (fillType) {
      var typeForm = document.getElementById("request-form");
      if (!typeForm) return;
      var typeSelect = typeForm.querySelector('[name="type"]');
      if (typeSelect) typeSelect.value = fillType.getAttribute("data-type");
      document.getElementById("request").scrollIntoView({ behavior: "smooth", block: "start" });
      window.setTimeout(function () {
        var nameInput = typeForm.querySelector('[name="name"]');
        if (nameInput) nameInput.focus();
      }, 350);
    }
  });

  var form = document.getElementById("request-form");
  var status = document.getElementById("form-status");

  if (form && status) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      var data = new FormData(form);
      var name = data.get("name") || "";
      var type = data.get("type") || "";
      var category = data.get("category") || "—";
      var message = data.get("message") || "";
      var phone = data.get("phone") || "";

      var text =
        "السلام عليكم،\n" +
        "أنا " + name + " (" + type + ").\n" +
        "الصنف/المجال: " + category + "\n" +
        "الرسالة: " + message + "\n" +
        "رقم واتساب: " + phone;

      function done() {
        status.textContent = "تم نسخ الرسالة. أرسلها عبر واتساب/البريد.";
        form.reset();
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () {
          status.textContent = text;
        });
      } else {
        status.textContent = text;
      }
    });
  }
})();
