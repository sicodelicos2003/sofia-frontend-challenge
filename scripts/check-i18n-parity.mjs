import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const routingPath = join(root, "src/intl/routing.ts");
const srcDir = join(root, "src");

function readRouting() {
  const content = readFileSync(routingPath, "utf8");
  const localesMatch = content.match(/locales:\s*\[([\s\S]*?)\]/);
  const defaultMatch = content.match(/defaultLocale:\s*"([^"]+)"/);
  if (!localesMatch) {
    throw new Error("No se pudo leer locales en src/intl/routing.ts");
  }
  const locales = [...localesMatch[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  const defaultLocale = defaultMatch?.[1] ?? "es";
  if (!locales.includes(defaultLocale)) {
    throw new Error(
      `defaultLocale "${defaultLocale}" no está en locales: [${locales.join(", ")}]`,
    );
  }
  return { locales, defaultLocale };
}

function findMessageDirs(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (!statSync(path).isDirectory()) continue;
    if (name === "messages") acc.push(path);
    else findMessageDirs(path, acc);
  }
  return acc;
}

/** @param {unknown} value @param {string} [prefix] */
function flattenKeys(value, prefix = "") {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return prefix ? [prefix] : [];
  }
  /** @type {string[]} */
  const keys = [];
  for (const [key, child] of Object.entries(value)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (child !== null && typeof child === "object" && !Array.isArray(child)) {
      keys.push(...flattenKeys(child, path));
    } else {
      keys.push(path);
    }
  }
  return keys.sort();
}

function diffKeys(reference, actual) {
  const refSet = new Set(reference);
  const actSet = new Set(actual);
  return {
    missing: reference.filter((k) => !actSet.has(k)),
    extra: actual.filter((k) => !refSet.has(k)),
  };
}

function loadJson(path) {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`${path}: JSON inválido (${message})`);
  }
}

const { locales, defaultLocale } = readRouting();
const messageDirs = findMessageDirs(srcDir);
/** @type {string[]} */
const errors = [];

if (messageDirs.length === 0) {
  console.error("No se encontraron carpetas messages/ bajo src/");
  process.exit(1);
}

for (const dir of messageDirs) {
  const catalog = dir.replace(`${root}/`, "");
  const referencePath = join(dir, `${defaultLocale}.json`);

  if (!existsSync(referencePath)) {
    errors.push(
      `${catalog}: falta el locale de referencia "${defaultLocale}.json"`,
    );
    continue;
  }

  const referenceKeys = flattenKeys(loadJson(referencePath));

  for (const locale of locales) {
    const localePath = join(dir, `${locale}.json`);
    if (!existsSync(localePath)) {
      errors.push(
        `${catalog}: falta archivo para locale "${locale}" (${locale}.json)`,
      );
      continue;
    }

    if (locale === defaultLocale) continue;

    const localeKeys = flattenKeys(loadJson(localePath));
    const { missing, extra } = diffKeys(referenceKeys, localeKeys);

    if (missing.length > 0) {
      errors.push(
        `${catalog} [${locale}]: faltan claves vs ${defaultLocale}: ${missing.join(", ")}`,
      );
    }
    if (extra.length > 0) {
      errors.push(
        `${catalog} [${locale}]: claves de más vs ${defaultLocale}: ${extra.join(", ")}`,
      );
    }
  }

  for (const fileName of readdirSync(dir)) {
    if (!fileName.endsWith(".json")) continue;
    const locale = fileName.replace(/\.json$/, "");
    if (locales.includes(locale)) continue;
    errors.push(
      `${catalog}: ${fileName} no está en routing.locales (definidos: ${locales.join(", ")})`,
    );
  }
}

if (errors.length > 0) {
  console.error("Paridad i18n: errores\n");
  for (const error of errors) {
    console.error(`  • ${error}`);
  }
  console.error(
    "\nTodos los locales deben tener las mismas claves que el defaultLocale.",
  );
  process.exit(1);
}

console.log(
  `Paridad i18n OK (${messageDirs.length} catálogo(s), locales: ${locales.join(", ")})`,
);
