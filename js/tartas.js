document.addEventListener('DOMContentLoaded', function () {

    const cajaContenido = document.getElementById('contenido');

    if (!cajaContenido) {
        return;
    }

    const titulosCategoria = {
        cumpleanos: 'Catalogo de tarta de cumpleaños',
        bodas: 'Catalogo de tartas para bodas'
    };

    function escapeHtml(texto) {
        return String(texto)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function codificarRutaImagen(ruta) {
        return ruta.split('/').map(function (segmento) {
            if (segmento === '..' || segmento === '.' || segmento === '') {
                return segmento;
            }
            return encodeURIComponent(segmento);
        }).join('/');
    }

    function mostrarError(mensaje) {
        cajaContenido.innerHTML = '<p class="catalogo-error">' + escapeHtml(mensaje) + '</p>';
    }

    function renderizarCatalogo(lista) {
        let catalogo = '';
        let categoriaActual = '';

        lista.forEach(function (tarta) {
            if (tarta.categoria && tarta.categoria !== categoriaActual) {
                categoriaActual = tarta.categoria;
                let titulo = titulosCategoria[categoriaActual] || categoriaActual;
                catalogo += '<h2 class="catalogo-titulo">' + escapeHtml(titulo) + '</h2>';
            }

            let descripcion = tarta.descripcion;
            if (!descripcion) {
                descripcion = 'Este producto lo vendemos por unidad';
            }

            let nombre = escapeHtml(tarta.nombre || 'Tarta');
            let precio = escapeHtml(tarta.precio || 'Consultar precio');
            let img = codificarRutaImagen(tarta.img || '');

            catalogo += `
            <div class="caja_producto">
                <div class="imag">
                    <img src="${img}" alt="${nombre}">
                </div>
                <div class="detalle">
                    <h4>nombre: ${nombre}</h4>
                    <h3>precio: ${precio}</h3>
                    <h5>descripcion: ${escapeHtml(descripcion)}</h5>
                    <button class="agregar"
                        data-nombre="${nombre}"
                        data-precio="${precio}"
                        data-img="${img}"
                        data-tipo="tarta">añadir al carrito</button>
                </div>
            </div>
            `;
        });

        cajaContenido.innerHTML = catalogo;
    }

    const xhr = new XMLHttpRequest();
    xhr.open('GET', '../json/tarta.json', true);
    xhr.responseType = 'text';

    xhr.onload = function () {
        if (xhr.status === 200) {
            try {
                let lista = JSON.parse(xhr.responseText);

                if (!Array.isArray(lista)) {
                    lista = [lista];
                }

                if (lista.length === 0) {
                    mostrarError('No hay tartas en el catálogo.');
                    return;
                }

                renderizarCatalogo(lista);
            } catch (error) {
                console.error('Error al leer tarta.json:', error);
                mostrarError('El archivo del catálogo tiene un formato incorrecto.');
            }
            return;
        }

        if (xhr.status === 0) {
            mostrarError('No se pudo cargar el catálogo. Abre la página desde http://localhost/tarta/tarta/enlaces/tartas.html (no abras el archivo directamente).');
            return;
        }

        mostrarError('No se pudo cargar el catálogo. Comprueba que XAMPP esté activo.');
    };

    xhr.onerror = function () {
        mostrarError('No se pudo cargar el catálogo. Abre la página desde http://localhost/tarta/tarta/enlaces/tartas.html');
    };

    xhr.send();
});
