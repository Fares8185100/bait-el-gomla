(function () {
  "use strict";

  var form = document.getElementById("supplier-form");
  var status = document.getElementById("supplier-status");

  if (!form || !status) return;

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    var data = new FormData(form);
    var name = data.get("name") || "";
    var phone = data.get("phone") || "";
    var type = data.get("type") || "";
    var email = data.get("email") || "—";
    var products = data.get("products") || "—";
    var message = data.get("message") || "";

    var text =
      "السلام عليكم،\n" +
      "أنا " + name + " (" + type + ").\n" +
      "الصنوف/الفئات: " + products + "\n" +
      "الرسالة/البيانات: " + message + "\n" +
      "واتساب: " + phone + "\n" +
      "بريد: " + email;

    function done() {
      status.textContent = "تم نسخ طلب المورّد. أرسله عبر واتساب/البريد.";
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
})();
