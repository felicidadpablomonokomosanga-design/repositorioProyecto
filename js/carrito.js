// Guardamos el carrito en el navegador para que no se pierda al cambiar de pagina
const CLAVE_CARRITO = "carrito_azucar_sonrisas";

// Leer la lista de productos del carrito
function obtenerCarrito() {
    let datos = localStorage.getItem(CLAVE_CARRITO);

    if (datos) {
        return JSON.parse(datos);
    }

    return [];
}

// Guardar la lista actualizada
function guardarCarrito(lista) {
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(lista));
    actualizarContador();
    mostrarPaginaCarrito();
    actualizarTotalCarrito();
}

// Sacar el numero de un precio como "3000", "10.300XAF" o ""
function extraerNumeroPrecio(precio) {
    if (!precio || precio === "Sin precio" || precio === "Consultar precio") {
        return null;
    }

    let texto = String(precio).trim().toUpperCase();
    let moneda = "";

    if (texto.includes("XAF")) {
        moneda = "XAF";
    }

    texto = texto.replace(/[A-Z€$]/g, "").trim();

    if (texto === "") {
        return null;
    }

    // Formato 10.300 (miles con punto)
    if (/^\d{1,3}(\.\d{3})+$/.test(texto)) {
        return {
            valor: Number(texto.replace(/\./g, "")),
            moneda: moneda
        };
    }

    // Formato 10,50 (decimal con coma)
    if (texto.includes(",") && !texto.includes(".")) {
        let valor = Number(texto.replace(",", "."));

        if (isNaN(valor)) {
            return null;
        }

        return {
            valor: valor,
            moneda: moneda
        };
    }

    let valor = Number(texto.replace(/\./g, "").replace(",", "."));

    if (isNaN(valor)) {
        return null;
    }

    return {
        valor: valor,
        moneda: moneda
    };
}

// Sumar todos los precios del carrito
function calcularTotalCarrito() {
    let productos = obtenerCarrito();
    let total = 0;
    let moneda = "XAF";
    let productosConPrecio = 0;
    let productosSinPrecio = 0;

    productos.forEach(function (producto) {
        let precio = extraerNumeroPrecio(producto.precio);

        if (precio === null) {
            productosSinPrecio++;
            return;
        }

        total += precio.valor;
        productosConPrecio++;

        if (precio.moneda !== "") {
            moneda = precio.moneda;
        }
    });

    return {
        total: total,
        moneda: moneda,
        productosConPrecio: productosConPrecio,
        productosSinPrecio: productosSinPrecio
    };
}

// Mostrar el total a pagar en la pagina del carrito
function actualizarTotalCarrito() {
    let bloqueTotal = document.getElementById("carrito-total");
    let textoTotal = document.getElementById("total-pagar");
    let avisoTotal = document.getElementById("total-aviso");

    if (!bloqueTotal || !textoTotal) {
        return;
    }

    let productos = obtenerCarrito();

    if (productos.length === 0) {
        bloqueTotal.classList.add("carrito-total--oculto");
        textoTotal.textContent = "0 XAF";

        if (avisoTotal) {
            avisoTotal.textContent = "";
        }

        return;
    }

    let resultado = calcularTotalCarrito();
    bloqueTotal.classList.remove("carrito-total--oculto");

    let totalFormateado = resultado.total.toLocaleString("es-ES");
    textoTotal.textContent = totalFormateado + " " + resultado.moneda;

    if (avisoTotal) {
        if (resultado.productosConPrecio === 0) {
            avisoTotal.textContent = "Los productos del carrito no tienen precio asignado.";
        } else if (resultado.productosSinPrecio > 0) {
            avisoTotal.textContent = "Hay " + resultado.productosSinPrecio + " producto(s) sin precio que no se han sumado.";
        } else {
            avisoTotal.textContent = "";
        }
    }
}

// Añadir un producto cuando se pulsa el boton
function agregarAlCarrito(item) {
    let lista = obtenerCarrito();
    lista.push(item);
    guardarCarrito(lista);
}

