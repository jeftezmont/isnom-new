// Contacto: arma correo y WhatsApp solo en el navegador (los bots que leen el HTML no los ven)
// y envía el formulario con protecciones anti-spam.
(function () {
	document.querySelectorAll(".js-mail").forEach(function (a) {
		var c = a.dataset.u + "@" + a.dataset.d;
		a.href = "mailto:" + c;
		if (!a.dataset.keep) a.textContent = c;
	});
	document.querySelectorAll(".js-wa").forEach(function (a) {
		var n = a.dataset.n.split("").reverse().join("");
		a.href = "https://wa.me/" + n;
		a.target = "_blank";
		a.rel = "noopener";
	});
	document.querySelectorAll(".js-tel").forEach(function (a) {
		var n = a.dataset.n.split("").reverse().join("");
		a.href = "tel:+" + n;
		a.textContent = "+" + n.slice(0, 2) + " " + n.slice(2, 4) + " " + n.slice(4, 8) + " " + n.slice(8);
	});

	var form = document.getElementById("form-contacto");
	if (!form) return;
	var en = form.dataset.lang === "en";
	var T = en
		? { enviando: "Sending…", gracias: "Thanks! We got your message and will write back soon.", error: "We couldn’t send your message. Try again or email us.", red: "We couldn’t send your message. Check your connection or email us.", enviar: "Send message" }
		: { enviando: "Enviando…", gracias: "¡Gracias! Recibimos tu mensaje y te escribimos pronto.", error: "No pudimos enviar tu mensaje. Intenta de nuevo o escríbenos por correo.", red: "No pudimos enviar tu mensaje. Revisa tu conexión o escríbenos por correo.", enviar: "Enviar mensaje" };
	var inicio = Date.now();
	var estado = document.getElementById("form-estado");
	var boton = form.querySelector("button[type=submit]");
	var tocado = false;
	["keydown", "pointerdown", "touchstart"].forEach(function (e) {
		form.addEventListener(e, function () { tocado = true; }, { once: true, passive: true });
	});
	form.addEventListener("submit", function (ev) {
		ev.preventDefault();
		estado.textContent = "";
		estado.className = "form-estado";
		if (!form.reportValidity()) return;
		var datos = Object.fromEntries(new FormData(form));
		datos.t = Date.now() - inicio;
		datos.h = tocado ? "1" : "0";
		datos.k = btoa(String(inicio)).split("").reverse().join("");
		datos.i = inicio;
		boton.disabled = true;
		boton.textContent = T.enviando;
		fetch("/api/contacto", {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify(datos),
		})
			.then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
			.then(function (r) {
				if (r.ok) {
					form.reset();
					form.hidden = true;
					estado.className = "form-estado ok";
					estado.textContent = T.gracias;
				} else {
					estado.className = "form-estado error";
					estado.textContent = r.j.error || T.error;
				}
			})
			.catch(function () {
				estado.className = "form-estado error";
				estado.textContent = T.red;
			})
			.finally(function () {
				boton.disabled = false;
				boton.textContent = T.enviar;
			});
	});
})();
