import React from 'react';
import FichasImprimibles from './fichas/FichasImprimibles';
import motorPasatiempos from './fichas/motorPasatiempos';

// Fichas de «Misterios y pasatiempos» (casos de detective y pasatiempos
// ilustrados para Infantil y Primaria). Enlace público: /fichas/pasatiempos?ficha=ID
export default function FichasPasatiempos(props) {
    return <FichasImprimibles motor={motorPasatiempos} {...props} />;
}
