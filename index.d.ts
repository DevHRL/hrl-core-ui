/* Tipos de @hrl/core-ui (2.2.0). Los del módulo de la página pública están
   en landing.d.ts.

   El kit está escrito en JavaScript; estas declaraciones describen su API
   pública para el autocompletado y para los sistemas en TypeScript. Se
   mantienen a mano junto al catálogo (UI_CATALOG.md): la prueba de humo falla
   si el paquete exporta un nombre que aquí no está declarado, o al revés.

   Las props van con los nombres en inglés de la API; los comentarios, en
   español como el resto del kit. Donde el componente acepta un nodo cualquiera
   se declara ReactNode; donde el valor es una cadena de una lista, la lista. */

import type { ButtonHTMLAttributes, ComponentType, CSSProperties, ElementType, ReactElement, ReactNode, RefObject } from 'react';

/** El enlace del enrutador (React Router, etc.): recibe `href`, `className`, `children`… */
export type LinkComponent = ComponentType<any>;

type JSXResult = ReactElement | null;

/* ------------------------------------------------------------ comunes */

/** Tonos de estado que comparten Badge, la agenda y los medidores. */
export type Tone = 'ok' | 'info' | 'warn' | 'crit' | 'none' | 'violet';
export type MascotState = 'idle' | 'thinking' | 'done' | 'problem' | 'sleeping';
export type LoginBackdrop = 'dawn' | 'morning' | 'afternoon' | 'dusk' | 'lit-night' | 'night';
export type StepStatus = 'empty' | 'partial' | 'ok' | 'error' | 'review';
export type Gap = 1 | 2 | 3 | 4 | 5 | 6;

export interface Breadcrumb {
  label: ReactNode;
  href?: string;
}

export interface HeaderStatus {
  icon?: string;
  label: ReactNode;
  detail?: ReactNode;
  tone?: 'warning' | string;
}

/* ---------------------------------------------------------- primitivos */

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  tone?: 'cta' | 'blue' | 'ghost' | 'danger' | 'plain' | 'link';
  size?: 'md' | 'sm';
  icon?: string;
  loading?: boolean;
  loadingText?: string;
  type?: 'button' | 'submit' | 'reset';
  children?: ReactNode;
}
export function Button(props: ButtonProps): JSXResult;

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: string;
  'aria-label': string;
  tone?: 'plain' | 'action';
}
export function IconButton(props: IconButtonProps): JSXResult;

export interface SelectOption {
  value: string | number;
  label: ReactNode;
}

export interface InputProps {
  label: string;
  kind?: 'text' | 'number' | 'date' | 'time' | 'month' | 'password' | 'select' | 'textarea' | (string & {});
  placeholder?: string;
  required?: boolean;
  searchIcon?: boolean;
  hint?: ReactNode;
  info?: ReactNode;
  error?: ReactNode;
  options?: SelectOption[];
  groups?: { label: string; options: SelectOption[] }[];
  value?: string | number;
  onChange?: (event: { target: { value: string } }) => void;
  autoComplete?: string;
  autoFocus?: boolean;
  disabled?: boolean;
  labelHidden?: boolean;
  /** kind="textarea": alto inicial, contador y crecimiento con el texto. */
  rows?: number;
  maxLength?: number;
  autoGrow?: boolean;
}
export function Input(props: InputProps): JSXResult;

export interface CompactSelectProps {
  options?: (SelectOption | string)[];
  value?: string | number;
  onChange?: (event: { target: { value: string } }) => void;
  disabled?: boolean;
  'aria-label': string;
  width?: number | string;
}
export function CompactSelect(props: CompactSelectProps): JSXResult;

export function Badge(props: { label?: ReactNode; tone?: Tone }): JSXResult;

export interface CardProps {
  title?: ReactNode;
  subtitle?: ReactNode;
  total?: ReactNode;
  /** Se acepta pero ya no se dibuja (1.11.0): fija --accent dentro. */
  accent?: string;
  /** Se acepta pero ya no se dibuja (1.11.0). */
  icon?: string;
  meta?: ReactNode;
  actions?: ReactNode;
  flush?: boolean;
  wide?: boolean;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** La tarjeta lleva a otra pantalla: el título es el enlace (o el botón). */
  href?: string;
  onOpen?: () => void;
  linkComponent?: LinkComponent;
  children?: ReactNode;
}
export function Card(props: CardProps): JSXResult;

