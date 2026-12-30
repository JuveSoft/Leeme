(() => {
  "use strict";
  const $ = (s) => document.querySelector(s),
    lista = $("#catalogo"),
    busca = $("#buscar"),
    cat = $("#categoria"),
    dialog = $("#detalle");
  let libros = [],
    filtrados = [],
    mostrados = 0,
    ultimoY = 0;
  const lote = 20;
  const moneda = (n) =>
    new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency: "ARS",
      maximumFractionDigits: 0,
    }).format(Number(n) || 0);
  const limpiar = (s) => String(s ?? "");
  const foto = (l) => l.imagen || "";
  function tarjeta(l) {
    const b = document.createElement("button");
    b.className =
      "tarjeta" + (l.disponibilidad === "vendido" ? " agotado" : "");
    const f = document.createElement("div");
    f.className = "foto";
    if (foto(l)) {
      const im = document.createElement("img");
      im.src = foto(l);
      im.alt = "Tapa de " + l.titulo;
      im.loading = "lazy";
      f.append(im);
    }
    const info = document.createElement("div");
    info.className = "info";
    const title = document.createElement("strong");
    title.textContent = l.titulo;
    const autor = document.createElement("small");
    autor.textContent = l.autor || l.categoria || "";
    const estado = document.createElement("small");
    estado.textContent = [
      l.estado,
      l.disponibilidad === "vendido"
        ? "Vendido"
        : l.disponibilidad === "reservado"
          ? "Reservado"
          : "Buen estado",
    ]
      .filter(Boolean)
      .join(" · ");
    const precio = document.createElement("span");
    precio.className = "precio";
    precio.textContent = moneda(l.precio);
    info.append(title, autor, estado, precio);
    b.append(f, info);
    b.onclick = () => abrir(l);
    return b;
  }
  function mas() {
    const items = filtrados.slice(mostrados, mostrados + lote);
    items.forEach((l) => lista.append(tarjeta(l)));
    mostrados += items.length;
  }
  function filtrar() {
    const q = busca.value.toLocaleLowerCase("es").trim();
    filtrados = libros.filter(
      (l) =>
        (!cat.value || l.categoria === cat.value) &&
        [l.titulo, l.autor, l.categoria, l.descripcion, l.cdu]
          .join(" ")
          .toLocaleLowerCase("es")
          .includes(q),
    );
    lista.replaceChildren();
    mostrados = 0;
    $("#contador").textContent = filtrados.length + " libros encontrados";
    mas();
  }
  function abrir(l) {
    const c = $("#detalle-contenido");
    c.replaceChildren();
    if (foto(l)) {
      const img = document.createElement("img");
      img.src = foto(l);
      img.alt = "Tapa de " + l.titulo;
      c.append(img);
    }
    const h = document.createElement("h2");
    h.textContent = l.titulo;
    const p = document.createElement("p");
    p.textContent = [
      l.autor,
      l.categoria,
      l.estado,
      l.cdu ? "CDU " + l.cdu : "",
    ]
      .filter(Boolean)
      .join(" · ");
    const d = document.createElement("p");
    d.textContent = l.descripcion || "Sin descripción";
    const pr = document.createElement("h3");
    pr.textContent = moneda(l.precio);
    c.append(h, p, d, pr);
    if (l.disponibilidad !== "vendido") {
      const a = document.createElement("a");
      a.className = "accion";
      a.href =
        "https://wa.me/5492235405172?text=" +
        encodeURIComponent(
          "Hola, me interesa el libro " +
            l.titulo +
            " (" +
            l.id +
            "). ¿Está disponible para retirar?",
        );
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = "Consultar por WhatsApp";
      c.append(a);
    } else {
      const s = document.createElement("p");
      s.textContent = "Vendido";
      c.append(s);
    }
    dialog.showModal();
  }
  $("#cerrar").onclick = () => dialog.close();
  dialog.onclick = (e) => {
    if (e.target === dialog) dialog.close();
  };
  busca.oninput = filtrar;
  cat.onchange = filtrar;
  new IntersectionObserver(
    (e) => {
      if (e[0].isIntersecting) mas();
    },
    { rootMargin: "500px" },
  ).observe($("#centinela"));
  window.addEventListener(
    "scroll",
    () => {
      const y = window.scrollY;
      $("#cabecera").classList.toggle(
        "oculto",
        y > 160 && y > ultimoY + 4 && document.activeElement !== busca,
      );
      $("#arriba").classList.toggle("visible", y > 400 && !dialog.open);
      ultimoY = y;
    },
    { passive: true },
  );
  $("#arriba").onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });
  fetch("datos/libros.json?" + Date.now())
    .then((r) => {
      if (!r.ok) throw Error("No se pudieron leer los libros");
      return r.json();
    })
    .then((a) => {
      libros = Array.isArray(a) ? a : [];
      [...new Set(libros.map((x) => x.categoria).filter(Boolean))]
        .sort()
        .forEach((x) => {
          const o = document.createElement("option");
          o.value = x;
          o.textContent = x;
          cat.append(o);
        });
      filtrar();
    })
    .catch((e) => ($("#contador").textContent = e.message));
})();
