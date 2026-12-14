import { useState } from 'react';
import './piktMatch.css';
import PackSelector from './PackSelector';
import Partida from './Partida';
import Disparo from './Disparo';
import DualMatch from './DualMatch';
import { dualDisponible } from '../components/PantallaDual';
import CustomPackEditor from './CustomPackEditor';
import { validarPack } from './validarPack';
import { leerOpciones, guardarOpciones, leerProgreso, leerMios, guardarMio, borrarMio, packDeEnlace, limpiarPack } from './almacen';

// PiKT Match: match-3 por categorías. Sin registro: todo se guarda en este dispositivo.
// /piktmatch · /piktmatch?tablero=<tablero propio codificado en la URL>
function packDeLaUrl() {
    try {
        const t = new URLSearchParams(window.location.search).get('tablero');
        if (!t) return null;
        const p = packDeEnlace(t);
        return p && validarPack(p).ok ? p : null;
    } catch { return null; }
}

export default function PiktMatch({ alTerminar }) {
    const [vista, setVista] = useState('inicio'); // inicio | jugar | editor
    const [opciones, setOpcionesEstado] = useState(leerOpciones);
    const [progreso, setProgreso] = useState(leerProgreso);
    const [mios, setMios] = useState(leerMios);
    const [compartido] = useState(packDeLaUrl);
    const [pack, setPack] = useState(null);
    const [borrador, setBorrador] = useState(null); // pack en el editor (también al volver de «Probar»)
    const [probando, setProbando] = useState(false);

    const setOpciones = (o) => { setOpcionesEstado(o); guardarOpciones(o); };

    const jugar = (p, desdeEditor = false) => {
        setPack(p);
        setProbando(desdeEditor);
        setVista('jugar');
    };

    const salirDePartida = () => {
        setProgreso(leerProgreso());
        setVista(probando ? 'editor' : 'inicio');
    };

    if (vista === 'jugar' && pack) {
        if (opciones.jugadores === 2 && dualDisponible()) {
            return <DualMatch key={pack.id} pack={pack} opciones={opciones} onSalir={salirDePartida} />;
        }
        const disparo = opciones.juego === 'disparo';
        const Juego = disparo ? Disparo : Partida;
        const clave = disparo ? `${pack.id}#disparo` : pack.id;
        return (
            <div className="pm-root">
                <Juego
                    key={clave}
                    pack={pack}
                    opciones={opciones}
                    nivelInicial={probando ? 1 : (progreso[clave]?.nivel || 1)}
                    onSalir={salirDePartida}
                />
            </div>
        );
    }

    if (vista === 'editor') {
        return (
            <div className="pm-root">
                <CustomPackEditor
                    inicial={borrador}
                    onCancelar={() => { setBorrador(null); setVista('inicio'); }}
                    onProbar={(p) => { setBorrador(p); jugar(p, true); }}
                    onGuardar={(p) => {
                        const limpio = limpiarPack({ ...p, id: p.id?.startsWith('mio_') ? p.id : undefined });
                        setMios(guardarMio(limpio));
                        setBorrador(limpio);
                        return limpio;
                    }}
                />
            </div>
        );
    }

    return (
        <div className="pm-root">
            <PackSelector
                opciones={opciones}
                setOpciones={setOpciones}
                progreso={progreso}
                mios={mios}
                compartido={compartido}
                onJugar={(p) => jugar(p)}
                onCrear={() => { setBorrador(null); setVista('editor'); }}
                onEditar={(p) => { setBorrador(p); setVista('editor'); }}
                onBorrar={(id) => setMios(borrarMio(id))}
                onGuardarCompartido={() => setMios(guardarMio(limpiarPack({ ...compartido, id: undefined })))}
                onSalir={alTerminar}
            />
        </div>
    );
}