interface LayoutBase {
  gap?: Gap;
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  [rest: string]: unknown;
}
export function Stack(
  props: LayoutBase & {
    direction?: 'column' | 'row';
    align?: 'start' | 'center' | 'end' | 'stretch' | 'baseline';
    justify?: 'start' | 'center' | 'end' | 'between';
    wrap?: boolean;
  },
): JSXResult;
export function Grid(props: LayoutBase & { min?: number; columns?: number }): JSXResult;
export function Mosaic(props: LayoutBase & { min?: number; stacked?: boolean }): JSXResult;

export function HrlLogo(props: {
  variant?: 'full' | 'mark';
  width?: number | string;
  label?: string;
  className?: string;
  style?: CSSProperties;
}): JSXResult;

export const MASCOT_STATES: readonly MascotState[];
export function Mascot(props: {
  state?: MascotState;
  size?: 'sm' | 'md' | 'lg' | 'xl' | number;
  mouth?: boolean;
  interactive?: boolean;
  onReact?: (reaction: 'tap' | 'squeeze' | 'dizzy') => void;
  label?: string;
  className?: string;
  style?: CSSProperties;
}): JSXResult;

export function MascotAlert(props: {
  state?: MascotState;
  tone?: 'info' | 'success' | 'warning' | 'danger';
  label?: ReactNode;
  icon?: string;
  title: ReactNode;
  children?: ReactNode;
  actions?: ReactNode;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  className?: string;
}): JSXResult;

interface LoginLabels {
  [key: string]: string | undefined;
}
export const LOGIN_BACKDROPS: readonly LoginBackdrop[];
export function backdropForHour(hour: number): LoginBackdrop;
export function LoginScreen(props: {
  systemName?: ReactNode;
  onSubmit: (data: { username: string; password: string; remember?: boolean }) => unknown;
  backdrop?: 'auto' | 'none' | LoginBackdrop;
  labels?: LoginLabels;
  footer?: ReactNode;
  remember?: { label: ReactNode; hint?: ReactNode; defaultChecked?: boolean };
}): JSXResult;
export function ChangePasswordScreen(props: {
  systemName?: ReactNode;
  onSubmit: (data: { current: string; next: string }) => unknown;
  backdrop?: 'auto' | 'none' | LoginBackdrop;
  minLength?: number;
  labels?: LoginLabels;
  footer?: ReactNode;
  rules?: PasswordRule[];
}): JSXResult;

export interface TrendPoint {
  label: string;
  value: number | null;
  title?: string;
}
export function StatCard(props: {
  label?: ReactNode;
  value?: ReactNode;
  note?: ReactNode;
  severity?: 'neutral' | 'normal' | 'suspect' | 'abnormal' | 'nodata';
  percent?: number;
  delay?: number;
  info?: ReactNode;
  onClick?: () => void;
  trend?: { points: TrendPoint[]; label?: string; format?: (n: number) => string };
}): JSXResult;

export function Alert(props: {
  tone?: 'info' | 'success' | 'warning' | 'error';
  title?: ReactNode;
  action?: ReactNode;
  children?: ReactNode;
}): JSXResult;

export function Dialog(props: {
  title: ReactNode;
  subtitle?: ReactNode;
  onClose: () => void;
  maxWidth?: number;
  size?: 'md' | 'full';
  initialFocus?: RefObject<HTMLElement | null>;
  closeButton?: boolean;
  footer?: ReactNode;
  children?: ReactNode;
}): JSXResult;

export function DetailDialog(props: {
  tone?: Tone | string;
  toneText?: string;
  icon?: string;
  badge?: ReactNode;
  title?: ReactNode;
  subtitle?: ReactNode;
  fields?: ReactNode;
  block?: { title: ReactNode; text: ReactNode };
  aside?: ReactNode;
  onClose: () => void;
  note?: ReactNode;
}): JSXResult;
export function Field(props: { k: ReactNode; v: ReactNode; mono?: boolean }): JSXResult;
export function Timeline(props: {
  title?: ReactNode;
  items?: { date?: ReactNode; [key: string]: unknown }[];
  status?: 'ok' | 'loading' | 'error' | string;
  empty?: ReactNode;
  messages?: Record<string, ReactNode>;
}): JSXResult;

