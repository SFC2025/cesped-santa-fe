/* ============================================================
   Césped Santa Fe | Calculadora de superficie
   JavaScript Vanilla, independiente del script principal.
   ============================================================ */

(() => {
  "use strict";

  const root = document.getElementById("calculadora");
  if (!root) return;

  const editor = root.querySelector("[data-calc-editor]");
  const sectorList = root.querySelector("[data-calc-sectors]");
  const addButton = root.querySelector("[data-calc-add]");
  const template = root.querySelector("#rv-calc-sector-template");
  const diagram = root.querySelector("[data-calc-diagram]");
  const plot = root.querySelector("[data-calc-plot]");
  const plotValue = root.querySelector("[data-calc-plot-value]");
  const lengthLabel = root.querySelector("[data-calc-width-label]");
  const widthLabel = root.querySelector("[data-calc-height-label]");
  const activeLabel = root.querySelector("[data-calc-active]");
  const totalOutput = root.querySelector("[data-calc-total]");
  const countOutput = root.querySelector("[data-calc-count]");
  const contactLink = root.querySelector("[data-calc-contact]");
  const disclaimer = root.querySelector(".rv-calc__disclaimer");

  if (
    !editor ||
    !sectorList ||
    !addButton ||
    !template ||
    !diagram ||
    !plot ||
    !plotValue ||
    !lengthLabel ||
    !widthLabel ||
    !activeLabel ||
    !totalOutput ||
    !countOutput ||
    !contactLink ||
    !disclaimer
  ) {
    return;
  }

  const format = new Intl.NumberFormat("es-AR", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  });

  const motionReduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  const MIN_METERS = 0.1;
  const MAX_METERS = 1000;

  let nextId = 1;
  let activeSector = null;
  let previousTotal = 0;
  let totalAnimation = null;
  let resizeFrame = 0;

  /* ---------- Validación de medidas ---------- */

  function parseMeasure(rawValue) {
    const raw = String(rawValue).trim();

    if (!raw) {
      return { value: null, invalid: false };
    }

    if (!/^(?:\d+(?:[.,]\d{1,2})?|[.,]\d{1,2})$/.test(raw)) {
      return { value: null, invalid: true };
    }

    const value = Number(raw.replace(",", "."));

    if (!Number.isFinite(value) || value < MIN_METERS || value > MAX_METERS) {
      return { value: null, invalid: true };
    }

    return { value, invalid: false };
  }

  /* ---------- Cálculo de superficies ---------- */

  function areaCents(length, width) {
    const lengthCm = Math.round(length * 100);
    const widthCm = Math.round(width * 100);

    return Math.round((lengthCm * widthCm) / 100);
  }

  function formatArea(cents) {
    return `${format.format(cents / 100)} m²`;
  }

  function sectorRows() {
    return Array.from(sectorList.querySelectorAll("[data-calc-sector]"));
  }

  function readSector(row) {
    const lengthInput = row.querySelector("[data-calc-length]");
    const widthInput = row.querySelector("[data-calc-width]");

    const length = parseMeasure(lengthInput.value);
    const width = parseMeasure(widthInput.value);

    const valid = length.value !== null && width.value !== null;

    return {
      row,
      lengthInput,
      widthInput,
      length,
      width,
      valid,
      area: valid ? areaCents(length.value, width.value) : 0,
    };
  }

  /* ---------- Actualización de sectores ---------- */

  function updateSector(state, index, rowCount) {
    const { row, lengthInput, widthInput, length, width, valid, area } = state;

    const name = `Sector ${index + 1}`;

    const nameEl = row.querySelector("[data-calc-sector-name]");
    const removeButton = row.querySelector("[data-calc-remove]");
    const error = row.querySelector("[data-calc-error]");

    nameEl.textContent = name;

    row.classList.toggle("is-active", row === activeSector);

    row.querySelector("[data-calc-sector-area]").textContent = valid
      ? formatArea(area)
      : "— m²";

    removeButton.hidden = rowCount <= 1;

    removeButton.setAttribute("aria-label", `Quitar ${name.toLowerCase()}`);

    lengthInput.setAttribute("aria-invalid", String(length.invalid));

    widthInput.setAttribute("aria-invalid", String(width.invalid));

    error.hidden = !(length.invalid || width.invalid);

    if (length.invalid) {
      lengthInput.setAttribute("aria-describedby", error.id);
    } else {
      lengthInput.removeAttribute("aria-describedby");
    }

    if (width.invalid) {
      widthInput.setAttribute("aria-describedby", error.id);
    } else {
      widthInput.removeAttribute("aria-describedby");
    }
  }

  /* ---------- Representación gráfica ---------- */

  function setPlotSize(state) {
    plot.classList.toggle("tiene-medidas", Boolean(state?.valid));

    if (!state || !state.valid) {
      const emptyWidth = Math.max(94, Math.min(220, diagram.clientWidth - 70));

      plot.style.setProperty("--plot-w", `${emptyWidth}px`);

      plot.style.setProperty("--plot-h", "110px");

      plot.classList.toggle("is-narrow", emptyWidth < 138);

      return;
    }

    const availableWidth = Math.max(54, diagram.clientWidth - 68);

    const availableHeight = Math.max(48, diagram.clientHeight - 64);

    const ratio = state.length.value / state.width.value;

    let width = availableWidth;
    let height = width / ratio;

    if (height > availableHeight) {
      height = availableHeight;
      width = height * ratio;
    }

    width = Math.min(availableWidth, Math.max(54, width));

    height = Math.min(availableHeight, Math.max(42, height));

    plot.style.setProperty("--plot-w", `${Math.round(width)}px`);

    plot.style.setProperty("--plot-h", `${Math.round(height)}px`);

    plot.classList.toggle("is-narrow", width < 128 || height < 47);
  }

  function renderPreview(states) {
    const index = Math.max(
      0,
      states.findIndex(({ row }) => row === activeSector),
    );

    const state = states[index];

    activeLabel.textContent = `Sector ${index + 1}`;

    lengthLabel.textContent =
      state?.length.value != null
        ? `${format.format(state.length.value)} m`
        : "Largo";

    widthLabel.textContent =
      state?.width.value != null
        ? `${format.format(state.width.value)} m`
        : "Ancho";

    plotValue.textContent = state?.valid
      ? formatArea(state.area)
      : "Ingresá las medidas";

    setPlotSize(state);
  }

  /* ---------- Solicitud por WhatsApp ---------- */

  function setContact(states, total) {
    const valid =
      states.length > 0 && states.every((state) => state.valid) && total > 0;

    contactLink.setAttribute("aria-disabled", String(!valid));
    contactLink.disabled = !valid;
    if (!valid) {
      delete contactLink.dataset.url;
      disclaimer.textContent =
        "Completá el largo y el ancho de cada sector para solicitar tu presupuesto.";

      return;
    }

    const details = states.map(
      (state, index) =>
        `Sector ${index + 1}: ${format.format(
          state.length.value,
        )} m × ${format.format(
          state.width.value,
        )} m (${formatArea(state.area)})`,
    );

    const message = [
      "¡Hola! Vi su página web y me gustaría solicitar un presupuesto para la colocación de césped brasilero.",
      "",
      "Estas son las medidas aproximadas de mi jardín:",
      ...details,
      "",
      `Superficie total: ${formatArea(total)}.`,
    ].join("\n");

    const siteContact = document.querySelector("a[data-whatsapp][href]");

    const url = new URL(siteContact?.href || "https://wa.me/5493425439767");

    url.searchParams.set("text", message);

    contactLink.dataset.url = url.toString();

    disclaimer.textContent =
      "El presupuesto final depende de las características del terreno.";
  }

  /* ---------- Renderizado de resultados ---------- */

  function render({ animate = true } = {}) {
    const rows = sectorRows();
    const states = rows.map(readSector);

    states.forEach((state, index) => updateSector(state, index, rows.length));

    const total = states.reduce((sum, state) => sum + state.area, 0);

    const completed = states.filter((state) => state.valid).length;

    const denominator = rows.length;
    const sectorWord = denominator === 1 ? "sector" : "sectores";

    /* Progreso de sectores completados */

    root.style.setProperty(
      "--calc-progreso",
      denominator > 0 ? completed / denominator : 0,
    );

    const totalText = formatArea(total);

    if (totalOutput.textContent !== totalText) {
      totalOutput.textContent = totalText;
    }

    countOutput.textContent =
      completed === denominator
        ? `${denominator} ${sectorWord}`
        : `${completed} de ${denominator} ${sectorWord}`;

    if (
      total !== previousTotal &&
      animate &&
      !motionReduced.matches &&
      typeof totalOutput.animate === "function"
    ) {
      totalAnimation?.cancel();

      totalAnimation = totalOutput.animate(
        [
          {
            opacity: 0.65,
            transform: "translateY(3px)",
          },
          {
            opacity: 1,
            transform: "translateY(0)",
          },
        ],
        {
          duration: 260,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        },
      );
    }

    previousTotal = total;

    renderPreview(states);
    setContact(states, total);
  }

  /* ---------- Agregar sectores ---------- */

  function addSector({ focus = true } = {}) {
    const fragment = template.content.cloneNode(true);

    const row = fragment.querySelector("[data-calc-sector]");

    const id = nextId++;

    const title = row.querySelector("[data-calc-sector-name]");

    const error = row.querySelector("[data-calc-error]");

    const lengthInput = row.querySelector("[data-calc-length]");

    title.id = `rv-calc-sector-title-${id}`;
    error.id = `rv-calc-sector-error-${id}`;

    row.setAttribute("aria-labelledby", title.id);

    sectorList.appendChild(fragment);

    activeSector = row;

    render({ animate: false });

    if (focus) {
      lengthInput.focus();

      if (!motionReduced.matches && typeof row.animate === "function") {
        row.animate(
          [
            {
              opacity: 0,
              transform: "translateY(-12px) scale(0.98)",
            },
            {
              opacity: 1,
              transform: "translateY(0) scale(1)",
            },
          ],
          {
            duration: 350,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          },
        );
      }
    }
  }

  /* ---------- Eliminar sectores ---------- */

  /* ---------- Eliminar sectores con transición ---------- */

  function removeSector(row) {
    const rows = sectorRows();

    if (rows.length <= 1) return;

    const index = rows.indexOf(row);

    if (index < 0) return;

    const next = rows[index + 1] || rows[index - 1];

    const animar = !motionReduced.matches && typeof row.animate === "function";

    const origen = sectorList.getBoundingClientRect().top;

    const posiciones = animar
      ? new Map(
          rows.map((sector) => [
            sector,
            sector.getBoundingClientRect().top - origen,
          ]),
        )
      : null;

    row.remove();

    if (activeSector === row) {
      activeSector = next;
    }

    render();

    next.querySelector("[data-calc-length]").focus();

    /* Desplazamiento suave de los sectores restantes */

    if (posiciones) {
      const nuevoOrigen = sectorList.getBoundingClientRect().top;

      sectorRows().forEach((sector) => {
        const posicionNueva = sector.getBoundingClientRect().top - nuevoOrigen;

        const distancia = posiciones.get(sector) - posicionNueva;

        if (Math.abs(distancia) < 1) return;

        sector.animate(
          [
            { transform: `translateY(${distancia}px)` },
            { transform: "translateY(0)" },
          ],
          {
            duration: 300,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          },
        );
      });
    }
  }
  /* ---------- Eventos de interacción ---------- */

  sectorList.addEventListener("input", (event) => {
    if (!event.target.matches("[data-calc-length], [data-calc-width]")) {
      return;
    }

    activeSector = event.target.closest("[data-calc-sector]");

    render();
  });

  sectorList.addEventListener("focusin", (event) => {
    const row = event.target.closest("[data-calc-sector]");

    if (row && activeSector !== row) {
      activeSector = row;

      render({ animate: false });
    }
  });

  sectorList.addEventListener("click", (event) => {
    const removeButton = event.target.closest("[data-calc-remove]");

    if (removeButton) {
      removeSector(removeButton.closest("[data-calc-sector]"));

      return;
    }

    const row = event.target.closest("[data-calc-sector]");

    if (row && activeSector !== row) {
      activeSector = row;

      render({ animate: false });
    }
  });

  addButton.addEventListener("click", () => {
    addSector();
  });

  /* Solicitar presupuesto por WhatsApp */

  contactLink.addEventListener("click", () => {
    if (contactLink.disabled || !contactLink.dataset.url) {
      return;
    }

    window.open(contactLink.dataset.url, "_blank", "noopener,noreferrer");
  });

  /* ---------- Adaptación responsive ---------- */

  function refreshPlot() {
    cancelAnimationFrame(resizeFrame);

    resizeFrame = requestAnimationFrame(() => {
      renderPreview(sectorRows().map(readSector));
    });
  }

  /* ---------- Inicialización ---------- */

  editor.hidden = false;

  addSector({ focus: false });

  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(refreshPlot);

    observer.observe(diagram);
  } else {
    window.addEventListener("resize", refreshPlot, {
      passive: true,
    });
  }
})();
