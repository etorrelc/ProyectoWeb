"use strict";

const porId = id => document.getElementById(id);
const filtros = porId("filtros");
const lista = porId("productos");
const productos = Array.from(lista.querySelectorAll("article"), tarjeta => {
    const boton = tarjeta.querySelector('[data-bs-toggle="modal"]');
    const ficha = document.querySelector(boton.dataset.bsTarget);
    return {
        id: tarjeta.id,
        columna: tarjeta.parentElement,
        nombre: tarjeta.querySelector("h2").textContent,
        tecnologia: tarjeta.querySelector(".badge").textContent,
        pulgadas: parseInt(tarjeta.querySelector(".card-text").textContent, 10),
        codigo: ficha.querySelector("dd").textContent,
        favorito: tarjeta.querySelector(".guardar"),
        comparar: tarjeta.querySelector(".comparar")
    };
});

const clave = "catalogo-televisores:favoritos";
let favoritos = new Set();
try {
    const guardados = JSON.parse(localStorage.getItem(clave) || "[]");
    if (Array.isArray(guardados)) favoritos = new Set(guardados);
} catch {
    // Si el navegador restringe el almacenamiento, se usa la memoria de esta página.
}

function actualizarCatalogo() {
    const consulta = porId("buscar").value.trim().toLowerCase();
    const tecnologia = porId("tecnologia").value;
    const pulgadas = porId("pulgadas").value;
    const soloFavoritos = porId("solo-favoritos").checked;
    const orden = porId("orden").value;
    const ordenados = productos.slice();
    if (orden === "nombre") ordenados.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    if (orden === "mayor") ordenados.sort((a, b) => b.pulgadas - a.pulgadas);
    if (orden === "menor") ordenados.sort((a, b) => a.pulgadas - b.pulgadas);

    let total = 0;
    for (const [indice, tv] of ordenados.entries()) {
        const texto = [tv.nombre, tv.codigo, tv.tecnologia].join(" ").toLowerCase();
        const visible = texto.includes(consulta)
            && (!tecnologia || tv.tecnologia === tecnologia)
            && (!pulgadas || tv.pulgadas === Number(pulgadas))
            && (!soloFavoritos || favoritos.has(tv.id));
        tv.columna.hidden = !visible;
        if (lista.children[indice] !== tv.columna) {
            lista.insertBefore(tv.columna, lista.children[indice]);
        }
        if (visible) total++;
        const guardado = favoritos.has(tv.id);
        tv.favorito.setAttribute("aria-pressed", String(guardado));
        tv.favorito.textContent = guardado ? "★ Favorito" : "☆ Favorito";
    }
    porId("resultado").textContent = total
        ? String(total) + " de " + productos.length + " televisores"
        : "Sin coincidencias. Prueba otra búsqueda o limpia los filtros.";
}

function actualizarComparacion() {
    const seleccion = productos.filter(tv => tv.comparar.checked);
    const panel = porId("comparacion");
    panel.hidden = seleccion.length === 0;
    porId("aviso-comparacion").textContent = seleccion.length === 1
        ? "Selecciona otro televisor para comparar." : "";
    const tabla = panel.querySelector("table");
    tabla.hidden = seleccion.length < 2;
    const cuerpo = tabla.querySelector("tbody");
    cuerpo.replaceChildren();
    for (const tv of seleccion) {
        const fila = cuerpo.insertRow();
        for (const valor of [tv.nombre, tv.tecnologia, tv.pulgadas + " pulgadas", tv.codigo]) {
            fila.insertCell().textContent = valor;
        }
    }
}

for (const tv of productos) {
    tv.favorito.addEventListener("click", () => {
        if (favoritos.has(tv.id)) favoritos.delete(tv.id);
        else favoritos.add(tv.id);
        try {
            localStorage.setItem(clave, JSON.stringify([...favoritos]));
        } catch {
            porId("aviso-guardado").textContent = "Favoritos guardados solo durante esta visita.";
        }
        actualizarCatalogo();
    });
    tv.comparar.addEventListener("change", actualizarComparacion);
}

filtros.addEventListener("input", actualizarCatalogo);
filtros.addEventListener("submit", evento => evento.preventDefault());
porId("limpiar").addEventListener("click", () => {
    filtros.reset();
    actualizarCatalogo();
});
porId("vaciar").addEventListener("click", () => {
    productos.forEach(tv => { tv.comparar.checked = false; });
    actualizarComparacion();
    productos[0].comparar.focus();
});
for (const enlace of document.querySelectorAll(".dropdown-item")) {
    enlace.addEventListener("click", () => {
        const destino = document.querySelector(enlace.hash);
        if (destino.parentElement.hidden) {
            filtros.reset();
            actualizarCatalogo();
        }
    });
}
actualizarCatalogo();
actualizarComparacion();