export function Tooltip(props: {
  title?: ReactNode;
  body?: ReactNode;
  children?: ReactNode;
  as?: ElementType;
  focusable?: boolean;
  placement?: 'top' | 'right';
  style?: CSSProperties;
}): JSXResult;
export function FloatingTip(props: { tip: FloatingTipState | null }): JSXResult;
export function InfoTip(props: {
  label: string;
  title?: ReactNode;
  body?: ReactNode;
  children?: ReactNode;
  size?: number;
  className?: string;
}): JSXResult;
export function DataTip(props: {
  open?: boolean;
  anchor?: { x: number; y?: number; top?: number; bottom?: number };
  label?: ReactNode;
  value?: ReactNode;
  detail?: ReactNode;
  children?: ReactNode;
  hint?: ReactNode;
  expanded?: boolean;
  id?: string;
}): JSXResult;

export function TruncatedText(props: { text?: ReactNode; width?: number | string; label?: string; empty?: ReactNode }): JSXResult;

export function Tabs(props: {
  tabs: { key: string; label: ReactNode }[];
  active: string;
  onChange: (key: string) => void;
  alerts?: Record<string, boolean | number>;
  style?: CSSProperties;
}): JSXResult;

export function Toast(props: { message: ReactNode; onClose: () => void; duration?: number }): JSXResult;

export function Checkbox(props: {
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  label?: ReactNode;
  'aria-label'?: string;
  disabled?: boolean;
}): JSXResult;

export function Switch(props: {
  label: ReactNode;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  description?: ReactNode;
  className?: string;
}): JSXResult;

export function SegmentedControl<V = string | number>(props: {
  label: string;
  options?: { value: V; label: ReactNode; ariaLabel?: string }[];
  value?: V;
  onChange?: (value: V) => void;
  className?: string;
}): JSXResult;

export function NumberCell(props: {
  value: number | null;
  onChange?: (value: number | null) => void;
  'aria-label': string;
  width?: number;
  error?: boolean;
  disabled?: boolean;
  suffix?: ReactNode;
  placeholder?: string;
}): JSXResult;

export interface Step {
  key: string;
  title: ReactNode;
  note?: ReactNode;
  status?: StepStatus;
  disabled?: boolean;
}
export function Steps(props: { steps?: Step[]; active?: string; onChange?: (key: string) => void; label?: string; summary?: boolean | ReactNode }): JSXResult;
export function ProgressSteps(props: { steps?: Step[]; active?: string; label?: string }): JSXResult;

export function SelectionStrip(props: {
  items?: { key: string; title: ReactNode; subtitle?: ReactNode; marked?: boolean; tip?: ReactNode; description?: ReactNode }[];
  active?: string;
  onChange?: (key: string) => void;
  label?: string;
}): JSXResult;

export interface DropdownItem {
  id: string;
  label?: ReactNode;
  icon?: string;
  onSelect?: () => void;
  tone?: 'danger' | string;
  disabled?: boolean;
  separator?: boolean;
}
export function DropdownMenu(props: {
  trigger: ReactNode;
  items?: DropdownItem[];
  align?: 'left' | 'right';
  label?: string;
}): JSXResult;

export function Skeleton(props: { width?: number | string; height?: number | string; radius?: string; style?: CSSProperties }): JSXResult;
export function SkeletonRows(props: { rows?: number; columns?: number }): JSXResult;
export function Spinner(props: { text?: ReactNode; height?: number }): JSXResult;
export function EmptyState(props: { icon?: string; tone?: string; title: ReactNode; body?: ReactNode; children?: ReactNode }): JSXResult;

/* ---------------------------------------------------------------- datos */

