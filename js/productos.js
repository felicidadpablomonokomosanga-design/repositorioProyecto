document.addEventListener('DOMContentLoaded', function(){

    const xhr = new XMLHttpRequest();//crear la peticion al servidor

    xhr.open("GET", "../json/productos.json", true);//abrir el archivo productos.json

    xhr.onload = function(){
        if(xhr.status == 200){//verificar si la peticion fue exitosa
            let catalogo = "";//variable para guardar el html
            let lista = JSON.parse(xhr.responseText);//convertir el json en un array
            let cajaContenido = document.getElementById("contenido");//seleccionar donde se mostraran los productos

            lista.forEach(function(producto){
                let descripcion = producto.descripcion;
                if(descripcion == ""){
                    descripcion = "Este producto lo vendemos por unidad";
                }

                catalogo += `
            <div class="caja_producto">
                <div class="imag">
                    <img src="${encodeURI(producto.img)}" alt="${producto.nombre}">
                </div>
                <div class="detalle">
                    <h4>nombre: ${producto.nombre}</h4>
                    <h3>precio: ${producto.precio}</h3>
                    <h5>descripcion: ${descripcion}</h5>
                    <button class="agregar"
                        data-nombre="${producto.nombre}"
                        data-precio="${producto.precio}"
                        data-img="${producto.img}"
                        data-tipo="producto">añadir al carrito</button>
                </div>
            </div>
                `;
            });

            cajaContenido.innerHTML = catalogo;//mostrar los productos en la pagina
        } else {
            console.log("No se pudo conectar con el servidor");
        }
    };

    xhr.onerror = function(){
        console.log("Hubo un error al cargar productos.json");
    };

    xhr.send();//enviar la peticion
});
