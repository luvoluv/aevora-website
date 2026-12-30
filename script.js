(function () {
  document.documentElement.classList.add("js");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var menuBtn = document.querySelector(".menu-btn");
  var mobileNav = document.querySelector(".mobile-nav");
  var year = document.getElementById("year");

  if (year) {
    year.textContent = String(new Date().getFullYear());
  }

  if (menuBtn && mobileNav) {
    menuBtn.addEventListener("click", function () {
      var open = mobileNav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });

    mobileNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        mobileNav.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  document.querySelectorAll(".faq-item button").forEach(function (button) {
    button.addEventListener("click", function () {
      var item = button.closest(".faq-item");
      var open = item.classList.contains("open");

      document.querySelectorAll(".faq-item").forEach(function (other) {
        other.classList.remove("open");
        other.querySelector("button").setAttribute("aria-expanded", "false");
        other.querySelector("button span").textContent = "+";
      });

      if (!open) {
        item.classList.add("open");
        button.setAttribute("aria-expanded", "true");
        button.querySelector("span").textContent = "−";
      }
    });
  });

  var missed = document.getElementById("missed");
  var value = document.getElementById("value");
  var rate = document.getElementById("rate");
  var output = document.getElementById("recovered");
  var formula = document.getElementById("formula");

  function money(amount) {
    return new Intl.NumberFormat("en-AU", {
      style: "currency",
      currency: "AUD",
      maximumFractionDigits: 0
    }).format(amount);
  }

  function updateCalc() {
    if (!missed || !value || !rate || !output) return;

    var missedNum = Math.max(0, Number(missed.value) || 0);
    var valueNum = Math.max(0, Number(value.value) || 0);
    var rateNum = Math.min(100, Math.max(0, Number(rate.value) || 0));
    var monthly = missedNum * (52 / 12) * (rateNum / 100) * valueNum;

    output.textContent = money(monthly);
    if (formula) {
      formula.textContent =
        missedNum +
        " missed enquiries a week × " +
        rateNum +
        "% that would book × " +
        money(valueNum) +
        " average booking × 4.33 weeks.";
    }
  }

  [missed, value, rate].forEach(function (input) {
    if (input) input.addEventListener("input", updateCalc);
  });
  updateCalc();

  var form = document.getElementById("lead-form");
  if (form) {
    var submitBtn = document.getElementById("lead-submit");
    var statusEl = document.getElementById("form-status");
    var webhookUrl = "https://hook.eu1.make.com/qgehoil8huqszrwnawtssxgih1461kz5";
    var fallbackMailto = "mailto:jackie@aevoraaisolution.com";
    var defaultSubmitLabel = submitBtn ? submitBtn.textContent : "Send enquiry";

    function setStatus(kind, html) {
      if (!statusEl) return;
      statusEl.hidden = false;
      statusEl.className = "form-status" + (kind ? " is-" + kind : "");
      statusEl.innerHTML = html;
      statusEl.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
    }

    function clearStatus() {
      if (!statusEl) return;
      statusEl.hidden = true;
      statusEl.className = "form-status";
      statusEl.textContent = "";
    }

    function fieldValue(id) {
      var el = document.getElementById(id);
      return el ? el.value.trim() : "";
    }

    function isValidEmail(value) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      clearStatus();

      var honeypot = fieldValue("lead-company-url");
      if (honeypot) {
        return;
      }

      var name = fieldValue("lead-name");
      var business = fieldValue("lead-business");
      var email = fieldValue("lead-email");
      var phone = fieldValue("lead-phone");
      var message = fieldValue("lead-message");

      if (!name || !business || !email || !message) {
        setStatus("error", "Please fill in your name, business type, email and message.");
        var firstMissing = !name
          ? document.getElementById("lead-name")
          : !business
            ? document.getElementById("lead-business")
            : !email
              ? document.getElementById("lead-email")
              : document.getElementById("lead-message");
        if (firstMissing) firstMissing.focus();
        return;
      }

      if (!isValidEmail(email)) {
        setStatus("error", "Please enter a valid email address.");
        var emailField = document.getElementById("lead-email");
        if (emailField) emailField.focus();
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending…";
      }
      setStatus("pending", "Sending your enquiry…");

      var payload = {
        name: name,
        email: email,
        phone: phone,
        business: business,
        message: message,
        source_page: location.href,
        submitted_at: new Date().toISOString()
      };

      fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })
        .then(function (response) {
          if (!response.ok) {
            throw new Error("Request failed");
          }
          return response.json().catch(function () {
            return {};
          });
        })
        .then(function (data) {
          if (data && data.ok === false) {
            throw new Error("Webhook rejected");
          }
          form.reset();
          setStatus("success", "Thanks — Jackie will get back to you soon.");
        })
        .catch(function () {
          setStatus(
            "error",
            'Sorry, we could not send your enquiry. Please try again, or email <a href="' +
              fallbackMailto +
              '">jackie@aevoraaisolution.com</a>.'
          );
        })
        .then(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = defaultSubmitLabel;
          }
        });
    });
  }

  var messages = Array.prototype.slice.call(document.querySelectorAll(".msg"));
  function showAllMessages() {
    messages.forEach(function (msg) {
      msg.classList.add("show");
    });
  }

  if (reduceMotion) {
    showAllMessages();
  } else if (messages.length) {
    var index = 0;
    function playChat() {
      messages.forEach(function (msg) {
        msg.classList.remove("show");
      });
      index = 0;
      function next() {
        if (index < messages.length) {
          messages[index].classList.add("show");
          index += 1;
          window.setTimeout(next, 900);
        } else {
          window.setTimeout(playChat, 4200);
        }
      }
      next();
    }
    playChat();
  }

  var reveals = document.querySelectorAll(".reveal");
  function showReveal(el) {
    el.classList.add("in");
  }

  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach(showReveal);
  } else {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            showReveal(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: "0px 0px -4% 0px" }
    );
    reveals.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        showReveal(el);
      } else {
        observer.observe(el);
      }
    });
  }
})();