export interface Column<Row = any> {
  key: string;
  label: ReactNode;
  width?: number | string;
  align?: 'left' | 'right' | 'center';
  sortable?: boolean;
  numeric?: boolean;
  tooltip?: ReactNode;
  render?: (row: Row) => ReactNode;
  group?: string;
  groupTooltip?: ReactNode;
}
export interface SortState {
  key: string;
  dir: 'asc' | 'desc';
}
export interface DataTableProps<Row = any> {
  columns: Column<Row>[];
  rows: Row[];
  sort?: SortState | null;
  onSortChange?: (sort: SortState) => void;
  rowKey?: (row: Row) => string | number;
  legend?: ReactNode;
  empty?: ReactNode;
  changing?: boolean;
  rowClass?: (row: Row) => string | undefined;
  loading?: boolean;
  loadingRows?: number;
}
export function DataTable<Row = any>(props: DataTableProps<Row>): JSXResult;
export function PaginatedTable<Row = any>(
  props: Omit<DataTableProps<Row>, 'changing' | 'rowClass' | 'loadingRows'> & {
    accent?: string;
    perPage?: number;
    presorted?: boolean;
    resizable?: boolean;
  },
): JSXResult;

export interface PaginationState<Row = any> {
  pageRows: Row[];
  page: number;
  pages: number;
  total: number;
  goTo: (page: number) => void;
  changing: boolean;
  hasPages: boolean;
  [key: string]: unknown;
}
export function Paginator(props: { state: PaginationState; accent?: string }): JSXResult;
export function Pagination(props: {
  page?: number;
  totalPages?: number;
  perPage?: number;
  totalItems?: number;
  accent?: string;
  onChange?: (page: number) => void;
  onPerPageChange?: (perPage: number) => void;
  sizes?: readonly number[];
}): JSXResult;
export function usePagination<Row = any>(rows: Row[], perPage?: number): PaginationState<Row>;
export const ROWS_PER_PAGE: number;
export const PAGE_SIZES: readonly number[];
export function sortRows<Row = any>(rows: Row[], sort: SortState | null | undefined, columns: Column<Row>[]): Row[];
export function nextSort(sort: SortState | null | undefined, column: Column): SortState;

/* ------------------------------------------------------------- gráficos */

export function GaugeArc(props: { value: number; color?: string; label?: ReactNode }): JSXResult;
export function Sparkline(props: { values: number[]; color?: string; height?: number }): JSXResult;
export function StackedBars(props: {
  labels: string[];
  series: { name: string; values: number[]; color?: string }[];
  height?: number;
  emptyLabel?: ReactNode;
  unit?: string;
}): JSXResult;
export function SeriesBars(props: {
  points?: { key?: string; label: string; title?: string; value: number | null; detail?: ReactNode }[];
  color?: string;
  unit?: string;
  height?: number;
  format?: (n: number) => string;
  noDataLabel?: string;
  emptyTail?: ReactNode;
  label?: string;
}): JSXResult;
export function Funnel(props: { stages: { label: ReactNode; value: number; [key: string]: unknown }[] }): JSXResult;
export function Ranking(props: {
  rows: { label: ReactNode; value: number; color?: string; [key: string]: unknown }[];
  format?: (n: number) => string;
}): JSXResult;
export function SplitBar(props: { value: number; total: number; color?: string }): JSXResult;

/* ------------------------------------------------- agenda y programación */

export type DayStatus = 'full' | 'partial' | 'empty' | (string & {});
export function Calendar(props: {
  year: number;
  month: number;
  selected?: number;
  onSelect?: (day: number) => void;
  statusOf?: (day: number) => DayStatus;
  detailOf?: (day: number) => ReactNode;
  descriptionOf?: (day: number) => string;
  label?: string;
  legend?: boolean;
}): JSXResult;

export function Avatar(props: { name?: string; size?: 'sm' | 'md' | 'lg'; tone?: Tone; label?: string; src?: string }): JSXResult;

export function CapacityMeter(props: {
  total: number | null;
  segments?: { key: string; label: ReactNode; value: number; tone?: Tone }[];
  label: string;
  unit?: string;
  compact?: boolean;
  format?: (n: number) => string;
}): JSXResult;

