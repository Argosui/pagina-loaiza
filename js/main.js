/* =========================================================
   LOAIZA · Estratega Hotelero — comportamiento del sitio
   ========================================================= */

/* Número de WhatsApp con código de país, solo dígitos (+52 1 669 253 4791). */
const WHATSAPP_NUMERO = "5216692534791";

/* URL del perfil de LinkedIn. */
const LINKEDIN_URL = "https://www.linkedin.com/in/alejandro-loaiza/";

const MENSAJES_WA = {
  general: "Hola Sr. Loaiza, quiero agendar una conversación.",
  consultoria: "Hola Sr. Loaiza, me interesa hablar de una consultoría.",
  servicio1: "Hola Sr. Loaiza, quiero cotizar el servicio El Costo Oculto.",
  servicio2: "Hola Sr. Loaiza, quiero cotizar el servicio Análisis de Ingresos y Rentabilidad.",
  servicio3: "Hola Sr. Loaiza, quiero cotizar el servicio Diagnóstico del Ciclo Completo.",
  formacion: "Hola Sr. Loaiza, me interesa la formación de directivos.",
  conferencias: "Hola Sr. Loaiza, quiero solicitar una propuesta para mi evento."
};

document.addEventListener("DOMContentLoaded", () => {
  // Enlaces de WhatsApp: <a data-wa="consultoria">
  document.querySelectorAll("[data-wa]").forEach((a) => {
    const texto = MENSAJES_WA[a.dataset.wa] || MENSAJES_WA.general;
    a.href = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`;
    a.target = "_blank";
    a.rel = "noopener";
  });

  document.querySelectorAll("[data-linkedin]").forEach((a) => {
    a.href = LINKEDIN_URL;
    a.target = "_blank";
    a.rel = "noopener";
  });

  document.querySelectorAll("[data-wa-numero]").forEach((el) => {
    if (WHATSAPP_NUMERO) el.textContent = "+" + WHATSAPP_NUMERO;
  });

  // Header: se esconde al bajar y reaparece al subir
  const header = document.querySelector(".header");
  let yPrevia = window.scrollY;
  const alScroll = () => {
    const y = Math.max(window.scrollY, 0);
    const delta = y - yPrevia;
    if (Math.abs(delta) < 6) return; // ignora micro-movimientos
    const bajando = delta > 0 && y > header.offsetHeight;
    header.classList.toggle("escondido", bajando);
    yPrevia = y;
  };
  window.addEventListener("scroll", alScroll, { passive: true });
  // Si el foco del teclado entra al header, se muestra
  header.addEventListener("focusin", () => header.classList.remove("escondido"));

  // Menú móvil
  const toggle = document.querySelector(".menu-toggle");
  toggle.addEventListener("click", () => {
    const abierto = document.body.classList.toggle("menu-abierto");
    toggle.setAttribute("aria-expanded", abierto);
    document.body.style.overflow = abierto ? "hidden" : "";
  });
  document.querySelectorAll(".nav a").forEach((a) =>
    a.addEventListener("click", () => {
      document.body.classList.remove("menu-abierto");
      document.body.style.overflow = "";
    })
  );

  // Revelado al entrar en pantalla
  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("visible");
        if (e.target.matches("[data-contar]")) contar(e.target);
        observador.unobserve(e.target);
      });
    },
    { threshold: 0.18, rootMargin: "0px 0px -40px 0px" }
  );
  document.querySelectorAll(".revelar, [data-contar]").forEach((el) => observador.observe(el));

  // Contador animado para las cifras
  function contar(el) {
    const fin = parseInt(el.dataset.contar, 10);
    const salida = el.querySelector(".valor");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      salida.textContent = fin;
      return;
    }
    const duracion = 1600;
    const inicio = performance.now();
    const paso = (t) => {
      const p = Math.min((t - inicio) / duracion, 1);
      salida.textContent = Math.round(fin * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }

  // Carrusel de fotos (Sobre mí): avanza solo cada 3.5 s, con flechas y puntos.
  // Muestra 3 fotos por vista en escritorio y 1 en móvil (lo define el CSS).
  // Es infinito: se clona el juego de fotos antes y después, y al terminar cada
  // transición se salta sin animación a la foto real equivalente.
  const carrusel = document.querySelector(".carrusel-fotos");
  if (carrusel) {
    const pista = carrusel.querySelector(".carrusel-pista");
    const slides = [...pista.children];
    const n = slides.length;
    const clonar = (s) => { const c = s.cloneNode(true); c.setAttribute("aria-hidden", "true"); return c; };
    pista.prepend(...slides.map(clonar));
    pista.append(...slides.map(clonar));
    const todas = [...pista.children];
    const contPuntos = document.querySelector(".carrusel-puntos");
    const sinMovimiento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let pos = 0; // índice de la primera foto visible dentro del juego real (0..n-1)
    let temporizador;
    const porVista = () => Math.max(1, Math.round(pista.clientWidth / slides[0].getBoundingClientRect().width));
    const paginas = () => Math.ceil(n / porVista());

    const pintarPuntos = () => {
      contPuntos.innerHTML = "";
      for (let i = 0; i < paginas(); i++) {
        const b = document.createElement("button");
        b.type = "button";
        b.setAttribute("aria-label", `Ir al grupo de fotos ${i + 1}`);
        b.addEventListener("click", () => { mover(i * porVista()); reiniciar(); });
        contPuntos.appendChild(b);
      }
    };
    const pintar = (animar) => {
      pista.style.transition = animar ? "" : "none";
      pista.style.transform = `translateX(${-todas[n + pos].offsetLeft}px)`;
      if (!animar) void pista.offsetWidth; // aplica el salto antes de reactivar la transición
      const pagina = Math.min(Math.floor((((pos % n) + n) % n) / porVista()), paginas() - 1);
      [...contPuntos.children].forEach((p, j) => p.setAttribute("aria-current", j === pagina));
    };
    const normalizar = () => {
      if (pos >= 0 && pos < n) return;
      pos = ((pos % n) + n) % n;
      pintar(false);
    };
    const mover = (nuevo) => {
      normalizar();
      pos = nuevo;
      pintar(true);
      if (sinMovimiento()) normalizar();
    };
    pista.addEventListener("transitionend", (e) => { if (e.target === pista) normalizar(); });
    const reiniciar = () => {
      clearInterval(temporizador);
      if (sinMovimiento()) return;
      temporizador = setInterval(() => mover(pos + porVista()), 3500);
    };

    carrusel.querySelector(".anterior").addEventListener("click", () => { mover(pos - porVista()); reiniciar(); });
    carrusel.querySelector(".siguiente").addEventListener("click", () => { mover(pos + porVista()); reiniciar(); });
    carrusel.addEventListener("mouseenter", () => clearInterval(temporizador));
    carrusel.addEventListener("mouseleave", reiniciar);

    // Deslizar con el dedo en móvil
    let x0 = null;
    pista.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    pista.addEventListener("touchend", (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) { mover(pos + (dx < 0 ? 1 : -1) * porVista()); reiniciar(); }
      x0 = null;
    });

    let ancho = window.innerWidth;
    window.addEventListener("resize", () => {
      if (window.innerWidth === ancho) return;
      ancho = window.innerWidth;
      pintarPuntos();
      normalizar();
      pintar(false);
    });

    pintarPuntos();
    pintar(false);
    reiniciar();
  }

  // Subnavegación de Servicios: resalta la sección visible
  const subnav = document.querySelectorAll(".subnav a");
  if (subnav.length) {
    const secciones = [...subnav].map((a) => document.querySelector(a.getAttribute("href")));
    const marcar = () => {
      const y = window.scrollY + 200;
      let activa = 0;
      secciones.forEach((s, i) => { if (s.offsetTop <= y) activa = i; });
      subnav.forEach((a, i) => a.classList.toggle("activo", i === activa));
    };
    marcar();
    window.addEventListener("scroll", marcar, { passive: true });
  }

  // Formulario "Conversemos": valida y muestra el mensaje de gracias en lugar del formulario
  const form = document.querySelector("[data-form-contacto]");
  if (form) {
    const aviso = form.querySelector(".form-error:not(.form-error-envio)");
    const avisoEnvio = form.querySelector(".form-error-envio");
    const boton = form.querySelector("button[type=submit]");
    const gracias = document.querySelector(".form-gracias");
    let enviando = false;
    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      if (enviando) return;
      avisoEnvio.hidden = true;
      let valido = true;
      form.querySelectorAll("input:not([type=hidden]):not(.botcheck), textarea, select").forEach((campo) => {
        if (campo.matches("input:not([type=checkbox]), textarea")) campo.value = campo.value.trim();
        const ok = campo.checkValidity();
        campo.setAttribute("aria-invalid", ok ? "false" : "true");
        if (!ok && valido) { campo.focus(); valido = false; }
      });
      aviso.hidden = valido;
      if (!valido) return;

      const d = new FormData(form);
      const valor = (k) => (d.get(k) || "").toString().trim();
      const nombre = valor("nombre");
      const hotel = valor("hotel");
      const pais = valor("pais");
      const servicio = valor("servicio");
      const telefono = valor("telefono");
      const habitaciones = valor("habitaciones");
      const inicio = valor("inicio");
      const digitos = telefono.replace(/\D/g, "");
      const fecha = new Date().toLocaleString("es-MX", { dateStyle: "long", timeStyle: "short" });

      const resumen =
        `${nombre} (${valor("cargo")}) de ${hotel}, ${pais}` +
        (habitaciones ? `, un hotel de ${habitaciones} habitaciones,` : "") +
        ` quiere saber más sobre «${servicio}»` +
        (inicio ? ` y quiere empezar: ${inicio.toLowerCase()}.` : ".");

      const datos = {
        access_key: d.get("access_key"),
        botcheck: d.get("botcheck") ? true : "",
        subject: `Nueva solicitud: ${servicio} · ${hotel} (${pais})`,
        from_name: "Página web · Loaiza Estratega Hotelero",
        replyto: valor("correo"),
        "📌 Resumen": resumen,
        "💬 Lo que le preocupa": valor("mensaje"),
        "👤 Nombre": nombre,
        "🧑‍💼 Cargo": valor("cargo"),
        "✉️ Correo (responde a este correo para contestarle)": valor("correo"),
      };
      if (telefono) datos["📱 Teléfono / WhatsApp"] = digitos.length >= 8 ? `${telefono} · https://wa.me/${digitos}` : telefono;
      datos["🏨 Hotel / empresa"] = hotel;
      datos["🌎 País o región"] = pais;
      if (habitaciones) datos["🛏️ Habitaciones"] = habitaciones;
      datos["🎯 Servicio de interés"] = servicio;
      if (inicio) datos["🗓️ Cuándo quiere empezar"] = inicio;
      datos["🕒 Recibido"] = fecha;

      enviando = true;
      const textoBoton = boton.textContent;
      boton.disabled = true;
      boton.textContent = "Enviando…";
      try {
        const res = await fetch(form.action, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(datos),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json.success) throw new Error(json.message || res.status);
      } catch (err) {
        avisoEnvio.hidden = false;
        return;
      } finally {
        enviando = false;
        boton.disabled = false;
        boton.textContent = textoBoton;
      }

      form.reset();
      form.hidden = true;
      gracias.hidden = false;
      gracias.focus({ preventScroll: true });
      gracias.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  const anio = document.querySelector("[data-anio]");
  if (anio) anio.textContent = new Date().getFullYear();
});
