/* Lectura y resolución de tokens.json, compartida entre generate-tokens.mjs
   y check-contrast.mjs. No se toca tokens.css ni preset.js desde aquí — solo
   lee y resuelve. */
import { readFileSync } from 'node:fs';

export function cargarTokens(ruta = 'tokens.json') {
  const data = JSON.parse(readFileSync(ruta, 'utf8'));

  const lightFlat = {};
  for (const grupo of data.light) Object.assign(lightFlat, grupo.tokens);
  const darkFlat = {};
  for (const grupo of data.dark.groups) Object.assign(darkFlat, grupo.tokens);
  /* Alto contraste: dos capas que solo sobrescriben lo que cambia. El claro
     alto cae en el claro; el oscuro alto, en el oscuro y luego en el claro. */
  const lightHighFlat = {};
  for (const grupo of data.lightHigh?.groups ?? []) Object.assign(lightHighFlat, grupo.tokens);
  const darkHighFlat = {};
  for (const grupo of data.darkHigh?.groups ?? []) Object.assign(darkHighFlat, grupo.tokens);
  const CAPAS = {
    light: [lightFlat],
    dark: [darkFlat, lightFlat],
    lightHigh: [lightHighFlat, lightFlat],
    darkHigh: [darkHighFlat, darkFlat, lightFlat],
  };
  /* Cada paleta, con la misma precedencia que sus reglas en tokens.css: en
     alto contraste, lo suyo, lo del alto contraste de siempre y su tono normal. */
  for (const p of data.palettes?.options ?? []) {
    CAPAS[`${p.css}:light`] = [p.light, lightFlat];
    CAPAS[`${p.css}:dark`] = [p.dark, darkFlat, lightFlat];
    CAPAS[`${p.css}:lightHigh`] = [p.lightHigh, lightHighFlat, p.light, lightFlat];
    CAPAS[`${p.css}:darkHigh`] = [p.darkHigh, darkHighFlat, p.dark, darkFlat, lightFlat];
  }

  function valorCrudo(nombre, tema) {
    const capa = (CAPAS[tema] ?? CAPAS.light).find((c) => nombre in c);
    if (!capa) throw new Error(`Token no declarado: --${nombre}`);
    return capa[nombre];
  }

  /* Resuelve TODAS las referencias `var(--x)` dentro de un valor hasta dejar
     solo literales — cubre el caso simple (`var(--brand)`) y uno compuesto
     (`var(--duration-fast) var(--ease)`). */
  function resolverValor(valor, tema, visitados) {
    return valor.replace(/var\(--([a-z0-9-]+)\)/g, (_, ref) => {
      if (visitados.has(ref)) throw new Error(`Referencia circular en --${ref}`);
      return resolverValor(valorCrudo(ref, tema), tema, new Set(visitados).add(ref));
    });
  }

  function resolver(nombre, tema) {
    return resolverValor(valorCrudo(nombre, tema), tema, new Set([nombre]));
  }

  return { data, lightFlat, darkFlat, lightHighFlat, darkHighFlat, resolver };
}