// Mostrar cuantos productos hay en el icono del header
function actualizarContador() {
    let contador = document.getElementById("contador-carrito");

    if (!contador) {
        return;
    }

    let total = obtenerCarrito().length;
    contador.textContent = total;

    if (total > 0) {
        contador.classList.remove("navegacion__carrito-cantidad--oculto");
    } else {
        contador.classList.add("navegacion__carrito-cantidad--oculto");
    }
}

// Escuchar los clics en los botones "añadir al carrito"
function escucharBotonesAgregar() {
    document.addEventListener("click", function (evento) {
        let boton = evento.target;

        if (!boton.classList.contains("agregar")) {
            return;
        }

        let item = {
            nombre: boton.dataset.nombre || "Producto",
            precio: boton.dataset.precio || "Sin precio",
            img: boton.dataset.img || "",
            tipo: boton.dataset.tipo || "producto"
        };

        agregarAlCarrito(item);

        boton.textContent = "añadido ✓";
        setTimeout(function () {
            boton.textContent = "añadir al carrito";
        }, 1200);
    });
}

// Pintar la lista en la pagina carrito.html
function mostrarPaginaCarrito() {
    let listaCarrito = document.getElementById("lista-carrito");
    let mensajeVacio = document.getElementById("carrito-vacio");

    if (!listaCarrito) {
        return;
    }

    let productos = obtenerCarrito();
    let html = "";

    productos.forEach(function (producto, indice) {
        let precio = producto.precio;

        if (precio === "") {
            precio = "Consultar precio";
        }

        html += `
        <article class="carrito-item">
            <div class="carrito-item__imagen">
                <img src="${encodeURI(producto.img)}" alt="${producto.nombre}">
            </div>
            <div class="carrito-item__info">
                <span class="carrito-item__tipo">${producto.tipo}</span>
                <h3 class="carrito-item__nombre">${producto.nombre}</h3>
                <p class="carrito-item__precio">${precio}</p>
            </div>
            <button type="button" class="carrito-item__quitar" data-indice="${indice}">quitar</button>
        </article>
        `;
    });

    listaCarrito.innerHTML = html;

    if (mensajeVacio) {
        if (productos.length === 0) {
            mensajeVacio.style.display = "block";
        } else {
            mensajeVacio.style.display = "none";
        }
    }

    actualizarBotonPedido();
    actualizarTotalCarrito();
}

// Activar o desactivar el boton "Realizar pedido"
function actualizarBotonPedido() {
    let botonPedido = document.getElementById("realizar-pedido");

    if (!botonPedido) {
        return;
    }

    let hayProductos = obtenerCarrito().length > 0;
    botonPedido.disabled = !hayProductos;
}

// Quitar un producto de la lista
function escucharBotonesQuitar() {
    document.addEventListener("click", function (evento) {
        let boton = evento.target;

        if (!boton.classList.contains("carrito-item__quitar")) {
            return;
        }

        let indice = Number(boton.dataset.indice);
        let lista = obtenerCarrito();

        lista.splice(indice, 1);
        guardarCarrito(lista);
    });
}

// Vaciar todo el carrito
function escucharVaciarCarrito() {
    let botonVaciar = document.getElementById("vaciar-carrito");

    if (!botonVaciar) {
        return;
    }

    botonVaciar.addEventListener("click", function () {
        guardarCarrito([]);
    });
}

// Mostrar un mensaje de error debajo de cada campo
function mostrarError(idError, idCampo, mensaje) {
    let error = document.getElementById(idError);
    let campo = document.getElementById(idCampo);

    if (error) {
        error.textContent = mensaje;
    }

    if (campo) {
        campo.classList.add("formulario-pedido__campo--error");
    }
}

