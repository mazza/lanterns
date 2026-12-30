import { en } from "./en.ts";
import { ptBR } from "./pt-BR.ts";
import type { LocaleId } from "./locale.ts";
import type { Dictionary } from "./types.ts";

export type { Dictionary, LevelId, Messages } from "./types.ts";
export type { LocaleId };
export {
  LOCALE_IDS,
  LOCALE_LABEL,
  LOCALE_SHORT,
  detectLocale,
  isLocaleId,
  matchLocale,
  migrateLocale,
} from "./locale.ts";

export const dictionaries: Record<LocaleId, Dictionary> = {
  en,
  "pt-BR": ptBR,
};

export function messagesFor(locale: LocaleId): Dictionary {
  return dictionaries[locale] ?? en;
}

export function formatMessage(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : "",
  );
}
