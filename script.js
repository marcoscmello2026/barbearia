/* ==========================================================================
   Norte Barbearia — interações da landing page
   JavaScript sem dependências, carregado com defer.
   ========================================================================== */

(() => {
  "use strict";

  const root = document.documentElement;
  const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const motionOK = () => !reduceMotionQuery.matches;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  // Mantenha este número alinhado aos links de WhatsApp espalhados no HTML.
  const WHATSAPP_NUMBER = "5511999990000";

  const SERVICE_DURATIONS = {
    "Corte masculino": "45 min",
    "Barba completa": "30 min",
    "Combo Norte": "1h15",
    "Corte infantil": "30 min",
    "Acabamento & pezinho": "15 min",
    "Pigmentação de barba": "30 min",
  };

  /* --------------------------------------------------------------------- */
  /* Cabeçalho, menu móvel e ano do rodapé                                  */
  /* --------------------------------------------------------------------- */
  function initHeader() {
    const header = $(".site-header");
    const menu = $("#mobile-menu");
    const toggle = $(".menu-toggle");
    const closeButton = $("[data-menu-close]", menu || document);
    const desktopQuery = window.matchMedia("(min-width: 961px)");

    const setHeaderState = () => {
      if (!header) return;
      header.classList.toggle("is-scrolled", window.scrollY > 18);
    };

    let headerFrame = null;
    const requestHeaderUpdate = () => {
      if (headerFrame !== null) return;
      headerFrame = window.requestAnimationFrame(() => {
        headerFrame = null;
        setHeaderState();
      });
    };

    setHeaderState();
    window.addEventListener("scroll", requestHeaderUpdate, { passive: true });

    if (!menu || !toggle) return;

    const resetMenuState = () => {
      root.classList.remove("menu-open");
      toggle.setAttribute("aria-expanded", "false");
    };

    const openMenu = () => {
      if (typeof menu.showModal === "function") {
        if (!menu.open) menu.showModal();
      } else {
        menu.setAttribute("open", "");
      }
      root.classList.add("menu-open");
      toggle.setAttribute("aria-expanded", "true");
      window.requestAnimationFrame(() => {
        if (closeButton) closeButton.focus();
      });
    };

    const closeMenu = () => {
      if (typeof menu.close === "function" && menu.open) {
        menu.close();
      } else {
        menu.removeAttribute("open");
      }
      resetMenuState();
    };

    toggle.addEventListener("click", () => {
      if (menu.open) closeMenu();
      else openMenu();
    });

    if (closeButton) closeButton.addEventListener("click", closeMenu);

    $$("a", menu).forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    menu.addEventListener("click", (event) => {
      if (event.target === menu) closeMenu();
    });

    menu.addEventListener("close", resetMenuState);

    const handleViewportChange = (event) => {
      if (event.matches && menu.open) closeMenu();
    };

    if (typeof desktopQuery.addEventListener === "function") {
      desktopQuery.addEventListener("change", handleViewportChange);
    } else if (typeof desktopQuery.addListener === "function") {
      desktopQuery.addListener(handleViewportChange);
    }
  }

  function initYear() {
    const year = $("[data-year]");
    if (year) year.textContent = String(new Date().getFullYear());
  }

  /* --------------------------------------------------------------------- */
  /* Scroll spy                                                             */
  /* --------------------------------------------------------------------- */
  function initScrollSpy() {
    const links = $$("[data-nav-link]");
    const sections = $$("main section[id]");
    const header = $(".site-header");
    if (!links.length || !sections.length) return;

    let frame = null;

    const update = () => {
      frame = null;
      const headerHeight = header ? header.offsetHeight : 0;
      const marker = headerHeight + Math.min(window.innerHeight * 0.3, 220);
      let currentId = "";

      for (const section of sections) {
        if (section.getBoundingClientRect().top <= marker) currentId = section.id;
        else break;
      }

      links.forEach((link) => {
        const isCurrent = link.getAttribute("href") === `#${currentId}`;
        if (isCurrent) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    };

    const requestUpdate = () => {
      if (frame !== null) return;
      frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    window.addEventListener("hashchange", requestUpdate);
  }

  /* --------------------------------------------------------------------- */
  /* Revelação de blocos ao rolar                                           */
  /* --------------------------------------------------------------------- */
  function initReveal() {
    const targets = $$("[data-reveal]");
    if (!targets.length || !motionOK() || !("IntersectionObserver" in window)) return;

    const groupCounts = new WeakMap();

    targets.forEach((element) => {
      element.classList.add("reveal");

      const parent = element.parentElement;
      if (parent) {
        const index = groupCounts.get(parent) || 0;
        if (index > 0) {
          element.style.setProperty("--reveal-delay", `${Math.min(index, 5) * 70}ms`);
        }
        groupCounts.set(parent, index + 1);
      }

      // Depois da entrada, devolvemos as transições originais do elemento
      // (importante para cards com efeitos de hover).
      element.addEventListener("transitionend", (event) => {
        if (event.target !== element || event.propertyName !== "opacity") return;
        element.classList.remove("reveal", "is-visible");
        element.style.removeProperty("--reveal-delay");
      });
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" }
    );

    targets.forEach((element) => observer.observe(element));
  }

  /* --------------------------------------------------------------------- */
  /* Pré-preenchimento do formulário a partir dos atalhos                   */
  /* --------------------------------------------------------------------- */
  function flashField(field) {
    if (!field || !motionOK()) return;
    const wrapper = field.closest(".field");
    if (!wrapper) return;

    wrapper.classList.remove("is-prefilled");
    // Força o navegador a reiniciar a animação.
    void wrapper.offsetWidth;
    wrapper.classList.add("is-prefilled");

    window.setTimeout(() => wrapper.classList.remove("is-prefilled"), 1500);
  }

  function initPrefill() {
    const serviceSelect = $("#service");
    const barberSelect = $("#barber");

    document.addEventListener("click", (event) => {
      const trigger = event.target.closest("[data-service], [data-barber]");
      if (!trigger) return;

      if (serviceSelect && trigger.dataset.service) {
        const value = trigger.dataset.service;
        const available = Array.from(serviceSelect.options).some((option) => option.value === value);
        if (available) {
          serviceSelect.value = value;
          serviceSelect.dispatchEvent(new Event("change", { bubbles: true }));
          flashField(serviceSelect);
        }
      }

      if (barberSelect && trigger.dataset.barber) {
        const value = trigger.dataset.barber;
        const available = Array.from(barberSelect.options).some((option) => option.value === value);
        if (available) {
          barberSelect.value = value;
          barberSelect.dispatchEvent(new Event("change", { bubbles: true }));
          flashField(barberSelect);
        }
      }
    });
  }

  /* --------------------------------------------------------------------- */
  /* Atalho flutuante de WhatsApp                                           */
  /* --------------------------------------------------------------------- */
  function initFloatingCta() {
    const button = $(".whatsapp-float");
    const hero = $("#inicio");
    if (!button || !hero || !("IntersectionObserver" in window)) return;

    // No desktop o botão aparece depois que o hero sai da tela, evitando
    // cobrir os selos e a foto principal na primeira dobra.
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          button.classList.toggle("is-hidden", entry.isIntersecting);
        });
      },
      { threshold: 0 }
    );

    observer.observe(hero);
  }

  /* --------------------------------------------------------------------- */
  /* Depoimentos                                                            */
  /* --------------------------------------------------------------------- */
  function initReviews() {
    const stage = $("[data-reviews]");
    if (!stage) return;

    const slides = $$("[data-review]", stage);
    if (!slides.length) return;

    const section = stage.closest(".reviews");
    const prevButton = $("[data-reviews-prev]", section || document);
    const nextButton = $("[data-reviews-next]", section || document);
    const dotsContainer = $("[data-reviews-dots]", section || document);
    const status = $("[data-reviews-status]", section || document);

    const names = slides.map((slide) => {
      const name = $(".review__author strong", slide);
      return name ? name.textContent.trim() : "Cliente";
    });

    const dots = [];
    let current = Math.max(0, slides.findIndex((slide) => !slide.hidden));

    const announce = () => {
      if (status) status.textContent = `Depoimento ${current + 1} de ${slides.length}: ${names[current]}.`;
    };

    const show = (nextIndex, shouldAnnounce = true) => {
      current = (nextIndex + slides.length) % slides.length;

      slides.forEach((slide, index) => {
        const isActive = index === current;
        slide.hidden = !isActive;
        slide.classList.toggle("is-active", isActive);
      });

      dots.forEach((dot, index) => {
        if (index === current) dot.setAttribute("aria-current", "true");
        else dot.removeAttribute("aria-current");
      });

      if (shouldAnnounce) announce();
    };

    if (dotsContainer) {
      dotsContainer.replaceChildren();
      slides.forEach((slide, index) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "reviews__dot";
        dot.setAttribute("aria-label", `Ver depoimento ${index + 1} de ${slides.length}`);
        dot.addEventListener("click", () => show(index));
        dotsContainer.appendChild(dot);
        dots.push(dot);
      });
    }

    if (prevButton) prevButton.addEventListener("click", () => show(current - 1));
    if (nextButton) nextButton.addEventListener("click", () => show(current + 1));

    show(current, false);
    if (section) section.classList.add("is-ready");
  }

  /* --------------------------------------------------------------------- */
  /* Agendamento                                                            */
  /* --------------------------------------------------------------------- */
  function initBooking() {
    const form = $("#booking-form");
    if (!form) return;

    const formHead = $(".booking-form__head", form.parentElement || document);
    const success = $("#booking-success");
    const summary = $("#booking-summary");
    const confirmLink = $("#whatsapp-confirm");
    const resetButton = $("#booking-reset");

    const nameInput = $("#name");
    const phoneInput = $("#phone");
    const serviceSelect = $("#service");
    const barberSelect = $("#barber");
    const dateInput = $("#date");

    const nameError = $("#name-error");
    const phoneError = $("#phone-error");
    const serviceError = $("#service-error");
    const dateError = $("#date-error");
    const datePreviewText = $("#date-preview-text");

    const timeFieldset = $("#time-fieldset");
    const timeSlots = $("#time-slots");
    const timeHint = $("#time-hint");
    const timeError = $("#time-error");

    if (
      !nameInput || !phoneInput || !serviceSelect || !dateInput ||
      !timeSlots || !timeHint || !timeError || !success || !summary || !confirmLink
    ) {
      return;
    }

    // Horários de funcionamento (0 = domingo ... 6 = sábado).
    // O atendimento termina no horário de fechamento; o último slot é 30 min antes.
    const schedules = {
      2: { open: 10 * 60, close: 19 * 60 + 30 }, // terça
      3: { open: 10 * 60, close: 19 * 60 + 30 }, // quarta
      4: { open: 10 * 60, close: 19 * 60 + 30 }, // quinta
      5: { open: 10 * 60, close: 19 * 60 + 30 }, // sexta
      6: { open: 9 * 60, close: 17 * 60 + 30 },  // sábado
    };

    const longDateFormatter = new Intl.DateTimeFormat("pt-BR", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
    });

    const capitalize = (text) => (text ? text.charAt(0).toUpperCase() + text.slice(1) : "");

    const startOfDay = (date) => {
      const copy = new Date(date.getTime());
      copy.setHours(0, 0, 0, 0);
      return copy;
    };

    const toISODate = (date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    };

    const parseISODate = (value) => {
      const [year, month, day] = String(value).split("-").map(Number);
      return new Date(year, month - 1, day, 12, 0, 0, 0);
    };

    const formatMinutes = (minutes) => {
      const hours = String(Math.floor(minutes / 60)).padStart(2, "0");
      const mins = String(minutes % 60).padStart(2, "0");
      return `${hours}:${mins}`;
    };

    const formatPhone = (value) => {
      let digits = String(value).replace(/\D/g, "");
      if (digits.length > 11 && digits.startsWith("55")) digits = digits.slice(2);
      digits = digits.slice(0, 11);

      if (!digits) return "";
      if (digits.length <= 2) return `(${digits}`;

      const areaCode = digits.slice(0, 2);
      const number = digits.slice(2);

      if (number.length <= 4) return `(${areaCode}) ${number}`;
      if (number.length <= 8) return `(${areaCode}) ${number.slice(0, 4)}-${number.slice(4)}`;
      return `(${areaCode}) ${number.slice(0, 5)}-${number.slice(5)}`;
    };

    const clearError = (input, errorElement) => {
      if (errorElement) errorElement.textContent = "";
      if (input) input.removeAttribute("aria-invalid");
    };

    const setError = (input, errorElement, message) => {
      if (errorElement) errorElement.textContent = message;
      if (input) input.setAttribute("aria-invalid", "true");
    };

    const dateErrorMessage = (status) => {
      if (status === "closed") return "Atendemos de terça a sábado. Escolha outro dia.";
      if (status === "past") return "Escolha uma data a partir de hoje.";
      if (status === "far") return "A agenda está aberta para os próximos 90 dias.";
      return "Escolha uma data para o atendimento.";
    };

    const setDateLimits = () => {
      const today = startOfDay(new Date());
      const maxDate = new Date(today.getTime());
      maxDate.setDate(maxDate.getDate() + 90);
      dateInput.min = toISODate(today);
      dateInput.max = toISODate(maxDate);
    };

    const getDateContext = (value) => {
      if (!value) return { status: "empty" };

      const date = parseISODate(value);
      if (Number.isNaN(date.getTime())) return { status: "invalid" };

      const day = startOfDay(date);
      const today = startOfDay(new Date());
      const maxDate = parseISODate(dateInput.max);

      if (day < today) return { status: "past", date: day };
      if (maxDate && day > maxDate) return { status: "far", date: day };

      const schedule = schedules[day.getDay()];
      if (!schedule) return { status: "closed", date: day };

      return { status: "open", date: day, schedule };
    };

    const getSlotsFor = (date, schedule) => {
      const slots = [];
      const now = new Date();
      const isToday = toISODate(date) === toISODate(now);
      const minimumTime = now.getTime() + 30 * 60 * 1000;

      for (let minutes = schedule.open; minutes <= schedule.close; minutes += 30) {
        const slotDate = new Date(
          date.getFullYear(),
          date.getMonth(),
          date.getDate(),
          Math.floor(minutes / 60),
          minutes % 60,
          0,
          0
        );

        if (isToday && slotDate.getTime() < minimumTime) continue;
        slots.push(formatMinutes(minutes));
      }

      return slots;
    };

    const renderSlots = (slots) => {
      timeSlots.replaceChildren();

      slots.forEach((time) => {
        const label = document.createElement("label");
        label.className = "time-slot";

        const input = document.createElement("input");
        input.type = "radio";
        input.name = "time";
        input.value = time;
        input.id = `time-${time.replace(":", "")}`;

        const visual = document.createElement("span");
        visual.textContent = time;

        label.append(input, visual);
        timeSlots.appendChild(label);

        input.addEventListener("change", () => clearError(timeFieldset, timeError));
      });
    };

    const updateDate = () => {
      clearError(dateInput, dateError);
      clearError(timeFieldset, timeError);
      timeSlots.replaceChildren();

      if (!dateInput.value) {
        datePreviewText.textContent = "Escolha uma data";
        timeHint.textContent = "Escolha uma data para ver os horários disponíveis.";
        return;
      }

      const context = getDateContext(dateInput.value);

      if (context.status !== "open") {
        datePreviewText.textContent = "Data indisponível";
        setError(dateInput, dateError, dateErrorMessage(context.status));
        timeHint.textContent = context.status === "closed"
          ? "Sem atendimento nesse dia."
          : "Escolha uma data válida para ver os horários.";
        return;
      }

      const formattedDate = capitalize(longDateFormatter.format(context.date));
      datePreviewText.textContent = formattedDate;

      const slots = getSlotsFor(context.date, context.schedule);
      if (!slots.length) {
        timeHint.textContent = "Não há mais horários disponíveis para este dia. Escolha outra data.";
        return;
      }

      timeHint.textContent = `Horários para ${formattedDate}. Escolha o seu.`;
      renderSlots(slots);
    };

    const clearAllErrors = () => {
      clearError(nameInput, nameError);
      clearError(phoneInput, phoneError);
      clearError(serviceSelect, serviceError);
      clearError(dateInput, dateError);
      clearError(timeFieldset, timeError);
    };

    const validateForm = () => {
      let firstInvalid = null;
      const focusFirst = (element) => {
        if (!firstInvalid && element) firstInvalid = element;
      };

      clearError(timeFieldset, timeError);

      const name = nameInput.value.trim();
      if (name.length < 2) {
        setError(nameInput, nameError, "Digite seu nome para continuar.");
        focusFirst(nameInput);
      } else {
        clearError(nameInput, nameError);
      }

      const phoneDigits = phoneInput.value.replace(/\D/g, "");
      if (phoneDigits.length < 10) {
        setError(
          phoneInput,
          phoneError,
          phoneDigits.length ? "Digite um WhatsApp válido com DDD." : "Informe seu WhatsApp com DDD."
        );
        focusFirst(phoneInput);
      } else {
        clearError(phoneInput, phoneError);
      }

      if (!serviceSelect.value) {
        setError(serviceSelect, serviceError, "Escolha o serviço que você quer agendar.");
        focusFirst(serviceSelect);
      } else {
        clearError(serviceSelect, serviceError);
      }

      let context = { status: "empty" };

      if (!dateInput.value) {
        setError(dateInput, dateError, "Escolha uma data para o atendimento.");
        focusFirst(dateInput);
      } else {
        context = getDateContext(dateInput.value);

        if (context.status !== "open") {
          setError(dateInput, dateError, dateErrorMessage(context.status));
          focusFirst(dateInput);
        } else {
          clearError(dateInput, dateError);
          const slots = getSlotsFor(context.date, context.schedule);
          const selectedTime = $('input[name="time"]:checked', form);

          if (!slots.length) {
            setError(dateInput, dateError, "Não há mais horários disponíveis para este dia. Escolha outra data.");
            focusFirst(dateInput);
          } else if (!selectedTime || !slots.includes(selectedTime.value)) {
            timeError.textContent = "Escolha um horário disponível.";
            timeFieldset.setAttribute("aria-invalid", "true");
            focusFirst($('input[name="time"]', form) || dateInput);
          } else {
            clearError(timeFieldset, timeError);
          }
        }
      }

      return validForm(firstInvalid, context);
    };

    const validForm = (firstInvalid, context) => ({
      valid: !firstInvalid,
      firstInvalid,
      context,
    });

    const buildSummaryRow = (label, value, wide = false) => {
      const row = document.createElement("div");
      if (wide) row.classList.add("is-wide");

      const term = document.createElement("dt");
      term.textContent = label;

      const description = document.createElement("dd");
      description.textContent = value;

      row.append(term, description);
      return row;
    };

    const showSuccess = (context) => {
      const selectedTime = $('input[name="time"]:checked', form);
      if (!selectedTime || context.status !== "open") return;

      const time = selectedTime.value;
      const service = serviceSelect.value;
      const duration = SERVICE_DURATIONS[service] || "";
      const barber = barberSelect && barberSelect.value ? barberSelect.value : "Sem preferência";
      const formattedDate = capitalize(longDateFormatter.format(context.date));
      const serviceLabel = duration ? `${service} · ${duration}` : service;

      summary.replaceChildren(
        buildSummaryRow("Nome", nameInput.value.trim(), true),
        buildSummaryRow("Serviço", serviceLabel, true),
        buildSummaryRow("Profissional", barber, true),
        buildSummaryRow("Data", formattedDate),
        buildSummaryRow("Horário", time)
      );

      const message = [
        "Olá! Gostaria de confirmar um agendamento na Norte Barbearia.",
        "",
        `Nome: ${nameInput.value.trim()}`,
        `Serviço: ${service}${duration ? ` (${duration})` : ""}`,
        `Profissional: ${barber}`,
        `Data: ${formattedDate}`,
        `Horário: ${time}`,
        "",
        "Pode confirmar, por favor?",
      ].join("\n");

      confirmLink.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

      form.hidden = true;
      if (formHead) formHead.hidden = true;
      success.hidden = false;

      success.focus({ preventScroll: true });
      success.scrollIntoView({ behavior: motionOK() ? "smooth" : "auto", block: "center" });
    };

    const resetFormView = () => {
      form.reset();
      success.hidden = true;
      form.hidden = false;
      if (formHead) formHead.hidden = false;

      clearAllErrors();
      timeSlots.replaceChildren();
      datePreviewText.textContent = "Escolha uma data";
      timeHint.textContent = "Escolha uma data para ver os horários disponíveis.";
      setDateLimits();

      nameInput.focus({ preventScroll: true });
      form.scrollIntoView({ behavior: motionOK() ? "smooth" : "auto", block: "center" });
    };

    setDateLimits();

    dateInput.addEventListener("focus", setDateLimits);
    dateInput.addEventListener("input", updateDate);
    dateInput.addEventListener("change", updateDate);

    phoneInput.addEventListener("input", () => {
      const formatted = formatPhone(phoneInput.value);
      if (phoneInput.value !== formatted) phoneInput.value = formatted;
      clearError(phoneInput, phoneError);
    });

    nameInput.addEventListener("input", () => clearError(nameInput, nameError));
    serviceSelect.addEventListener("change", () => clearError(serviceSelect, serviceError));
    if (barberSelect) barberSelect.addEventListener("change", () => clearError(barberSelect, null));

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const result = validateForm();
      if (!result.valid) {
        if (result.firstInvalid && typeof result.firstInvalid.focus === "function") {
          result.firstInvalid.focus();
        }
        return;
      }
      showSuccess(result.context);
    });

    if (resetButton) resetButton.addEventListener("click", resetFormView);
  }

  /* --------------------------------------------------------------------- */
  /* Galeria / lightbox                                                     */
  /* --------------------------------------------------------------------- */
  function initGallery() {
    const items = $$("[data-gallery]");
    const lightbox = $("#lightbox");
    if (!items.length || !lightbox) return;

    const image = $("#lightbox-image");
    const caption = $("#lightbox-caption");
    const counter = $("[data-lightbox-count]", lightbox);
    const status = $("[data-lightbox-status]", lightbox);
    const closeButton = $("[data-lightbox-close]", lightbox);
    const prevButton = $("[data-lightbox-prev]", lightbox);
    const nextButton = $("[data-lightbox-next]", lightbox);

    if (!image || !caption) return;

    const gallery = items.map((item) => {
      const img = $("img", item);
      return {
        source: item.getAttribute("href") || (img ? img.getAttribute("src") : ""),
        alt: img ? img.getAttribute("alt") || "" : "",
        caption: item.dataset.galleryCaption || "",
      };
    });

    let current = 0;
    let lastFocused = null;

    const render = (index) => {
      current = (index + gallery.length) % gallery.length;
      const entry = gallery[current];

      image.src = entry.source;
      image.alt = entry.alt;
      caption.textContent = entry.caption;

      if (counter) {
        counter.textContent = `${String(current + 1).padStart(2, "0")} / ${String(gallery.length).padStart(2, "0")}`;
      }

      if (status) {
        status.textContent = `Imagem ${current + 1} de ${gallery.length}: ${entry.caption}.`;
      }
    };

    const open = (index, opener) => {
      lastFocused = opener || document.activeElement;
      render(index);

      if (typeof lightbox.showModal === "function") {
        if (!lightbox.open) lightbox.showModal();
      } else {
        lightbox.setAttribute("open", "");
      }

      root.classList.add("lightbox-open");
      window.requestAnimationFrame(() => {
        if (closeButton) closeButton.focus();
      });
    };

    const close = () => {
      if (typeof lightbox.close === "function" && lightbox.open) {
        lightbox.close();
      } else {
        lightbox.removeAttribute("open");
        root.classList.remove("lightbox-open");
        if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
      }
    };

    const handleClosed = () => {
      root.classList.remove("lightbox-open");
    };

    items.forEach((item, index) => {
      item.addEventListener("click", (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        open(index, item);
      });
    });

    if (closeButton) closeButton.addEventListener("click", close);
    if (prevButton) prevButton.addEventListener("click", () => render(current - 1));
    if (nextButton) nextButton.addEventListener("click", () => render(current + 1));

    lightbox.addEventListener("close", handleClosed);

    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) close();
    });

    lightbox.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        render(current - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        render(current + 1);
      }
    });
  }

  /* --------------------------------------------------------------------- */
  /* FAQ: garante apenas uma resposta aberta por vez                        */
  /* --------------------------------------------------------------------- */
  function initFaq() {
    const accordion = $(".accordion");
    if (!accordion) return;

    const items = $$(".accordion__item", accordion);

    items.forEach((item) => {
      item.addEventListener("toggle", () => {
        if (!item.open) return;
        items.forEach((other) => {
          if (other !== item && other.open) other.open = false;
        });
      });
    });
  }

  /* --------------------------------------------------------------------- */
  /* Inicialização                                                          */
  /* --------------------------------------------------------------------- */
  const modules = [
    initHeader,
    initYear,
    initScrollSpy,
    initReveal,
    initPrefill,
    initFloatingCta,
    initReviews,
    initBooking,
    initGallery,
    initFaq,
  ];

  modules.forEach((initialize) => {
    try {
      initialize();
    } catch (error) {
      // Um recurso com problema não deve derrubar os demais.
      console.error("[Norte] Falha ao inicializar uma interação:", error);
    }
  });
})();
