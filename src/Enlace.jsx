/* Un enlace del kit: `<a href>` o, si la aplicación lo pide, su propio
   componente de enlace (el `Link` de su enrutador) con la misma interfaz:
   recibe `href` y lo demás tal cual.

     <AppShell linkComponent={({ href, ...p }) => <Link to={href} {...p} />} />

   Sin `linkComponent`, nada cambia. Con él, el menú, las vistas y las migas
   navegan sin recargar la página en una aplicación de una sola página.

   No es API pública: lo usan AppShell, PageHeader, PageBanner y PageTabs. */
export function Enlace({ as: Componente, href, children, ...resto }) {
  if (Componente) {
    return (
      <Componente href={href} {...resto}>
        {children}
      </Componente>
    );
  }
  return (
    <a href={href} {...resto}>
      {children}
    </a>
  );
}
