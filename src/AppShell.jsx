import { memo, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Sprite, Icon } from './icons.jsx';
import { EmptyState } from './EmptyState.jsx';
import { HrlLogo } from './HrlLogo.jsx';
import { PageHeader } from './PageHeader.jsx';
import { Tooltip } from './Tooltip.jsx';
import { readTheme, applyTheme } from './theme.js';
import { usePreferences, preferenceDefaults, INSTITUTIONAL } from './preferences.js';
import { SegmentedControl } from './SegmentedControl.jsx';
import { PalettePicker } from './PalettePicker.jsx';
import { PALETTES } from './palettes.js';
import { Switch } from './Switch.jsx';
import { Button } from './Button.jsx';
import { useExitAnimation } from './useExitAnimation.js';
import { useBackClose } from './useBackClose.js';
import { DropdownMenu } from './DropdownMenu.jsx';
import { TabsPill, PAGE_TABS_ID } from './PageTabs.jsx';
import { devolverFoco } from './focus.js';
import { Input } from './Input.jsx';
import { CommandPalette, filterCommands } from './CommandPalette.jsx';

const TABS_NOTIF = ['Todas', 'No leídas', 'Archivadas'];

/* Marca por defecto: el escudo del hospital en su baldosa y, al lado, el
   hospital y el nombre del sistema (`brand`) en dos líneas. Con el menú
   plegado queda solo el escudo: el CSS esconde los textos, así plegar no
   vuelve a pintar el árbol. */
function MarcaPorDefecto({ brand }) {
  return (
    <span className="hrl-marca">
      <span className="hrl-marca__escudo">
        <HrlLogo variant="mark" width={30} />
      </span>
      <span className="hrl-marca__textos">
        <span className="hrl-marca__hospital">Hospital Regional de Loreto</span>
        {brand && <span className="hrl-marca__sistema">{brand}</span>}
      </span>
    </span>
  );
}

/* Contrato de usuario del shell:
     { name, email?, role?, avatar? }
   Los nombres de campo son genéricos a propósito: cada sistema traduce los
   suyos al pasarlos, y el shell no aprende el vocabulario de ninguno. */
function iniciales(nombre) {
  if (!nombre) return '··';
  const partes = nombre.trim().split(/\s+/).slice(0, 2);
  return partes.map((p) => p[0]?.toUpperCase() ?? '').join('') || '··';
}

/* Navegación lateral.

   `navItems` es una lista plana; un `group` opcional agrupa entradas bajo un
   rótulo. El shell no decide qué módulos existen ni quién los ve: eso llega
   resuelto desde fuera.

     navItems: { id, label, icon, group?, badge?, href? }[] */
function agrupar(navItems) {
  const grupos = [];
  for (const item of navItems) {
    const titulo = item.group ?? '';
    let grupo = grupos.find((g) => g.title === titulo);
    if (!grupo) {
      grupo = { title: titulo, items: [] };
      grupos.push(grupo);
    }
    grupo.items.push(item);
  }
  return grupos;
}

/* Un grupo desplegable se abre solo cuando la pantalla activa cae dentro: si
   quedara cerrado, el menú escondería dónde está el usuario. Cerrarlo después
   es decisión suya y se respeta hasta que vuelva a entrar desde fuera. */
function useGruposAbiertos(navItems, active, collapsibleGroups) {
  const grupoActivo = navItems.find((n) => n.id === active)?.group ?? null;
  const [abiertos, setAbiertos] = useState(() => new Set(grupoActivo ? [grupoActivo] : []));
  const [ultimoActivo, setUltimoActivo] = useState(grupoActivo);
  if (grupoActivo !== ultimoActivo) {
    setUltimoActivo(grupoActivo);
    if (grupoActivo && collapsibleGroups.includes(grupoActivo) && !abiertos.has(grupoActivo)) {
      setAbiertos(new Set(abiertos).add(grupoActivo));
    }
  }
  const alternar = useCallback((titulo) => {
    setAbiertos((prev) => {
      const sig = new Set(prev);
      if (sig.has(titulo)) sig.delete(titulo);
      else sig.add(titulo);
      return sig;
    });
  }, []);
  return [abiertos, alternar];
}

/* Buscador del menú (2.7.0, `navSearch`): filtra los módulos por su nombre,
   su grupo y sus `keywords`, cada palabra por separado y sin tildes, igual que
   la búsqueda global. Un sistema con treinta módulos en grupos plegados obliga
   a recordar en cuál está cada uno; escribir «camas» es más corto. */
export function filterNavItems(navItems, consulta) {
  return filterCommands(navItems, consulta);
}

/* Las flechas recorren los módulos que quedaron; arriba del primero vuelve al
   campo. Solo mientras se busca: sin búsqueda, el menú es una lista de botones
   que se recorre con Tab, como siempre. */
function moverEntreModulos(e, campo) {
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
  const nav = e.currentTarget;
  const modulos = [...nav.querySelectorAll('.hrl-nav-item')];
  const i = modulos.indexOf(document.activeElement);
  if (i < 0) return;
  e.preventDefault();
  if (e.key === 'ArrowDown') modulos[Math.min(i + 1, modulos.length - 1)].focus();
  else if (i === 0) campo?.focus();
  else modulos[i - 1].focus();
}

function BuscadorMenu({ consulta, onConsulta, onElegirPrimero, onBajar, campoRef, placeholder, idNav }) {
  const alTeclear = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      onElegirPrimero();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      onBajar();
    } else if (e.key === 'Escape' && consulta) {
      /* Primero se borra lo escrito; con el campo vacío, Esc sigue cerrando
         el cajón del teléfono como en cualquier otro sitio. */
      e.stopPropagation();
      onConsulta('');
    }
  };
  return (
    <div className="hrl-sidebar__buscar" role="search">
      <span className="hrl-field__wrap hrl-sidebar__buscar-campo">
        <Icon name="sh-search" size={17} className="hrl-sidebar__buscar-lupa" />
        <input
          ref={campoRef}
          className="hrl-field__input"
          type="search"
          value={consulta}
          onChange={(e) => onConsulta(e.target.value)}
          onKeyDown={alTeclear}
          placeholder={placeholder}
          aria-label="Buscar en el menú"
          aria-controls={idNav}
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="go"
        />
        {consulta && (
          <button
            type="button"
            className="hrl-sidebar__buscar-borrar"
            aria-label="Borrar la búsqueda"
            onClick={() => {
              onConsulta('');
              campoRef.current?.focus();
            }}
          >
            <Icon name="sh-close" size={16} />
          </button>
        )}
      </span>
    </div>
  );
}

