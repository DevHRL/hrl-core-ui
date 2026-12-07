/* @hrl/core-ui/landing: la página pública de un sistema (2.2.0).

   Es un módulo aparte para que un sistema sin portada no cargue nada de esto:
   se importa de '@hrl/core-ui/landing' y su CSS de '@hrl/core-ui/landing.css',
   después de tokens.css. Usa los mismos tokens, iconos, logo y mascota que el
   resto del kit; no reemplaza ningún componente ni token. */
export { PublicShell, ID_CONTENIDO_PUBLICO } from './PublicShell.jsx';
export { Hero } from './Hero.jsx';
export { Section } from './Section.jsx';
export { ProcessSteps } from './ProcessSteps.jsx';
export { PersonCard, initialsOf } from './PersonCard.jsx';
export { PeopleCarousel } from './PeopleCarousel.jsx';
export { DocumentList } from './DocumentList.jsx';
