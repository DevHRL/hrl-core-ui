import { Button } from '../src/index.js';
import { DocumentList, Hero, PeopleCarousel, PersonCard, ProcessSteps, PublicShell, Section } from '../src/landing.js';
import '../landing.css';

export default { title: 'Público / Página pública' };

/* Contenido de ejemplo: una oficina que recibe trámites de investigación. */
const ANCLAS = [
  { href: '#inicio', label: 'Inicio' },
  { href: '#tramite', label: 'Trámite' },
  { href: '#equipo', label: 'Equipo' },
  { href: '#documentos', label: 'Documentos' },
];

const PASOS = [
  { title: 'Registre su protocolo', description: 'Complete el formulario en línea y adjunte el proyecto en PDF.' },
  { title: 'Revisión de la oficina', description: 'Se comprueba que esté completo; si falta algo, se le avisa por correo.' },
  { title: 'Evaluación del comité', description: 'El comité de ética emite su dictamen en un plazo de 30 días.' },
  { title: 'Constancia', description: 'Descargue la constancia de aprobación desde el sistema.' },
];

const EQUIPO = [
  { name: 'Dra. Ana María Torres', role: 'Jefa de la oficina', description: 'Coordina la docencia y la investigación del hospital.' },
  { name: 'Lic. Jorge Ramírez', role: 'Secretaría técnica', description: 'Recibe y revisa los expedientes.' },
  { name: 'Mg. Lucía Paredes', role: 'Comité de ética', description: 'Evalúa los protocolos con seres humanos.' },
  { name: 'Ing. Carlos Vela', role: 'Soporte del sistema', description: 'Ayuda con el acceso y la carga de archivos.' },
  { name: 'Dr. Martín Soria', role: 'Comité de investigación', description: 'Revisa la pertinencia y la metodología.' },
];

const DOCUMENTOS = [
  { title: 'Reglamento de investigación', description: 'Normas para presentar y ejecutar un proyecto.', href: '#reglamento', format: 'PDF', size: '1,2 MB', updated: 'Actualizado en marzo de 2026' },
  { title: 'Formato de consentimiento informado', href: '#consentimiento', format: 'DOCX', size: '84 KB' },
  { title: 'Guía para registrar un protocolo', href: '#guia', format: 'PDF', size: '640 KB' },
];

export const PaginaCompleta = () => (
  <PublicShell
    brand="Oficina de ejemplo"
    links={ANCLAS}
    cta={{ label: 'Ingresar', href: '#ingresar' }}
    footer={{
      columns: [
        { title: 'La oficina', links: [{ href: '#tramite', label: 'Cómo presentar un protocolo' }, { href: '#documentos', label: 'Documentos' }] },
        { title: 'Contacto', children: <><p>Av. Ejemplo 123, Iquitos</p><p>Lunes a viernes, de 8:00 a 14:00</p></> },
      ],
      legal: '© 2026 Hospital Regional de Loreto',
    }}
  >
    <Hero
      eyebrow="Hospital Regional de Loreto"
      title="Presente su investigación sin papeleo"
      description="Registre su protocolo, siga su evaluación y descargue la constancia desde un solo lugar."
      actions={
        <>
          <Button tone="cta">Registrar un protocolo</Button>
          <Button tone="ghost">Ver el trámite</Button>
        </>
      }
      mascot="idle"
    />
    <Section id="tramite" eyebrow="Trámite" title="Cuatro pasos, de principio a fin" description="Cada paso le llega por correo; no hace falta venir a la oficina.">
      <ProcessSteps steps={PASOS} />
    </Section>
    <Section id="equipo" tone="band" eyebrow="Equipo" title="Quiénes lo atienden">
      <PeopleCarousel label="Equipo de la oficina">
        {EQUIPO.map((p) => <PersonCard key={p.name} {...p} />)}
      </PeopleCarousel>
    </Section>
    <Section id="documentos" eyebrow="Documentos" title="Para descargar" actions={<Button tone="ghost" icon="sh-folder">Ver todos</Button>}>
      <DocumentList items={DOCUMENTOS} />
    </Section>
  </PublicShell>
);

/* El hero en sus fondos: la banda verde de PageBanner, la fachada del
   hospital (aquí la del atardecer; con 'auto' sigue la hora) y la tarjeta
   blanca. */
const acciones = (
  <>
    <Button tone="cta">Ingresar</Button>
    <Button tone="ghost">Conocer más</Button>
  </>
);

export const HeroFondos = () => (
  <div className="hrl-nuevo hrl-publico">
    <Hero id="banda" eyebrow="Banda" title="El degradado de la marca" description="Con las ondas de PageBanner." actions={acciones} mascot="done" />
    <Hero id="fachada" eyebrow="Fachada" title="El hospital al atardecer" description="Un velo verde asegura el contraste del texto." actions={acciones} backdrop="dusk" />
    <Hero id="plano" eyebrow="Plano" title="Una tarjeta como las del sistema" description="Para portadas sobrias." actions={<Button tone="cta">Ingresar</Button>} backdrop="none" />
  </div>
);

export const PasosEnVertical = () => (
  <div className="hrl-nuevo hrl-publico">
    <Section title="Cómo se evalúa un protocolo">
      <ProcessSteps orientation="vertical" steps={PASOS} />
    </Section>
  </div>
);

/* Con tres personas caben todas: es una fila fija, sin botones. */
export const EquipoPequeno = () => (
  <div className="hrl-nuevo hrl-publico">
    <Section title="Comité de ética" align="center">
      <PeopleCarousel label="Comité de ética">
        {EQUIPO.slice(0, 3).map((p) => <PersonCard key={p.name} {...p} meta={<a href="#correo">Escribir un correo</a>} />)}
      </PeopleCarousel>
    </Section>
  </div>
);

export const SinDocumentos = () => (
  <div className="hrl-nuevo hrl-publico">
    <Section title="Documentos">
      <DocumentList items={[]} />
    </Section>
  </div>
);
