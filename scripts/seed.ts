/**
 * Seed local: admin + 6 imóveis de exemplo.
 * Uso: copie .dev.vars.example para .dev.vars e rode `npm run db:seed`
 * Requer migrations locais já aplicadas.
 */
import { execSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { randomBytes, pbkdf2Sync } from "node:crypto";

function loadDevVars(): Record<string, string> {
  const path = resolve(".dev.vars");
  if (!existsSync(path)) {
    throw new Error("Arquivo .dev.vars não encontrado. Copie de .dev.vars.example");
  }
  const out: Record<string, string> = {};
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    out[trimmed.slice(0, eq)] = trimmed.slice(eq + 1);
  }
  return out;
}

function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const derived = pbkdf2Sync(password, salt, 100_000, 32, "sha256");
  return `pbkdf2$100000$${salt.toString("hex")}$${derived.toString("hex")}`;
}

function uuid(): string {
  return randomBytes(16).toString("hex").replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
}

function sqlEscape(value: string): string {
  return value.replace(/'/g, "''");
}

const vars = loadDevVars();
const email = vars.ADMIN_EMAIL?.trim().toLowerCase();
const password = vars.ADMIN_PASSWORD;
if (!email || !password) {
  throw new Error("Defina ADMIN_EMAIL e ADMIN_PASSWORD no arquivo .dev.vars.");
}
const passwordHash = hashPassword(password);
const adminId = uuid();

const sample = [
  {
    title: "Casa da Varanda",
    slug: "casa-da-varanda",
    description:
      "Casa térrea com varanda ampla voltada para o jardim, salas integradas e quintal pronto para receber. Ideal para quem busca convivência e vista serra.",
    type: "casa",
    purpose: "venda",
    price: 680000,
    neighborhood: "Centro",
    city: "Conceição do Mato Dentro",
    bedrooms: 3,
    bathrooms: 2,
    parking: 2,
    area: 180,
    featured: 1,
  },
  {
    title: "Residência Serra Azul",
    slug: "residencia-serra-azul",
    description:
      "Casa com pé-direito generoso, cozinha americana e área gourmet. Iluminação natural em todos os cômodos e proximidade com comércios.",
    type: "casa",
    purpose: "venda",
    price: 520000,
    neighborhood: "Serra Azul",
    city: "Conceição do Mato Dentro",
    bedrooms: 3,
    bathrooms: 2,
    parking: 1,
    area: 145,
    featured: 1,
  },
  {
    title: "Lote Vista Serras",
    slug: "lote-vista-serras",
    description:
      "Terreno plano com excelente topografia e vista aberta para as serras. Documentação regularizada, pronto para o seu projeto.",
    type: "terreno",
    purpose: "venda",
    price: 210000,
    neighborhood: "Cidade Nova",
    city: "Conceição do Mato Dentro",
    bedrooms: 0,
    bathrooms: 0,
    parking: 0,
    area: 450,
    featured: 1,
  },
  {
    title: "Apartamento Centro",
    slug: "apartamento-centro",
    description:
      "Apartamento compacto e bem iluminado, próximo a serviços. Sala ampla, dois quartos e vaga de garagem.",
    type: "apartamento",
    purpose: "aluguel",
    price: 1800,
    neighborhood: "Centro",
    city: "Conceição do Mato Dentro",
    bedrooms: 2,
    bathrooms: 1,
    parking: 1,
    area: 72,
    featured: 0,
  },
  {
    title: "Casa do Quinteiro",
    slug: "casa-do-quinteiro",
    description:
      "Casa aconchegante com quintal arborizado, varanda coberta e espaço para horta. Perfeita para famílias que buscam tranquilidade.",
    type: "casa",
    purpose: "venda",
    price: 390000,
    neighborhood: "Quinteiro",
    city: "Conceição do Mato Dentro",
    bedrooms: 2,
    bathrooms: 1,
    parking: 1,
    area: 110,
    featured: 0,
  },
  {
    title: "Sala Comercial Praça",
    slug: "sala-comercial-praca",
    description:
      "Ponto comercial em localização estratégica, com vitrine ampla e banheiro privativo. Ótima opção para escritórios e ateliês.",
    type: "comercial",
    purpose: "aluguel",
    price: 2500,
    neighborhood: "Centro",
    city: "Conceição do Mato Dentro",
    bedrooms: 0,
    bathrooms: 1,
    parking: 0,
    area: 48,
    featured: 0,
  },
];

const statements: string[] = [];
statements.push("DELETE FROM property_photos;");
statements.push("DELETE FROM sessions;");
statements.push("DELETE FROM properties;");
statements.push("DELETE FROM admins;");
statements.push(
  `INSERT INTO admins (id, email, password_hash) VALUES ('${adminId}', '${sqlEscape(email)}', '${sqlEscape(passwordHash)}');`,
);

for (const item of sample) {
  const id = uuid();
  statements.push(
    `INSERT INTO properties (id, slug, title, description, type, purpose, price, neighborhood, city, bedrooms, bathrooms, parking, area_m2, status, featured) VALUES ('${id}', '${item.slug}', '${sqlEscape(item.title)}', '${sqlEscape(item.description)}', '${item.type}', '${item.purpose}', ${item.price}, '${sqlEscape(item.neighborhood)}', '${sqlEscape(item.city)}', ${item.bedrooms}, ${item.bathrooms}, ${item.parking}, ${item.area}, 'available', ${item.featured});`,
  );
}

const sqlPath = resolve("scripts", "seed.sql");
const { writeFileSync } = await import("node:fs");
writeFileSync(sqlPath, statements.join("\n"));

console.log("Aplicando seed no D1 local...");
execSync("npx wrangler d1 execute chaves-imoveis --local --file=./scripts/seed.sql", {
  stdio: "inherit",
});

console.log(`\nSeed concluído.`);
console.log(`Admin: ${email}`);