export interface Slot {
  key: string;
  time: string;
  status: 'free' | 'taken' | 'held' | 'blocked' | 'past';
  extra?: ReactNode;
  note?: ReactNode;
  tip?: ReactNode;
  tone?: Tone;
}
export function SlotGrid(props: {
  slots?: Slot[];
  label: string;
  onSelect?: (slot: Slot) => void;
  selectable?: (slot: Slot) => boolean;
  selected?: string;
  legend?: boolean;
  empty?: ReactNode;
}): JSXResult;

export interface LegendItem {
  label: ReactNode;
  tone: Tone;
  outline?: boolean;
}
export interface ScheduleEntry {
  key: string;
  label: ReactNode;
  tone?: Tone;
  outline?: boolean;
  tip?: ReactNode;
  ariaLabel?: string;
  onSelect?: () => void;
}
export function ScheduleGrid<R = any, C = any>(props: {
  columns?: (C & { key: string; label: ReactNode; sublabel?: ReactNode; muted?: boolean })[];
  rows?: (R & { key: string; title: ReactNode; subtitle?: ReactNode })[];
  entriesOf?: (row: R, column: C) => ScheduleEntry[];
  label: string;
  rowHeader?: ReactNode;
  legend?: LegendItem[];
  empty?: ReactNode;
  loading?: boolean;
}): JSXResult;

export function DayTimeline(props: {
  rows?: {
    key: string;
    title: ReactNode;
    subtitle?: ReactNode;
    blocks: {
      key: string;
      start: string;
      end: string;
      label: ReactNode;
      detail?: ReactNode;
      tone?: Tone;
      outline?: boolean;
      tip?: ReactNode;
      onSelect?: () => void;
    }[];
  }[];
  start?: string;
  end?: string;
  step?: number;
  now?: string;
  label: string;
  legend?: LegendItem[];
  empty?: ReactNode;
}): JSXResult;

export const TONES: Readonly<Record<Tone, { fg: string; bg: string; line: string }>>;
export function toneVars(tone: Tone, outline?: boolean): CSSProperties;

/* --------------------------------------------------------------- layout */

export interface NavItem {
  id: string;
  label: ReactNode;
  icon?: string;
  group?: string;
  badge?: ReactNode;
  href?: string;
}
export interface AppShellProps {
  navItems?: NavItem[];
  collapsibleGroups?: string[];
  active?: string;
  onSelect?: (id: string) => void;
  title?: ReactNode;
  subtitle?: ReactNode;
  breadcrumbs?: Breadcrumb[];
  date?: ReactNode;
  actions?: ReactNode;
  notice?: ReactNode;
  banner?: { status?: HeaderStatus; actions?: ReactNode; clock?: boolean; mascot?: MascotState };
  primaryAction?: { icon?: string; label: string; description?: ReactNode; onClick: () => void };
  tabs?: { items: { id: string; label: ReactNode }[]; active: string; onSelect: (id: string) => void; label?: string };
  user?: { name: string; email?: string; role?: ReactNode; avatar?: ReactNode };
  accountItems?: DropdownItem[];
  logo?: ReactNode | null;
  brand?: ReactNode;
  themeKey?: string;
  preferencesKey?: string;
  notifications?: { id: string; unread?: boolean; [key: string]: unknown }[];
  onSignOut?: () => void;
  panelLeaving?: boolean;
  linkComponent?: LinkComponent;
  children?: ReactNode;
}
export function AppShell(props: AppShellProps): JSXResult;
export const ID_CONTENIDO: string;

export function PageHeader(props: {
  title: ReactNode;
  description?: ReactNode;
  breadcrumbs?: Breadcrumb[];
  date?: ReactNode;
  clock?: boolean;
  status?: HeaderStatus;
  actions?: ReactNode;
  className?: string;
  linkComponent?: LinkComponent;
}): JSXResult;

export function PageBanner(props: {
  title: ReactNode;
  description?: ReactNode;
  breadcrumbs?: Breadcrumb[];
  clock?: boolean;
  status?: HeaderStatus;
  mascot?: MascotState;
  actions?: ReactNode;
  className?: string;
  linkComponent?: LinkComponent;
}): JSXResult;