/* Memorizado: el AppShell se vuelve a pintar por cosas que no son del menú
   (abrir un cajón, plegar) y el menú solo cambia con sus propias props. */
const SidebarNav = memo(function SidebarNav({ navItems, active, onSelect, plegado, collapsibleGroups = [], buscando = false, campoRef, id }) {
  const [abiertos, alternar] = useGruposAbiertos(navItems, active, collapsibleGroups);
  const idBase = useId();
  return (
    <nav className="hrl-sidebar__nav" id={id} onKeyDown={buscando ? (e) => moverEntreModulos(e, campoRef?.current) : undefined}>
      {agrupar(navItems).map((sec, i) => {
        /* Plegado, el rótulo es solo una línea y no hay dónde hacer clic: los
           iconos del grupo se muestran todos, como en un grupo normal. Mientras
           se busca, tampoco: lo que coincide se ve aunque su grupo esté cerrado. */
        const desplegable = !plegado && !buscando && sec.title && collapsibleGroups.includes(sec.title);
        const abierto = !desplegable || abiertos.has(sec.title);
        const idLista = `${idBase}-g${i}`;
        return (
        <div className={`hrl-sidebar__group${desplegable ? ' hrl-sidebar__group--desplegable' : ''}`} key={sec.title || `g-${i}`}>
          {desplegable ? (
            <button
              type="button"
              className="hrl-sidebar__group-toggle"
              aria-expanded={abierto}
              aria-controls={idLista}
              onClick={() => alternar(sec.title)}
            >
              <span className="hrl-sidebar__group-label">{sec.title}</span>
              <Icon name="sh-chevron-down" size={16} className="hrl-sidebar__group-chevron" />
            </button>
          ) : (
            sec.title && <div className="hrl-sidebar__group-label">{sec.title}</div>
          )}
          <div className="hrl-sidebar__group-items" id={idLista} hidden={!abierto}>
          {sec.items.map((item) => {
            const Etiqueta = item.href ? 'a' : 'button';
            const boton = (
              <Etiqueta
                key={item.id}
                type={item.href ? undefined : 'button'}
                href={item.href}
                className={`hrl-nav-item${item.id === active ? ' hrl-nav-item--on' : ''}`}
                onClick={() => onSelect?.(item.id)}
                aria-current={item.id === active ? 'page' : undefined}
                aria-label={plegado ? item.label : undefined}
              >
                <Icon name={item.icon} />
                <span className="hrl-nav-item__label">{item.label}</span>
                {item.badge != null && <span className="hrl-nav-item__badge">{item.badge}</span>}
              </Etiqueta>
            );

            /* Replegado solo queda el icono, así que la etiqueta pasa a un
               tooltip: sin él el menú sería una adivinanza de pictogramas. */
            return plegado ? (
              <Tooltip
                key={item.id}
                as="div"
                style={{ display: 'block', width: '100%' }}
                focusable={false}
                placement="right"
                title={item.label}
              >
                {boton}
              </Tooltip>
            ) : (
              boton
            );
          })}
          </div>
        </div>
        );
      })}
    </nav>
  );
});

/* La cabecera no depende de que el menú esté plegado: sin memo, cada plegado
   la volvía a pintar entera (con el reloj). */
const CabeceraMemo = memo(PageHeader);

/* El menú cambia de ancho por CSS; el contenido no se anima con su margen
   (ver .hrl-main en tokens.css) sino deslizándose: el margen ya cambió de
   golpe, y el contenido arranca desplazado lo que cambió el menú y vuelve a su
   sitio. Solo `transform`, que el navegador compone sin recolocar nada.
   La animación no deja estilo al terminar (sin `fill`): un `transform` que se
   quedara puesto convertiría al contenido en bloque contenedor de cualquier
   `position: fixed` de dentro (§ 3.1 del contrato). */
function deslizarContenido(main, desde) {
  if (!main || !desde || typeof main.animate !== 'function') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const estilo = getComputedStyle(main);
  const duracion = parseFloat(estilo.getPropertyValue('--hrl-menu-duracion')) || 280;
  const curva = estilo.getPropertyValue('--ease').trim() || 'ease-out';
  main.getAnimations?.().forEach((a) => a.cancel());
  main.animate([{ transform: `translateX(${desde}px)` }, { transform: 'none' }], { duration: duracion, easing: curva });
}

