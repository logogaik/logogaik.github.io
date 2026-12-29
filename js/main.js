(function () {
  "use strict";

  document.documentElement.classList.add("js-ready");

  /* 1. Aktualny rok w stopce */
  var yearNodes = document.querySelectorAll("[data-year]");
  var currentYear = String(new Date().getFullYear());
  yearNodes.forEach(function (node) {
    node.textContent = currentYear;
  });

  /* 2. Cień przyklejonego nagłówka przy przewijaniu */
  var header = document.querySelector(".site-header");
  if (header) {
    var updateHeaderShadow = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    updateHeaderShadow();
    window.addEventListener("scroll", updateHeaderShadow, { passive: true });
  }

  /* 3. Menu mobilne */
  var menuToggle = document.querySelector("[data-menu-toggle]");
  var mobileNav = document.querySelector("[data-mobile-nav]");

  if (menuToggle && mobileNav) {
    var closeMenu = function () {
      menuToggle.setAttribute("aria-expanded", "false");
      mobileNav.classList.remove("is-open");
      mobileNav.setAttribute("hidden", "");
    };

    var openMenu = function () {
      menuToggle.setAttribute("aria-expanded", "true");
      mobileNav.classList.add("is-open");
      mobileNav.removeAttribute("hidden");
    };

    menuToggle.addEventListener("click", function () {
      var expanded = menuToggle.getAttribute("aria-expanded") === "true";
      if (expanded) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        closeMenu();
        menuToggle.focus();
      }
    });

    mobileNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth >= 860) {
        closeMenu();
      }
    });
  }

  /* 4. Akordeon (częste zaburzenia mowy na logopeda.html) */
  var accordionTriggers = document.querySelectorAll("[data-accordion-trigger]");
  accordionTriggers.forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      var item = trigger.closest(".accordion__item");
      var panelId = trigger.getAttribute("aria-controls");
      var panel = panelId ? document.getElementById(panelId) : null;
      if (!item || !panel) return;

      var isExpanded = trigger.getAttribute("aria-expanded") === "true";
      trigger.setAttribute("aria-expanded", String(!isExpanded));
      item.classList.toggle("is-open", !isExpanded);
      if (isExpanded) {
        panel.setAttribute("hidden", "");
      } else {
        panel.removeAttribute("hidden");
      }
    });
  });

  /* 5. Animacje pojawiania się sekcji przy przewijaniu */
  var revealElements = document.querySelectorAll(".reveal");
  if (revealElements.length > 0) {
    var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !("IntersectionObserver" in window)) {
      revealElements.forEach(function (el) {
        el.classList.add("is-visible");
      });
    } else {
      var observer = new IntersectionObserver(
        function (entries, obs) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -16px 0px" }
      );
      revealElements.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.98) {
          el.classList.add("is-visible");
        } else {
          observer.observe(el);
        }
      });
    }
  }

  /* 6. Walidacja i obsługa formularza kontaktowego */
  var contactForm = document.querySelector("[data-contact-form]");
  if (contactForm) {
    var statusBox = contactForm.querySelector("[data-form-status]");
    var submitBtn = contactForm.querySelector('button[type="submit"]');

    var setFieldError = function (field, message) {
      var errorEl = contactForm.querySelector('[data-error-for="' + field.id + '"]');
      if (message) {
        field.setAttribute("aria-invalid", "true");
        if (errorEl) errorEl.textContent = message;
      } else {
        field.removeAttribute("aria-invalid");
        if (errorEl) errorEl.textContent = "";
      }
    };

    var showStatus = function (type, html) {
      if (!statusBox) return;
      statusBox.className = "form-status form-status--" + type;
      statusBox.innerHTML = html;
      statusBox.removeAttribute("hidden");
      statusBox.focus();
    };

    var validateForm = function () {
      var nameField = contactForm.querySelector("#contact-name");
      var phoneField = contactForm.querySelector("#contact-phone");
      var emailField = contactForm.querySelector("#contact-email");
      var messageField = contactForm.querySelector("#contact-message");
      var consentField = contactForm.querySelector("#contact-consent");

      var valid = true;
      var firstInvalid = null;

      var mark = function (field, msg) {
        setFieldError(field, msg);
        if (msg) {
          valid = false;
          if (!firstInvalid) firstInvalid = field;
        }
      };

      var nameVal = nameField ? nameField.value.trim() : "";
      mark(nameField, nameVal.length < 2 ? "Proszę podać imię i nazwisko." : "");

      var phoneVal = phoneField ? phoneField.value.trim() : "";
      var emailVal = emailField ? emailField.value.trim() : "";
      var emailOk = emailVal === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);
      var phoneDigits = phoneVal.replace(/[^\d]/g, "");
      var phoneOk = phoneVal === "" || phoneDigits.length >= 9;

      if (!phoneVal && !emailVal) {
        mark(phoneField, "Podaj numer telefonu lub adres e-mail, abyśmy mogli oddzwonić lub odpisać.");
        mark(emailField, "");
      } else {
        mark(phoneField, phoneOk ? "" : "Wpisz poprawny numer telefonu (min. 9 cyfr).");
        mark(emailField, emailOk ? "" : "Wpisz poprawny adres e-mail.");
      }

      var msgVal = messageField ? messageField.value.trim() : "";
      mark(messageField, msgVal.length < 5 ? "Napisz krótko, w czym możemy pomóc lub jaki termin Ci odpowiada." : "");

      var consentChecked = consentField ? consentField.checked : true;
      mark(consentField, consentChecked ? "" : "Zaznacz zgodę na kontakt zwrotny w sprawie wizyty.");

      if (firstInvalid) {
        firstInvalid.focus();
      }
      return valid;
    };

    contactForm.querySelectorAll("input, textarea, select").forEach(function (field) {
      field.addEventListener("input", function () {
        if (field.getAttribute("aria-invalid") === "true") {
          setFieldError(field, "");
        }
      });
    });

    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!validateForm()) return;

      var formData = new FormData(contactForm);
      var endpoint = (contactForm.getAttribute("data-endpoint") || "").trim();

      var name = String(formData.get("name") || "").trim();
      var phone = String(formData.get("phone") || "").trim();
      var email = String(formData.get("email") || "").trim();
      var childAge = String(formData.get("child_age") || "").trim();
      var preferredTime = String(formData.get("preferred_time") || "").trim();
      var message = String(formData.get("message") || "").trim();

      if (endpoint) {
        if (submitBtn) submitBtn.disabled = true;
        fetch(endpoint, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: formData
        })
          .then(function (response) {
            if (!response.ok) throw new Error("Błąd wysyłki");
            contactForm.reset();
            showStatus(
              "success",
              "Dziękujemy! Wiadomość została wysłana. Skontaktujemy się w celu potwierdzenia terminu wizyty."
            );
          })
          .catch(function () {
            showStatus(
              "error",
              'Nie udało się wysłać formularza. Zadzwoń bezpośrednio pod numer <a href="tel:+48608103987">+48 608 103 987</a> lub napisz na <a href="mailto:logopeda@logogaik.pl">logopeda@logogaik.pl</a>.'
            );
          })
          .finally(function () {
            if (submitBtn) submitBtn.disabled = false;
          });
        return;
      }

      /* Tryb bezbackendowy (mailto fallback z gotową treścią wiadomości) */
      var recipient = contactForm.getAttribute("data-recipient") || "logopeda@logogaik.pl";
      var subject = "Umówienie wizyty — " + name + " (logogaik.pl)";
      var bodyLines = [
        "Dzień dobry,",
        "",
        "Proszę o kontakt w sprawie umówienia wizyty w gabinecie Logo-gaik.",
        "",
        "Imię i nazwisko: " + name,
        "Telefon: " + (phone || "nie podano"),
        "E-mail: " + (email || "nie podano"),
        "Wiek dziecka / pacjenta: " + (childAge || "nie podano"),
        "Preferowany termin: " + (preferredTime || "elastyczny"),
        "",
        "Wiadomość:",
        message
      ];
      var mailtoUrl =
        "mailto:" +
        encodeURIComponent(recipient) +
        "?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        encodeURIComponent(bodyLines.join("\n"));

      showStatus(
        "success",
        'Przygotowaliśmy gotową wiadomość do gabinetu. Jeśli program pocztowy nie otworzył się automatycznie, kliknij <a href="' +
          mailtoUrl +
          '">otwórz wiadomość e-mail</a> lub zadzwoń bezpośrednio pod numer <a href="tel:+48608103987">+48 608 103 987</a>.'
      );

      window.location.href = mailtoUrl;
    });
  }
})();