// Limpiar los mensajes de error del formulario
function limpiarErrores() {
    let errores = document.querySelectorAll(".formulario-pedido__error");
    let campos = document.querySelectorAll(".formulario-pedido__campo");

    errores.forEach(function (error) {
        error.textContent = "";
    });

    campos.forEach(function (campo) {
        campo.classList.remove("formulario-pedido__campo--error");
    });

    let exito = document.getElementById("mensaje-exito");
    if (exito) {
        exito.textContent = "";
    }
}

// Validar el nombre completo
function validarNombre(valor) {
    let nombre = valor.trim();

    if (nombre.length < 3) {
        return "El nombre debe tener al menos 3 caracteres.";
    }

    if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/.test(nombre)) {
        return "El nombre solo puede contener letras y espacios.";
    }

    return "";
}

// Validar el correo electronico
function validarCorreo(valor) {
    let correo = valor.trim();

    if (correo === "") {
        return "El correo electronico es obligatorio.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
        return "Introduce un correo electronico valido.";
    }

    return "";
}

// Validar el numero de telefono
function validarTelefono(valor) {
    let telefono = valor.trim();
    let soloNumeros = telefono.replace(/[\s\-+]/g, "");

    if (telefono === "") {
        return "El telefono es obligatorio.";
    }

    if (!/^\+?[0-9\s\-]{8,20}$/.test(telefono)) {
        return "Introduce un telefono valido.";
    }

    if (soloNumeros.length < 8) {
        return "El telefono debe tener al menos 8 digitos.";
    }

    return "";
}

// Validar la direccion cuando es entrega a domicilio
function validarDireccion(valor) {
    let direccion = valor.trim();

    if (direccion.length < 5) {
        return "La direccion debe tener al menos 5 caracteres.";
    }

    return "";
}

// Validar la ciudad cuando es entrega a domicilio
function validarCiudad(valor) {
    let ciudad = valor.trim();

    if (ciudad.length < 2) {
        return "La ciudad es obligatoria.";
    }

    if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/.test(ciudad)) {
        return "La ciudad solo puede contener letras.";
    }

    return "";
}

// Comprobar si se eligio entrega a domicilio
function esEntregaDomicilio() {
    let opcion = document.querySelector('input[name="entrega"]:checked');
    return opcion && opcion.value === "domicilio";
}

// Mostrar u ocultar los campos de direccion segun el metodo de entrega
function actualizarCamposDireccion() {
    let grupoDireccion = document.getElementById("grupo-direccion");

    if (!grupoDireccion) {
        return;
    }

    if (esEntregaDomicilio()) {
        grupoDireccion.classList.remove("formulario-pedido__grupo--oculto");
    } else {
        grupoDireccion.classList.add("formulario-pedido__grupo--oculto");
    }
}

// Validar todo el formulario del pedido
function validarFormularioPedido() {
    limpiarErrores();

    let todoCorrecto = true;

    let nombre = document.getElementById("nombre-completo").value;
    let errorNombre = validarNombre(nombre);
    if (errorNombre !== "") {
        mostrarError("error-nombre", "nombre-completo", errorNombre);
        todoCorrecto = false;
    }

    let correo = document.getElementById("correo").value;
    let errorCorreo = validarCorreo(correo);
    if (errorCorreo !== "") {
        mostrarError("error-correo", "correo", errorCorreo);
        todoCorrecto = false;
    }

    let telefono = document.getElementById("telefono").value;
    let errorTelefono = validarTelefono(telefono);
    if (errorTelefono !== "") {
        mostrarError("error-telefono", "telefono", errorTelefono);
        todoCorrecto = false;
    }

    let entrega = document.querySelector('input[name="entrega"]:checked');
    if (!entrega) {
        document.getElementById("error-entrega").textContent = "Selecciona un metodo de entrega.";
        todoCorrecto = false;
    }

    if (esEntregaDomicilio()) {
        let direccion = document.getElementById("direccion").value;
        let errorDireccion = validarDireccion(direccion);
        if (errorDireccion !== "") {
            mostrarError("error-direccion", "direccion", errorDireccion);
            todoCorrecto = false;
        }

        let ciudad = document.getElementById("ciudad").value;
        let errorCiudad = validarCiudad(ciudad);
        if (errorCiudad !== "") {
            mostrarError("error-ciudad", "ciudad", errorCiudad);
            todoCorrecto = false;
        }
    }

    let pago = document.querySelector('input[name="pago"]:checked');
    if (!pago) {
        document.getElementById("error-pago").textContent = "Selecciona un metodo de pago.";
        todoCorrecto = false;
    }

    let confirmarDatos = document.getElementById("confirmar-datos");
    if (!confirmarDatos.checked) {
        document.getElementById("error-confirmar-datos").textContent = "Debes confirmar que los datos son correctos.";
        todoCorrecto = false;
    }

    let aceptarTerminos = document.getElementById("aceptar-terminos");
    if (!aceptarTerminos.checked) {
        document.getElementById("error-aceptar-terminos").textContent = "Debes aceptar los terminos y condiciones.";
        todoCorrecto = false;
    }

    return todoCorrecto;
}