export function PageActions(props: { children?: ReactNode }): JSXResult;
export const PAGE_ACTIONS_ID: string;

export function PageTabs(props: {
  tabs?: { key: string; label: ReactNode }[];
  active?: string;
  onChange?: (key: string) => void;
  label?: string;
  alerts?: Record<string, boolean | number>;
  linkComponent?: LinkComponent;
}): JSXResult;
export const PAGE_TABS_ID: string;

export function FilterBar(props: { children?: ReactNode; actions?: ReactNode; footer?: ReactNode; columns?: number | string }): JSXResult;

/* --------------------------------------------------- iconos y utilidades */

export function Icon(props: { name: string; size?: number; className?: string; style?: CSSProperties; title?: string }): JSXResult;
export function IconSprite(): JSXResult;
export function Sprite(): JSXResult;
export const ICONS: readonly string[];
export const ICON_ALIASES: Readonly<Record<string, string>>;
export const DEPRECATED: Readonly<{ icons: Readonly<Record<string, string>>; props: Readonly<Record<string, unknown>> }>;

export function variants(
  base: string,
  map?: Record<string, Record<string, string>>,
  defaults?: Record<string, string>,
): (options?: Record<string, string | undefined> & { className?: string }) => string;
export function cx(...parts: unknown[]): string;

export const preset: {
  color: Record<string, string>;
  colorOscuro: Record<string, string>;
  radius: Record<string, string>;
  shadow: Record<string, string>;
  text: Record<string, string>;
  weight: Record<string, string | number>;
  leading: Record<string, string | number>;
  font: Record<string, string>;
  duration: Record<string, string>;
  transition: Record<string, string>;
  touchTarget: Record<string, string>;
  space: Record<string, string>;
  [group: string]: Record<string, string | number>;
};
export function token(name: string, fallback?: string): string;
export function literalColor(name: string, theme?: 'claro' | 'oscuro'): string | undefined;
export function tokensToCss(options?: { selector?: string; selectorOscuro?: string }): string;

/* ---------------------------------------------------------------- hooks */

export const EXIT_MS: number;
export function useExitAnimation(onClose: () => void, ms?: number): { leaving: boolean; close: () => void };
export function useMountedWhile(open: boolean, ms?: number): { mounted: boolean; leaving: boolean };
export function useExpandedRows(
  ms?: number,
  options?: { single?: boolean },
): {
  isOpen: (key: string | number) => boolean;
  isLeaving: (key: string | number) => boolean;
  openCount: number;
  toggle: (key: string | number) => void;
  closeAll: () => void;
  clear: () => void;
  [key: string]: unknown;
};

export interface FloatingTipState {
  title?: ReactNode;
  body?: ReactNode;
  x: number;
  y: number;
  [key: string]: unknown;
}
export function useFloatingTip(): {
  tip: FloatingTipState | null;
  follow: (event: { clientX: number; clientY: number }, title?: ReactNode, body?: ReactNode) => void;
  anchor: (element: Element, title?: ReactNode, body?: ReactNode) => void;
  hide: () => void;
};

export type Theme = 'claro' | 'oscuro';
export function readTheme(key?: string): Theme;
export function applyTheme(theme: Theme, key?: string): void;

export interface Preferences {
  contrast: 'system' | 'standard' | 'high';
  textScale: 1 | 1.15 | 1.3 | 1.5;
  underlineLinks: boolean;
  density: 'compact' | 'comfortable';
}
export const PREFERENCE_DEFAULTS: Readonly<Preferences>;
export const PREFERENCE_OPTIONS: Readonly<{ [K in keyof Preferences]: readonly Preferences[K][] }>;
export function readPreferences(key: string): Preferences;
export function resolveContrast(prefs: Preferences): 'standard' | 'high';
export function applyPreferences(prefs: Preferences, key: string): void;
export function usePreferences(key: string): [prefs: Preferences, change: (prefs: Partial<Preferences>) => void, reset: () => void];

export function memoize<T>(key: string, fetcher: () => Promise<T>): Promise<T>;
export function invalidate(prefix: string): void;

/* ------------------------------------------------- 2.2.0: capas con foco */