function NotificationsDrawer({ items, tab, onTab, onMarkAllRead, onClose, leaving }) {
  const noLeidas = items.filter((n) => n.unread).length;
  const conteos = { Todas: items.length, 'No leídas': noLeidas, Archivadas: items.length - noLeidas };
  const visibles = items.filter((n) => (tab === 'Todas' ? true : tab === 'No leídas' ? n.unread : !n.unread));

  return (
    <aside
      className={`hrl-drawer hrl-drawer--notif${leaving ? ' hrl-drawer--saliendo' : ''}`}
      role="dialog"
      aria-label="Notificaciones"
    >
      <div className="hrl-drawer__head">
        <h2>Notificaciones</h2>
        <button type="button" className="hrl-drawer__link" onClick={onMarkAllRead} disabled={!noLeidas}>
          Marcar leídas
        </button>
        <button type="button" className="hrl-iconbtn" onClick={onClose} aria-label="Cerrar">
          <Icon name="sh-close" size={18} />
        </button>
      </div>

      <div className="hrl-drawer__tabs">
        {TABS_NOTIF.map((t) => (
          <button key={t} type="button" className={`hrl-tab${t === tab ? ' hrl-tab--on' : ''}`} onClick={() => onTab(t)}>
            {t}
            <span className="hrl-tab__count">{conteos[t]}</span>
          </button>
        ))}
      </div>

      <div className="hrl-drawer__body">
        {visibles.length === 0 ? (
          <EmptyState
            icon="sh-bell"
            tone="var(--info)"
            title="Sin notificaciones"
            body="No hay avisos por ahora. Aquí aparecerán los plazos que se acercan, los envíos y las observaciones."
          />
        ) : (
          visibles.map((n, i) => (
            <div
              key={n.id}
              className="hrl-notif-row"
              style={{
                display: 'flex',
                /* De la escala (14 y 16/20 px en cómoda): la densidad compacta
                   también aprieta las notificaciones. */
                gap: 'calc(var(--space-3) + 2px)',
                padding: 'var(--space-4) calc(var(--space-4) + 4px)',
                borderBottom: '1px dashed var(--border)',
                background: n.unread ? 'var(--info-soft)' : 'transparent',
                animation: `hrl-rowIn .4s var(--ease) both`,
                animationDelay: `${i * 45}ms`,
              }}
            >
              <span
                style={{
                  width: 38,
                  height: 38,
                  flex: '0 0 auto',
                  borderRadius: 'var(--radius-md)',
                  background: n.bg,
                  color: n.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name={n.icon} size={18} />
              </span>
              <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <p style={{ margin: 0, fontSize: 'var(--text-md)', lineHeight: 'var(--leading-normal)' }}>
                  <strong style={{ fontWeight: 700 }}>{n.title}</strong> {n.body}
                </p>
                {/* `subtle-foreground` es para íconos y estado inactivo, no
                    para texto que hay que leer: no llega a 4.5:1. */}
                <span style={{ fontSize: 'var(--text-sm)', color: 'var(--muted-foreground)' }}>{n.meta}</span>
              </div>
              {n.unread && (
                <span style={{ width: 8, height: 8, borderRadius: 'var(--radius-full)', background: 'var(--info)', flex: '0 0 auto', marginTop: 6 }} />
              )}
            </div>
          ))
        )}
      </div>

      <div className="hrl-drawer__foot">
        <button type="button" className="hrl-drawer__btn" onClick={onClose}>
          Cerrar
        </button>
      </div>
    </aside>
  );
}

/* Interruptor de modo oscuro. Es lo único que hoy tiene sentido guardar por
   persona en este panel: el resto de la cuenta se administra en Configuración
   y la sesión se comparte con el sistema vigente. */
function InterruptorTema({ tema, onCambiar }) {
  const oscuro = tema === 'oscuro';

  return (
    <button
      type="button"
      className={`hrl-tema${oscuro ? ' hrl-tema--on' : ''}`}
      onClick={() => onCambiar(oscuro ? 'claro' : 'oscuro')}
      role="switch"
      aria-checked={oscuro}
    >
      <span className="hrl-tema__texto">
        <strong>Modo oscuro</strong>
        <span>{oscuro ? 'Activado' : 'Desactivado'}</span>
      </span>
      <span className="hrl-tema__palanca" aria-hidden="true">
        <span className="hrl-tema__bolita" />
      </span>
    </button>
  );
}

const CONTRASTES = [
  { value: 'system', label: 'Sistema', ariaLabel: 'Como el sistema' },
  { value: 'standard', label: 'Estándar' },
  { value: 'high', label: 'Alto' },
];
const NOMBRE_CONTRASTE = { system: 'como el sistema', standard: 'estándar', high: 'alto' };
const TAMANOS_TEXTO = [1, 1.15, 1.3, 1.5];
const DENSIDADES = [
  { value: 'compact', label: 'Compacta' },
  { value: 'comfortable', label: 'Cómoda' },
];
const porcentaje = (n) => `${Math.round(n * 100)} %`;

/* Apariencia y accesibilidad: modo oscuro, paleta de colores, contraste, tamaño del texto,
   densidad y subrayado de enlaces. Todo se aplica al instante —el cambio es su propia
   vista previa— y una región aria-live dice qué cambió sin mover el foco.
   No hay interruptor de animaciones (se probó en 2.0.0 y se retiró el
   27/11/2026): el kit solo anima lo que responde a una acción, y quien no
   quiere movimiento lo pide en su sistema operativo. */
/* Lo que busca el filtro de la personalización (2.5.0): el nombre de cada
   opción y las palabras con que alguien la pediría. */
const BUSCAR_OPCION = {
  tema: 'modo oscuro tema noche claro fondo negro',
  paleta: 'paleta institucional institución marca de colores color tono verde agua esmeralda trebol trébol bosque pino salvia lima oliva musgo',
  contraste: 'contraste texto bordes marcados vista reflejos',
  texto: 'tamaño del texto letra grande agrandar fuente lupa',
  densidad: 'densidad compacta cómoda espacio filas aire',
  enlaces: 'subrayar enlaces links vínculos',
};
const normalizarBusqueda = (t) => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function Preferencias({ tema, onTema, prefs, onPrefs, onRestablecer, institutional }) {
  const [anuncio, setAnuncio] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const porDefecto = preferenceDefaults(institutional);
  const cambiado = Object.keys(porDefecto).some((k) => prefs[k] !== porDefecto[k]);
  /* La de la institución va primero: es el punto de partida. */
  const paletas = institutional
    ? [{ label: 'Institucional', description: 'La de la institución', ...institutional, value: INSTITUTIONAL }, ...PALETTES]
    : PALETTES;
  const palabras = normalizarBusqueda(busqueda).split(/\s+/).filter(Boolean);
  const ver = (clave) => palabras.every((p) => normalizarBusqueda(BUSCAR_OPCION[clave]).includes(p));
  const ninguna = !Object.keys(BUSCAR_OPCION).some(ver);
  const paleta = paletas.find((p) => p.value === prefs.palette) ?? paletas[0];

  return (
    <section className="hrl-pref" aria-labelledby="hrl-pref-titulo">
      <h2 className="hrl-pref__seccion" id="hrl-pref-titulo">Apariencia y accesibilidad</h2>

      <div className="hrl-pref__buscar">
        <Input label="Buscar una opción" labelHidden placeholder="Buscar: oscuro, letra, contraste…" value={busqueda} onChange={setBusqueda} />
      </div>
      {ninguna && <p className="hrl-pref__ayuda">Ninguna opción coincide con «{busqueda}».</p>}

      {ver('tema') && <InterruptorTema tema={tema} onCambiar={onTema} />}

      {ver('paleta') && (
      <div className="hrl-pref__opcion">
        <p className="hrl-pref__nombre">
          Paleta de colores <span className="hrl-pref__valor">{paleta.label}</span>
        </p>
        <p className="hrl-pref__ayuda">{paleta.description}. Los colores de los estados (bien, atención, error) significan lo mismo en todas.</p>
        <PalettePicker
          options={paletas}
          value={prefs.palette}
          onChange={(v) => {
            onPrefs({ palette: v });
            setAnuncio(`Paleta ${paletas.find((p) => p.value === v).label}`);
          }}
        />
      </div>
      )}

      {ver('contraste') && (
      <div className="hrl-pref__opcion">
        <p className="hrl-pref__nombre">Contraste</p>
        <p className="hrl-pref__ayuda">Texto y bordes más marcados. Útil con poca vista o con una pantalla con reflejos.</p>
        <SegmentedControl
          label="Contraste"
          options={CONTRASTES}
          value={prefs.contrast}
          onChange={(v) => {
            onPrefs({ contrast: v });
            setAnuncio(`Contraste ${NOMBRE_CONTRASTE[v]}`);
          }}
        />
      </div>
      )}

      {ver('texto') && (
      <div className="hrl-pref__opcion">
        <p className="hrl-pref__nombre">
          Tamaño del texto <span className="hrl-pref__valor">{porcentaje(prefs.textScale)}</span>
        </p>
        <p className="hrl-pref__ayuda">Agranda el texto de toda la interfaz. Para agrandar también los controles, use el zoom del navegador.</p>
        <SegmentedControl
          label="Tamaño del texto"
          options={TAMANOS_TEXTO.map((n) => ({
            value: n,
            ariaLabel: `Texto al ${porcentaje(n)}`,
            /* Cada «A» se ve al tamaño que produce, sin importar el actual. */
            label: <span aria-hidden="true" style={{ fontSize: `calc(var(--text-md, 14px) * ${n} / var(--hrl-escala-texto, 1))` }}>A</span>,
          }))}
          value={prefs.textScale}
          onChange={(v) => {
            onPrefs({ textScale: v });
            setAnuncio(`Texto al ${porcentaje(v)}`);
          }}
        />
      </div>
      )}

      {ver('densidad') && (
      <div className="hrl-pref__opcion">
        <p className="hrl-pref__nombre">Densidad</p>
        <p className="hrl-pref__ayuda">Compacta muestra más datos en una sola vista. Cómoda da más aire a tarjetas, filas y controles. El texto no cambia.</p>
        <SegmentedControl
          label="Densidad"
          options={DENSIDADES}
          value={prefs.density}
          onChange={(v) => {
            onPrefs({ density: v });
            setAnuncio(v === 'compact' ? 'Densidad compacta' : 'Densidad cómoda');
          }}
        />
      </div>
      )}

      {ver('enlaces') && (
      <Switch
        label="Subrayar enlaces"
        description={prefs.underlineLinks ? 'Los enlaces se subrayan' : 'Los enlaces se distinguen por su color'}
        checked={prefs.underlineLinks}
        onChange={(v) => {
          onPrefs({ underlineLinks: v });
          setAnuncio(v ? 'Enlaces subrayados' : 'Enlaces sin subrayar');
        }}
      />
      )}

      {cambiado && (
        <Button
          tone="link"
          className="hrl-pref__restablecer"
          onClick={() => {
            onRestablecer();
            setAnuncio('Apariencia restablecida');
          }}
        >
          Restablecer
        </Button>
      )}
      <p className="hrl-oculto-visual" aria-live="polite">{anuncio}</p>
    </section>
  );
}

/* Personalización: apariencia y accesibilidad. Se abre con el engranaje de la
   barra. La cuenta (quién es, cambiar de ámbito, cerrar sesión) está en el
   menú del perfil, al pie del menú lateral: así cada botón hace una sola cosa. */
function PreferencesDrawer({ onClose, leaving, tema, onTema, prefs, onPrefs, onRestablecer, institutional }) {
  return (
    <aside
      className={`hrl-drawer hrl-drawer--profile${leaving ? ' hrl-drawer--saliendo' : ''}`}
      role="dialog"
      aria-label="Personalización"
    >
      <div className="hrl-drawer__head">
        <h2>Personalización</h2>
        <button type="button" className="hrl-iconbtn" onClick={onClose} aria-label="Cerrar">
          <Icon name="sh-close" size={18} />
        </button>
      </div>

      <div className="hrl-perfil__cuerpo">
        <Preferencias tema={tema} onTema={onTema} prefs={prefs} onPrefs={onPrefs} onRestablecer={onRestablecer} institutional={institutional} />
      </div>
    </aside>
  );
}

/* Layout maestro: menú lateral replegable (marca y botón de replegar arriba,
   la cuenta al pie), barra superior (las vistas al centro; notificaciones y
   personalización al final), cajones de notificaciones y de personalización,
   y al principio del contenido la cabecera de la página y el aviso del momento.
   Todo lo que muestra llega por props; no consulta nada.

     navItems  { id, label, icon, group?, badge?, href? }[]
     collapsibleGroups  títulos de `group` que se pliegan y despliegan con un
               clic en su rótulo; se abren solos si contienen la pantalla
               activa. Pásalo como constante: el menú está memorizado
     user      { name, email?, role?, avatar? }: al pie del menú lateral. Al
               pulsarlo se abre el menú de la cuenta: `accountItems`, la
               personalización y «Cerrar sesión»
     accountItems  ítems de DropdownMenu propios del sistema para ese menú (por
               ejemplo, cambiar de ámbito)
     logo      nodo libre para la marca; si se omite, el escudo del hospital con
               su nombre y el de `brand`. `logo={null}` deja el menú sin marca
     brand     nombre del sistema, bajo el del hospital; el kit no lo sabe
     title, subtitle, breadcrumbs
               la cabecera de la página (PageHeader): la ruta encima, el título
               grande y el mensaje debajo
     back      { label, onClick }: el regreso junto al título (PageHeader, 2.2.0)
     date      la fecha, a la derecha de la cabecera; la decide la aplicación
     actions   controles de la cabecera (y destino de PageActions)
     notice    nodo bajo la cabecera: el aviso del momento (MascotAlert)
     banner    { status?, actions?, clock? }: compatibilidad con 1.10. Su estado
               y sus acciones van a la cabecera; `mascot` no se dibuja
     tabs      { items: { id, label }[], active, onSelect, label? }: las vistas,
               en la píldora del centro de la barra. Sin `tabs`, el centro es el
               destino de PageTabs, y si nadie lo llena queda libre
     primaryAction  { icon, label, description?, onClick }: botón de crear al
               inicio de la barra (opcional)
     themeKey  clave con la que se recuerda el modo oscuro
     commands  (2.5.0) activa la búsqueda global (CommandPalette): la lupa de
               la barra y Ctrl+K. Trae solas las pantallas del menú y la
               personalización; `true` no agrega nada más, y una lista
               [{ id, label, group?, icon?, hint?, keywords?, onSelect }] suma
               las acciones del sistema
     commandsKey  clave de lo reciente de la búsqueda (por omisión, la de
               themeKey con «_recientes»)
     mobileTabs  (2.5.0) ids de `navItems` (hasta 4) que van en una barra de
               pestañas al pie en pantallas estrechas, al alcance del pulgar.
               Se suman «Buscar» (si hay `commands`) y «Menú», que abre el
               menú completo. En escritorio no se ve. Cada entrada puede
               traer `shortLabel`, su nombre corto para la pestaña
     navSearch  (2.7.0) un buscador encima del menú lateral que filtra los
               módulos mientras se escribe (nombre, grupo y `keywords` de cada
               entrada). Intro abre el primero, las flechas recorren los que
               quedan, Esc borra. `true` o { placeholder }. Plegado, queda una
               lupa que despliega el menú con el foco en el buscador
     preferencesKey  clave de contraste, tamaño del texto, densidad y
               subrayado de enlaces (usePreferences); por defecto, la de themeKey con «_prefs»
     institutionalPalette  (2.9.0) { swatch, label?, description?, base? }: la
               paleta de la institución. Pasa a ser la primera de la
               personalización y la que ve quien no eligió otra. `base` es
               una de PALETTES; sin ella, el sistema pone sus colores sobre
               data-paleta-hrl="institucional" (ver preferences.js) */
/* El id del contenido principal: el destino del enlace «Saltar al contenido».
   Exportado para que la aplicación lleve el foco ahí al cambiar de pantalla. */
export const ID_CONTENIDO = 'contenido-principal';

/* Por debajo de este ancho el menú lateral es un cajón (tokens.css). */
const ANCHO_MOVIL = 899;

export function AppShell({
  navItems = [],
  collapsibleGroups,
  active,
  onSelect,
  title,
  back,
  subtitle,
  breadcrumbs,
  date,
  actions,
  notice,
  banner,
  primaryAction,
  tabs,
  user,
  accountItems = [],
  logo,
  brand,
  themeKey,
  preferencesKey,
  institutionalPalette,
  notifications = [],
  onSignOut,
  panelLeaving,
  commands,
  commandsKey,
  mobileTabs,
  navSearch,
  children,
}) {
  const [buscarOpen, setBuscarOpen] = useState(false);
  const [consultaMenu, setConsultaMenu] = useState('');
  const campoMenu = useRef(null);
  const idNav = useId();
  const [notifOpen, setNotifOpen] = useState(false);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [tab, setTab] = useState('Todas');
  const [leidas, setLeidas] = useState({});
  /* La preferencia se recuerda entre sesiones: quien trabaja en pantallas
     pequeñas deja el menú replegado y no quiere repetir el gesto cada vez. */
  const [plegado, setPlegado] = useState(() => localStorage.getItem('hrl_menu') === 'plegado');
  /* En pantallas estrechas el menú no se pliega: es un cajón que se abre sobre
     el contenido. Estado aparte, para no tocar la preferencia de escritorio. */
  const [menuMovil, setMenuMovil] = useState(false);
  const [tema, setTema] = useState(() => readTheme(themeKey));
  const [prefs, cambiarPrefs, restablecerPrefs] = usePreferences(preferencesKey ?? `${themeKey ?? 'hrl_theme'}_prefs`, { institutional: institutionalPalette });

  /* Se aplica también en el primer render: el atributo vive en <html>, fuera
     del árbol de React. */
  useEffect(() => {
    applyTheme(tema, themeKey);
  }, [tema, themeKey]);

  /* Alto real de la barra superior: un panel con lateral fijo lo necesita para
     anclar su propio `sticky` justo debajo. Se mide en vez de adivinarlo,
     porque la barra baja a dos filas en pantallas medianas (las vistas pasan
     debajo). Vive en <html>, fuera del árbol de React, igual que el tema. */
  const topbarRef = useRef(null);
  const mainRef = useRef(null);
  /* Dónde empezaba el contenido antes de plegar o desplegar: se mide en el
     momento del clic, así vale aunque un sistema cambie el ancho del menú. */
  const inicioContenido = useRef(null);
  useLayoutEffect(() => {
    const main = mainRef.current;
    if (inicioContenido.current == null || !main) return;
    const desde = inicioContenido.current - main.getBoundingClientRect().left;
    inicioContenido.current = null;
    deslizarContenido(main, desde);
  }, [plegado]);
  useEffect(() => {
    const el = topbarRef.current;
    if (!el) return undefined;
    const medir = () => {
      document.documentElement.style.setProperty('--hrl-topbar-h', `${el.offsetHeight}px`);
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const abierto = notifOpen || prefsOpen;

  useEffect(() => {
    if (!menuMovil) return undefined;
    const alTeclear = (e) => {
      if (e.key === 'Escape') setMenuMovil(false);
    };
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [menuMovil]);

  /* El enlace de salto mueve el foco al contenido sin tocar la URL: muchas
     aplicaciones usan el hash para sus rutas, y `#contenido-principal` las
     rompería. */
  const saltarAlContenido = (e) => {
    e.preventDefault();
    document.getElementById(ID_CONTENIDO)?.focus();
  };

  /* Quien abrió un cajón recupera el foco al cerrarlo (§ 3.1). */
  const disparador = useRef(null);

  /* Antes del efecto que lo usa: `close` es una constante y no se iza. */
  const ocultar = useCallback(() => {
    setNotifOpen(false);
    setPrefsOpen(false);
    const el = disparador.current;
    disparador.current = null;
    if (el) requestAnimationFrame(() => devolverFoco(el));
  }, []);
  const { leaving, close } = useExitAnimation(ocultar);
  useBackClose(abierto, close);
  useBackClose(menuMovil, () => setMenuMovil(false));

  useEffect(() => {
    if (!abierto) return undefined;
    const alTeclear = (e) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [abierto, close]);

  const lista = notifications.map((n) => ({ ...n, unread: n.unread && !leidas[n.id] }));
  const noLeidas = lista.filter((n) => n.unread).length;

  const cambiarTema = (siguiente) => setTema(siguiente);

  const esEstrecha = () => typeof window !== 'undefined' && window.matchMedia?.(`(max-width: ${ANCHO_MOVIL}px)`).matches;

  const alternarMenu = () => {
    if (esEstrecha()) {
      setMenuMovil((v) => !v);
      return;
    }
    inicioContenido.current = mainRef.current?.getBoundingClientRect().left ?? null;
    setPlegado((v) => {
      localStorage.setItem('hrl_menu', v ? 'desplegado' : 'plegado');
      return !v;
    });
  };

  /* Estable entre pintadas, para que el menú memorizado no se repinte. Al
     elegir se borra la búsqueda del menú: al volver, se ve el menú entero. */
  const alElegir = useCallback(
    (id) => {
      setMenuMovil(false);
      setConsultaMenu('');
      onSelect?.(id);
    },
    [onSelect],
  );

  const conBuscadorMenu = Boolean(navSearch);
  const buscandoEnMenu = conBuscadorMenu && consultaMenu.trim() !== '';
  const modulosVisibles = useMemo(
    () => (buscandoEnMenu ? filterNavItems(navItems, consultaMenu) : navItems),
    [buscandoEnMenu, navItems, consultaMenu],
  );
  /* Intro en el buscador abre el primero que coincide, como lo haría un clic:
     un enlace (`href`) se sigue y un botón llama a onSelect. */
  const elegirPrimero = () => {
    const primero = modulosVisibles[0];
    if (!buscandoEnMenu || !primero) return;
    if (primero.href && !onSelect) {
      window.location.assign(primero.href);
      return;
    }
    alElegir(primero.id);
  };
  const bajarAlPrimero = () => {
    document.getElementById(idNav)?.querySelector('.hrl-nav-item')?.focus();
  };
  /* Plegado no cabe el campo: la lupa despliega el menú y deja el foco en él. */
  const enfocarAlDesplegar = useRef(false);
  useEffect(() => {
    if (!plegado && enfocarAlDesplegar.current) {
      enfocarAlDesplegar.current = false;
      campoMenu.current?.focus();
    }
  }, [plegado]);

  const abrirPreferencias = (el) => {
    disparador.current = el ?? null;
    setMenuMovil(false);
    setPrefsOpen(true);
    setNotifOpen(false);
  };

  /* Ctrl+K (⌘K) abre la búsqueda desde cualquier sitio, también con el foco
     en un campo: es el atajo que las personas ya conocen de otras apps. */
  const conBusqueda = Boolean(commands);
  useEffect(() => {
    if (!conBusqueda) return undefined;
    const atajo = (e) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setMenuMovil(false);
        setBuscarOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', atajo);
    return () => window.removeEventListener('keydown', atajo);
  }, [conBusqueda]);

  const comandos = useMemo(() => {
    if (!conBusqueda) return [];
    const pantallas = navItems.map((n) => ({
      id: `pantalla:${n.id}`,
      label: n.label,
      group: n.group ? `Ir a: ${n.group}` : 'Ir a',
      icon: n.icon,
      keywords: n.keywords,
      onSelect: () => {
        if (n.href && !onSelect) window.location.assign(n.href);
        else alElegir(n.id);
      },
    }));
    const propios = Array.isArray(commands) ? commands : [];
    const personalizar = {
      id: 'kit:personalizar',
      label: 'Abrir la personalización',
      group: 'Apariencia',
      icon: 'sh-gear',
      keywords: 'modo oscuro tema paleta colores contraste tamaño texto letra densidad enlaces',
      onSelect: () => abrirPreferencias(null),
    };
    return [...pantallas, ...propios, personalizar];
  }, [conBusqueda, navItems, commands, alElegir, onSelect]);

  /* Pestañas al pie en el teléfono: las pantallas pedidas que existen, a lo
     sumo cuatro (con «Buscar» y «Menú» no pasan de seis toques anchos). */
  const pestanasMovil = useMemo(
    () => (mobileTabs ?? []).map((id) => navItems.find((n) => n.id === id)).filter(Boolean).slice(0, conBusqueda ? 3 : 4),
    [mobileTabs, navItems, conBusqueda],
  );

  /* Un fragmento nuevo en cada pintada anularía el memo de la cabecera. */
  const accionesCabecera = useMemo(
    () => (banner?.actions || actions ? <>{banner?.actions}{actions}</> : null),
    [banner, actions],
  );

  const marca = logo === undefined ? <MarcaPorDefecto brand={brand} /> : logo;
  const nombreCuenta = user?.name ?? 'Sin sesión';
  const detalleCuenta = user?.role ?? user?.email;
  /* El nombre y el cargo se leen enteros en el menú (parten en varias líneas). El
     tooltip añade el correo y, plegado, dice de quién es el avatar. */
  const detalleCompleto = [user?.role, user?.email].filter(Boolean).join('. ') || nombreCuenta;

  const datosPerfil = (
    <>
      <span className="hrl-cuenta__avatar" aria-hidden="true">
        {user?.avatar ? <img className="hrl-avatar__foto" src={user.avatar} alt="" /> : iniciales(user?.name)}
      </span>
      <span className="hrl-cuenta__textos">
        <span className="hrl-cuenta__nombre">{nombreCuenta}</span>
        {detalleCuenta && <span className="hrl-cuenta__detalle">{detalleCuenta}</span>}
      </span>
    </>
  );
  /* Desplegado y con menú propio (`accountItems`) no hay tooltip: es un botón, y la
     burbuja salía encima del menú que acababa de abrir. */
  const perfil = accountItems.length && !plegado ? (
    <span className="hrl-cuenta__perfil">{datosPerfil}</span>
  ) : (
    <Tooltip as="span" focusable={false} placement={plegado ? 'right' : 'top'} title={nombreCuenta} body={detalleCompleto} style={{ minWidth: 0, flex: plegado ? undefined : 1, gap: 'inherit' }}>
      {datosPerfil}
    </Tooltip>
  );

  const vistas = tabs?.items?.length > 1;

  return (
    <div className="hrl-nuevo">
      <Sprite />
      <a className="hrl-saltar" href={`#${ID_CONTENIDO}`} onClick={saltarAlContenido}>
        Saltar al contenido
      </a>
      <div className={`hrl-shell${plegado ? ' hrl-shell--plegado' : ''}${menuMovil ? ' hrl-shell--menu-abierto' : ''}${pestanasMovil.length ? ' hrl-shell--con-pestanas' : ''}`}>
        <aside className="hrl-sidebar" aria-label="Menú principal">
          {marca && <div className="hrl-sidebar__logo">{marca}</div>}
          {conBuscadorMenu && (
            <>
              <BuscadorMenu
                consulta={consultaMenu}
                onConsulta={setConsultaMenu}
                onElegirPrimero={elegirPrimero}
                onBajar={bajarAlPrimero}
                campoRef={campoMenu}
                placeholder={navSearch?.placeholder ?? 'Buscar un módulo'}
                idNav={idNav}
              />
              <div className="hrl-sidebar__buscar-plegado">
                <button
                  type="button"
                  className="hrl-nav-item"
                  aria-label="Buscar en el menú"
                  onClick={() => {
                    enfocarAlDesplegar.current = true;
                    alternarMenu();
                  }}
                >
                  <Icon name="sh-search" />
                </button>
              </div>
              <p className="hrl-oculto-visual" aria-live="polite">
                {!buscandoEnMenu ? '' : modulosVisibles.length === 1 ? 'Un módulo coincide' : modulosVisibles.length ? `${modulosVisibles.length} módulos coinciden` : 'Ningún módulo coincide'}
              </p>
            </>
          )}
          {buscandoEnMenu && !modulosVisibles.length && (
            <div className="hrl-sidebar__vacio">
              <p>Ningún módulo se llama así.</p>
              {conBusqueda && (
                <Button
                  tone="ghost"
                  size="sm"
                  icon="sh-search"
                  onClick={() => {
                    setMenuMovil(false);
                    setBuscarOpen(true);
                  }}
                >
                  Buscar en todo el sistema
                </Button>
              )}
            </div>
          )}
          <SidebarNav navItems={modulosVisibles} active={active} onSelect={alElegir} plegado={plegado} collapsibleGroups={collapsibleGroups} buscando={buscandoEnMenu} campoRef={campoMenu} id={idNav} />
          {user && (
            <div className="hrl-sidebar__pie">
              {/* La cuenta: quién tiene la sesión y, al lado, cerrarla. La
                  personalización está en el engranaje de la barra. Solo si el
                  sistema da algo propio para la cuenta (`accountItems`: cambiar
                  de ámbito) el perfil abre un menú con eso. */}
              {accountItems.length ? (
                <div className="hrl-cuenta-caja">
                <DropdownMenu
                  label={`Cuenta de ${nombreCuenta}`}
                  align="left"
                  items={accountItems}
                  trigger={
                    <button type="button" className="hrl-cuenta hrl-cuenta--menu" aria-label={`Cuenta de ${nombreCuenta}: cambiar de ámbito`}>
                      {perfil}
                      <Icon name="sh-chevron-down" size={16} className="hrl-cuenta__mas" />
                    </button>
                  }
                />
                </div>
              ) : (
                <div className="hrl-cuenta">{perfil}</div>
              )}
              {onSignOut && (
                <Tooltip title="Cerrar sesión" body="Sale del sistema en este equipo. Lo que no se envió queda guardado como borrador." focusable={false}>
                  <button type="button" className="hrl-iconbtn hrl-salir" onClick={onSignOut} aria-label="Cerrar sesión">
                    <Icon name="sh-logout" size={19} />
                  </button>
                </Tooltip>
              )}
            </div>
          )}
        </aside>
        {menuMovil && <button type="button" className="hrl-sidebar__velo" onClick={() => setMenuMovil(false)} aria-label="Cerrar el menú" />}

        <div className="hrl-main" ref={mainRef}>
          <header className="hrl-topbar" ref={topbarRef}>
            <div className="hrl-topbar__row">
              <div className="hrl-topbar__inicio">
                {/* Replegar o extender el menú, al inicio de la barra, junto al
                    borde del menú que mueve. En pantallas estrechas abre el
                    menú como cajón. Sin tooltip a propósito: el gesto se explica
                    solo y el aviso estorbaba justo donde está el cursor. */}
                <button
                  type="button"
                  className={`hrl-barra-boton hrl-plegar${plegado ? ' hrl-plegar--plegado' : ''}`}
                  onClick={alternarMenu}
                  aria-label={menuMovil ? 'Cerrar el menú' : plegado ? 'Mostrar el menú lateral' : 'Replegar el menú lateral'}
                  aria-expanded={menuMovil || !plegado}
                >
                  <Icon name="sh-sidebar-collapse" size={19} />
                </button>
                {primaryAction && (
                  <Tooltip title={primaryAction.label} body={primaryAction.description ?? primaryAction.label} focusable={false}>
                    <button type="button" className="hrl-barra-boton hrl-barra-boton--primario" onClick={primaryAction.onClick} aria-label={primaryAction.label}>
                      <Icon name={primaryAction.icon ?? 'sh-plus'} size={20} />
                    </button>
                  </Tooltip>
                )}
              </div>

              {vistas ? (
                <TabsPill
                  items={tabs.items.map((v) => ({ key: v.id, label: v.label, href: v.href }))}
                  active={tabs.active}
                  onSelect={tabs.onSelect}
                  label={tabs.label ?? 'Vistas de la sección'}
                  current="page"
                />
              ) : (
                <div className="hrl-topbar__centro" id={PAGE_TABS_ID} />
              )}

              <div className="hrl-topbar__fin">
                {/* Ranura para controles del módulo activo. La llena el propio
                    módulo con un portal, para que la barra no tenga que saber
                    qué controles existen en cada panel. */}
                <div className="hrl-topbar__acciones" id="hrl-acciones-modulo" />
                {conBusqueda && (
                  <button
                    type="button"
                    className={`hrl-barra-boton hrl-buscar${buscarOpen ? ' hrl-bell--on' : ''}`}
                    onClick={() => setBuscarOpen(true)}
                    aria-label="Buscar"
                    aria-keyshortcuts="Control+K Meta+K"
                  >
                    <Icon name="sh-search" size={19} />
                    <span className="hrl-buscar__texto" aria-hidden="true">Buscar</span>
                    <kbd className="hrl-buscar__atajo" aria-hidden="true">Ctrl K</kbd>
                  </button>
                )}
                <Tooltip
                  title="Notificaciones"
                  body={noLeidas ? `${noLeidas} sin leer: plazos, envíos y observaciones de ahora.` : 'Plazos, envíos y observaciones de ahora.'}
                  focusable={false}
                >
                  <button
                    type="button"
                    className={`hrl-barra-boton hrl-bell${notifOpen ? ' hrl-bell--on' : ''}`}
                    onClick={(e) => {
                      disparador.current = e.currentTarget;
                      setNotifOpen((v) => !v);
                      setPrefsOpen(false);
                    }}
                    aria-label={`Notificaciones${noLeidas ? `: ${noLeidas} sin leer` : ''}`}
                  >
                    <Icon name="sh-bell" size={19} />
                    {noLeidas > 0 && <span className="hrl-bell__badge">{noLeidas}</span>}
                  </button>
                </Tooltip>
                <Tooltip title="Personalización" body="Modo oscuro, paleta de colores, contraste, tamaño del texto y subrayado de enlaces." focusable={false}>
                  <button
                    type="button"
                    className={`hrl-barra-boton${prefsOpen ? ' hrl-bell--on' : ''}`}
                    onClick={(e) => abrirPreferencias(e.currentTarget)}
                    aria-label="Personalización"
                  >
                    <Icon name="sh-gear" size={19} />
                  </button>
                </Tooltip>
              </div>
            </div>
          </header>

          {/* `main`, con id y enfocable: es el destino del enlace de salto y adonde la
              aplicación debe llevar el foco al cambiar de pantalla. */}
          <main id={ID_CONTENIDO} tabIndex={-1} className={`hrl-content${panelLeaving ? ' hrl-content--saliendo' : ''}`}>
            {title && (
              <CabeceraMemo
                title={title}
                back={back}
                description={subtitle}
                breadcrumbs={breadcrumbs}
                date={date}
                clock={banner?.clock}
                status={banner?.status}
                actions={accionesCabecera}
              />
            )}
            {notice && <div className="hrl-aviso-pagina">{notice}</div>}
            {children}
          </main>
        </div>

        {pestanasMovil.length > 0 && (
          <nav className="hrl-pestanas-movil" aria-label="Accesos rápidos">
            {pestanasMovil.map((n) => {
              const Etiqueta = n.href ? 'a' : 'button';
              return (
                <Etiqueta
                  key={n.id}
                  type={n.href ? undefined : 'button'}
                  href={n.href}
                  className={`hrl-pestanas-movil__item${n.id === active ? ' hrl-pestanas-movil__item--on' : ''}`}
                  aria-current={n.id === active ? 'page' : undefined}
                  onClick={() => alElegir(n.id)}
                >
                  <Icon name={n.icon} size={21} />
                  <span>{n.shortLabel ?? n.label}</span>
                  {n.badge != null && <span className="hrl-pestanas-movil__badge">{n.badge}</span>}
                </Etiqueta>
              );
            })}
            {conBusqueda && (
              <button type="button" className="hrl-pestanas-movil__item" onClick={() => setBuscarOpen(true)}>
                <Icon name="sh-search" size={21} />
                <span>Buscar</span>
              </button>
            )}
            <button
              type="button"
              className={`hrl-pestanas-movil__item${menuMovil ? ' hrl-pestanas-movil__item--on' : ''}`}
              onClick={() => setMenuMovil((v) => !v)}
              aria-expanded={menuMovil}
            >
              <Icon name="sh-more" size={21} />
              <span>Menú</span>
            </button>
          </nav>
        )}

        <CommandPalette open={buscarOpen} onClose={() => setBuscarOpen(false)} items={comandos} recentKey={commandsKey ?? `${themeKey ?? 'hrl_theme'}_recientes`} />

        {abierto && (
          <button
            type="button"
            className={`hrl-overlay${leaving ? ' hrl-overlay--saliendo' : ''}`}
            onClick={close}
            aria-label="Cerrar panel"
          />
        )}

        {notifOpen && (
          <NotificationsDrawer
            items={lista}
            tab={tab}
            onTab={setTab}
            onMarkAllRead={() => setLeidas(Object.fromEntries(notifications.map((n) => [n.id, true])))}
            onClose={close}
            leaving={leaving}
          />
        )}

        {prefsOpen && (
          <PreferencesDrawer
            onClose={close}
            leaving={leaving}
            tema={tema}
            onTema={cambiarTema}
            prefs={prefs}
            onPrefs={cambiarPrefs}
            onRestablecer={restablecerPrefs}
            institutional={institutionalPalette}
          />
        )}
      </div>
    </div>
  );
}
