// Usuario y clave de acceso (puedes cambiarlos aqui)
const USUARIO_CORRECTO = "admin";
const CLAVE_CORRECTA = "admin123";

// Limpiar los mensajes de error
function limpiarErrores() {
    document.getElementById("error-usuario").textContent = "";
    document.getElementById("error-clave").textContent = "";
    document.getElementById("usuario").classList.remove("formulario-acceso__campo--error");
    document.getElementById("clave").classList.remove("formulario-acceso__campo--error");

    let mensaje = document.getElementById("mensaje-acceso");
    mensaje.textContent = "";
    mensaje.classList.remove("formulario-acceso__mensaje--exito");
}

// Mostrar error en un campo
function mostrarError(idError, idCampo, texto) {
    document.getElementById(idError).textContent = texto;
    document.getElementById(idCampo).classList.add("formulario-acceso__campo--error");
}

// Validar el formulario de acceso
function validarAcceso(usuario, clave) {
    limpiarErrores();

    let todoCorrecto = true;

    if (usuario.trim() === "") {
        mostrarError("error-usuario", "usuario", "El nombre de usuario es obligatorio.");
        todoCorrecto = false;
    }

    if (clave.trim() === "") {
        mostrarError("error-clave", "clave", "La clave es obligatoria.");
        todoCorrecto = false;
    }

    if (!todoCorrecto) {
        return false;
    }

    if (usuario !== USUARIO_CORRECTO || clave !== CLAVE_CORRECTA) {
        let mensaje = document.getElementById("mensaje-acceso");
        mensaje.textContent = "Usuario o clave incorrectos.";
        return false;
    }

    return true;
}

// Iniciar el formulario al cargar la pagina
document.addEventListener("DOMContentLoaded", function () {
    let formulario = document.getElementById("formulario-acceso");

    formulario.addEventListener("submit", function (evento) {
        evento.preventDefault();

        let usuario = document.getElementById("usuario").value;
        let clave = document.getElementById("clave").value;

        if (validarAcceso(usuario, clave)) {
            let mensaje = document.getElementById("mensaje-acceso");
            mensaje.textContent = "Acceso correcto. Redirigiendo...";
            mensaje.classList.add("formulario-acceso__mensaje--exito");

            sessionStorage.setItem("usuario_conectado", usuario);

            setTimeout(function () {
                window.location.href = "./index.html";
            }, 1200);
        }
    });
});
