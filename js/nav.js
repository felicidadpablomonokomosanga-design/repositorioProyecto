document.addEventListener('DOMContentLoaded', function(){

    let boton = document.querySelector('.navegacion__boton-menu');
    let lista = document.querySelector('.navegacion__lista');

    if(!boton || !lista){
        return;
    }

    // Abrir o cerrar el menu movil
    function cerrarMenu(){
        lista.classList.remove('navegacion__lista--abierta');
        boton.setAttribute('aria-expanded', 'false');
        boton.setAttribute('aria-label', 'Abrir menú');
    }

    function abrirMenu(){
        lista.classList.add('navegacion__lista--abierta');
        boton.setAttribute('aria-expanded', 'true');
        boton.setAttribute('aria-label', 'Cerrar menú');
    }

    boton.addEventListener('click', function(evento){
        evento.stopPropagation();

        if(lista.classList.contains('navegacion__lista--abierta')){
            cerrarMenu();
        } else {
            abrirMenu();
        }
    });

    // Cerrar al pulsar un enlace del menu
    let enlaces = lista.querySelectorAll('.navegacion__enlace');

    enlaces.forEach(function(enlace){
        enlace.addEventListener('click', function(){
            cerrarMenu();
        });
    });

    // Cerrar al pulsar fuera del menu
    document.addEventListener('click', function(evento){
        if(!lista.classList.contains('navegacion__lista--abierta')){
            return;
        }

        if(!lista.contains(evento.target) && !boton.contains(evento.target)){
            cerrarMenu();
        }
    });

});
