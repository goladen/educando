import { useState } from 'react';
import PantallaDual from '../components/PantallaDual';
import Partida from './Partida';
import Disparo from './Disparo';

// Dos jugadores a la vez en la pizarra (pantalla dividida con PantallaDual: cada mitad
// recibe sus propios toques). Los dos tienen el MISMO tablero en cada nivel (semilla común)
// y gana la carrera quien supere antes el nivel.
const JUGADORES = ['Jugador 1', 'Jugador 2'];
const COLORES = ['#22d3ee', '#f472b6'];

export default function DualMatch({ pack, opciones, onSalir }) {
    const [semilla] = useState(() => (Date.now() % 1e9) >>> 0);
    const [carrera, setCarrera] = useState({}); // { [nivel]: etiqueta del primero en superarlo }

    const alFin = (etiqueta) => (r) => {
        if (r.gana) setCarrera(c => (c[r.nivel] ? c : { ...c, [r.nivel]: etiqueta }));
    };
    const Juego = opciones.juego === 'disparo' ? Disparo : Partida;

    return (
        <PantallaDual
            colores={COLORES}
            onSalir={onSalir}
            render={(lado) => {
                const i = lado === 'Izquierda' ? 0 : 1;
                return (
                    <div className="pm-root" style={{ '--jug': COLORES[i] }}>
                        <Juego
                            pack={pack}
                            opciones={opciones}
                            nivelInicial={1}
                            semilla={semilla}
                            etiqueta={JUGADORES[i]}
                            carrera={carrera}
                            onFin={alFin(JUGADORES[i])}
                            onSalir={onSalir}
                        />
                    </div>
                );
            }}
        />
    );
}
