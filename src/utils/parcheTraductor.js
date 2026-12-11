// El traductor automático de Chrome/Edge (muy usado en Chromebooks de centros con
// el navegador en catalán, euskera, inglés…) envuelve los textos en <font>. Cuando
// React quiere quitar o mover un texto que el traductor ya cambió de sitio, lanza
// «Failed to execute 'removeChild' on 'Node'» y la app se queda en blanco.
// Parche propuesto en facebook/react#11538: si el nodo ya no es hijo de ese padre,
// se ignora en vez de romper. No cambia nada cuando no hay traductor.
export function instalarParcheTraductor() {
    if (typeof Node !== 'function' || !Node.prototype || Node.prototype.__parcheTraductor) return;
    Node.prototype.__parcheTraductor = true;

    const removeChild = Node.prototype.removeChild;
    Node.prototype.removeChild = function (hijo) {
        if (hijo.parentNode !== this) {
            if (hijo.parentNode) return hijo.parentNode.removeChild(hijo) && hijo;
            return hijo;
        }
        return removeChild.call(this, hijo);
    };

    const insertBefore = Node.prototype.insertBefore;
    Node.prototype.insertBefore = function (nuevo, referencia) {
        if (referencia && referencia.parentNode !== this) {
            return insertBefore.call(this, nuevo, null);
        }
        return insertBefore.call(this, nuevo, referencia);
    };
}