export function Drawer(props: {
  title: ReactNode;
  subtitle?: ReactNode;
  onClose: () => void;
  actions?: ReactNode;
  footer?: ReactNode;
  width?: number;
  padded?: boolean;
  initialFocus?: RefObject<HTMLElement | null>;
  children?: ReactNode;
}): JSXResult;

/* ------------------------------------------------- 2.2.0: formularios */

export type ComboOption<V = string | number> = { value: V; label: string; description?: ReactNode; disabled?: boolean } | string;
interface ComboBase<V> {
  label?: string;
  options?: ComboOption<V>[];
  groups?: { label: string; options: ComboOption<V>[] }[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: ReactNode;
  onSearch?: (text: string) => void;
  loading?: boolean;
  onCreate?: (text: string) => void;
  createLabel?: (text: string) => ReactNode;
  required?: boolean;
  disabled?: boolean;
  error?: ReactNode;
  hint?: ReactNode;
  info?: ReactNode;
  labelHidden?: boolean;
}
export function Combobox<V = string | number>(
  props: ComboBase<V> & { value?: V | null; onChange?: (value: V | null) => void; clearable?: boolean; valueLabel?: string },
): JSXResult;
export function MultiCombobox<V = string | number>(
  props: ComboBase<V> & {
    value?: V[];
    onChange?: (value: V[]) => void;
    max?: number;
    doneLabel?: string;
    valueLabel?: (value: V) => string;
  },
): JSXResult;

export function RadioCards<V = string | number>(props: {
  label?: string;
  options?: { value: V; label: ReactNode; description?: ReactNode; icon?: string; disabled?: boolean }[];
  value?: V;
  onChange?: (value: V) => void;
  columns?: number;
  required?: boolean;
  disabled?: boolean;
  error?: ReactNode;
  hint?: ReactNode;
}): JSXResult;

export function FileInput(props: {
  label?: string;
  accept?: string;
  maxSize?: number;
  value?: File | null;
  onChange?: (file: File | null) => void;
  onReject?: (reason: string) => void;
  preview?: 'image';
  buttonLabel?: string;
  dropLabel?: string;
  required?: boolean;
  disabled?: boolean;
  error?: ReactNode;
  hint?: ReactNode;
}): JSXResult;

export function DateField(props: {
  label?: string;
  /** Fecha ISO (aaaa-mm-dd) o ''. */
  value?: string;
  onChange?: (iso: string) => void;
  min?: string;
  max?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  error?: ReactNode;
  hint?: ReactNode;
}): JSXResult;

export interface ToastOptions {
  description?: ReactNode;
  id?: string;
  duration?: number;
}
type ShowToast = (title: ReactNode, options?: ToastOptions) => string;
export const toast: {
  success: ShowToast;
  error: ShowToast;
  info: ShowToast;
  warning: ShowToast;
  dismiss: (id?: string) => void;
};
export function ToastHost(): JSXResult;

/* ---------------------------------------------- 2.2.0: paleta de comandos */

export interface CommandItem {
  id: string;
  group?: string;
  label: string;
  hint?: string;
  icon?: string;
  keywords?: string[];
  mono?: boolean;
  onSelect: () => void;
}
export function CommandPalette(props: {
  open: boolean;
  onClose: () => void;
  items?: CommandItem[];
  filter?: boolean;
  onQueryChange?: (text: string) => void;
  loading?: boolean;
  maxPerGroup?: number;
  placeholder?: string;
  label?: string;
  emptyText?: (text: string) => ReactNode;
  help?: ReactNode;
  shortcut?: string;
}): JSXResult;
export function useCommandShortcut(onOpen: () => void, options?: { key?: string; enabled?: boolean }): void;
export const COMMAND_SHORTCUT: string;

/* ------------------------------------------------------ 2.2.0: acceso */

export interface PasswordRule {
  label: ReactNode;
  test: (value: string) => boolean;
}
export function AuthScreen(props: {
  backdrop?: 'auto' | 'none' | LoginBackdrop;
  systemName?: ReactNode;
  title?: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
}): JSXResult;
export function PasswordRules(props: { rules?: PasswordRule[]; value?: string; title?: ReactNode }): JSXResult;
