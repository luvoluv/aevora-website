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
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var name = document.getElementById("lead-name").value.trim();
      var business = document.getElementById("lead-business").value.trim();
      var email = document.getElementById("lead-email").value.trim();
      var message = document.getElementById("lead-message").value.trim();
      var subject = encodeURIComponent("Aevora enquiry from " + (name || "a Brisbane business"));
      var body = encodeURIComponent(
        "Name: " + name + "\nBusiness: " + business + "\nEmail: " + email + "\n\n" + message
      );
      window.location.href = "mailto:jackie@aevoraaisolution.com?subject=" + subject + "&body=" + body;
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
