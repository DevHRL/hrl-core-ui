/* Tipos de @hrl/core-ui/landing (2.2.0): la página pública de un sistema.
   Se importa aparte del barril principal, con su hoja:

     import '@hrl/core-ui/landing.css';
     import { PublicShell, Hero, Section } from '@hrl/core-ui/landing';

   La prueba de humo falla si el módulo exporta un nombre que aquí no está
   declarado, o al revés. */

import type { ReactElement, ReactNode } from 'react';
import type { LinkComponent, LoginBackdrop, MascotState } from './index';

type JSXResult = ReactElement | null;

export interface PublicLink {
  href: string;
  label: ReactNode;
}

export const ID_CONTENIDO_PUBLICO: string;

export function PublicShell(props: {
  brand?: ReactNode;
  /** Anclas (#seccion) o rutas; la de la sección visible lleva aria-current. */
  links?: PublicLink[];
  cta?: { label: ReactNode; href?: string; onClick?: () => void };
  footer?: {
    columns?: { title: string; links?: PublicLink[]; children?: ReactNode }[];
    legal?: ReactNode;
  };
  /** La clave del modo oscuro del sistema: la portada respeta lo elegido. */
  themeKey?: string;
  linkComponent?: LinkComponent;
  /** `null` quita el logo del hospital. */
  logo?: ReactNode | null;
  children?: ReactNode;
}): JSXResult;

export function Hero(props: {
  id?: string;
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  aside?: ReactNode;
  mascot?: MascotState;
  backdrop?: 'band' | 'none' | 'auto' | LoginBackdrop;
}): JSXResult;

export function Section(props: {
  id?: string;
  eyebrow?: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  tone?: 'default' | 'band';
  align?: 'start' | 'center';
  children?: ReactNode;
}): JSXResult;

export function ProcessSteps(props: {
  steps?: { title: ReactNode; description?: ReactNode; icon?: string }[];
  orientation?: 'horizontal' | 'vertical';
  label?: string;
}): JSXResult;

export function initialsOf(name?: string): string;
export function PersonCard(props: {
  name: string;
  role?: ReactNode;
  photo?: string;
  description?: ReactNode;
  meta?: ReactNode;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  className?: string;
}): JSXResult;

export function PeopleCarousel(props: { label: string; perView?: number; children?: ReactNode }): JSXResult;

export function DocumentList(props: {
  items?: {
    title: ReactNode;
    href: string;
    description?: ReactNode;
    format?: string;
    size?: string;
    updated?: ReactNode;
    download?: boolean | string;
  }[];
  label?: string;
  empty?: ReactNode;
}): JSXResult;