// Abrir el formulario modal
function abrirModalPedido() {
    let modal = document.getElementById("modal-pedido");
    let formulario = document.getElementById("formulario-pedido");

    if (!modal || obtenerCarrito().length === 0) {
        return;
    }

    if (formulario) {
        formulario.reset();
    }

    limpiarErrores();
    actualizarCamposDireccion();
    modal.classList.remove("modal-pedido--oculto");
    modal.setAttribute("aria-hidden", "false");
}

// Cerrar el formulario modal
function cerrarModalPedido() {
    let modal = document.getElementById("modal-pedido");

    if (!modal) {
        return;
    }

    modal.classList.add("modal-pedido--oculto");
    modal.setAttribute("aria-hidden", "true");
}

// Escuchar el boton y el envio del formulario de pedido
function escucharFormularioPedido() {
    let botonPedido = document.getElementById("realizar-pedido");
    let formulario = document.getElementById("formulario-pedido");
    let botonCerrar = document.getElementById("cerrar-modal");
    let botonCancelar = document.getElementById("cancelar-pedido");
    let fondo = document.getElementById("modal-pedido-fondo");
    let opcionesEntrega = document.querySelectorAll('input[name="entrega"]');

    if (botonPedido) {
        botonPedido.addEventListener("click", abrirModalPedido);
    }

    if (botonCerrar) {
        botonCerrar.addEventListener("click", cerrarModalPedido);
    }

    if (botonCancelar) {
        botonCancelar.addEventListener("click", cerrarModalPedido);
    }

    if (fondo) {
        fondo.addEventListener("click", cerrarModalPedido);
    }

    opcionesEntrega.forEach(function (opcion) {
        opcion.addEventListener("change", actualizarCamposDireccion);
    });

    if (formulario) {
        formulario.addEventListener("submit", function (evento) {
            evento.preventDefault();

            if (validarFormularioPedido()) {
                let exito = document.getElementById("mensaje-exito");
                exito.textContent = "Pedido realizado correctamente. Gracias por tu compra.";

                setTimeout(function () {
                    cerrarModalPedido();
                    guardarCarrito([]);
                }, 2000);
            }
        });
    }
}

// Si otra pestaña cambia el carrito, actualizamos esta pagina
function escucharCambiosEnTiempoReal() {
    window.addEventListener("storage", function (evento) {
        if (evento.key === CLAVE_CARRITO) {
            actualizarContador();
            mostrarPaginaCarrito();
        }
    });
}

// Iniciar todo al cargar la pagina
document.addEventListener("DOMContentLoaded", function () {
    actualizarContador();
    escucharBotonesAgregar();
    escucharBotonesQuitar();
    escucharVaciarCarrito();
    escucharFormularioPedido();
    escucharCambiosEnTiempoReal();
    mostrarPaginaCarrito();
    actualizarTotalCarrito();
});
