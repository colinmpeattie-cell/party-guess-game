// The home screen tagline: a fixed lead plus a word that keeps changing.
// Outside English the possessive changes with the word, so each word carries its own.
import type { Lang } from './core.ts';

export const RELATIONS: Record<Lang, { lead: string; words: string[]; end: string }> = {
  en: {
    lead: 'How well do you really know your',
    end: '?',
    words: [
      'boyfriend', 'girlfriend',
      'friends', 'mom', 'dad', 'wife', 'husband', 'brother', 'sister', 'cousin',
      'niece', 'nephew', 'grandma', 'grandpa', 'aunt', 'uncle', 'best friend', 'roommate', 'coworkers', 'boss',
      'classmates', 'teachers', 'students', 'coach', 'teammates', 'neighbors', 'crush', 'partner', 'in-laws',
      'kids', 'bandmates', 'squad', 'stepmom', 'stepdad', 'godparents', 'bridesmaids', 'groomsmen', 'situationship',
    ],
  },
  es: {
    lead: '¿Qué tan bien conoces de verdad a',
    end: '?',
    words: [
      'tu novio', 'tu novia',
      'tus amigos', 'tu mamá', 'tu papá', 'tu esposa', 'tu esposo', 'tu hermano', 'tu hermana',
      'tu primo', 'tu prima', 'tu sobrina', 'tu sobrino', 'tu abuela', 'tu abuelo', 'tu tía', 'tu tío', 'tu mejor amigo',
      'tu compañero de piso', 'tus compañeros de trabajo', 'tu jefe', 'tus compañeros de clase', 'tus profes',
      'tus alumnos', 'tu entrenador', 'tu equipo', 'tus vecinos', 'tu crush', 'tu pareja', 'tus suegros', 'tus hijos',
    ],
  },
  pt: {
    lead: 'Quanto você conhece de verdade',
    end: '?',
    words: [
      'seu namorado', 'sua namorada',
      'seus amigos', 'sua mãe', 'seu pai', 'sua esposa', 'seu marido', 'seu irmão',
      'sua irmã', 'seu primo', 'sua prima', 'sua sobrinha', 'seu sobrinho', 'sua avó', 'seu avô', 'sua tia', 'seu tio',
      'seu melhor amigo', 'seu colega de quarto', 'seus colegas de trabalho', 'seu chefe', 'seus colegas de classe',
      'seus professores', 'seus alunos', 'seu treinador', 'seu time', 'seus vizinhos', 'seu crush', 'seu parceiro',
      'seus sogros', 'seus filhos',
    ],
  },
  fr: {
    lead: 'Tu connais vraiment',
    end: ' ?',
    words: [
      'ton copain', 'ta copine',
      'tes amis', 'ta mère', 'ton père', 'ta femme', 'ton mari', 'ton frère', 'ta sœur',
      'ton cousin', 'ta cousine', 'ta nièce', 'ton neveu', 'ta grand-mère', 'ton grand-père', 'ta tante', 'ton oncle',
      'ton meilleur ami', 'ton coloc', 'tes collègues', 'ton boss', 'tes camarades de classe', 'tes profs', 'tes élèves',
      'ton coach', 'ton équipe', 'tes voisins', 'ton crush', 'ton partenaire', 'ta belle-famille', 'tes enfants',
    ],
  },
  de: {
    lead: 'Wie gut kennst du wirklich',
    end: '?',
    words: [
      'deinen Freund', 'deine Freundin',
      'deine Freunde', 'deine Mama', 'deinen Papa', 'deine Frau', 'deinen Mann',
      'deinen Bruder', 'deine Schwester', 'deinen Cousin', 'deine Cousine', 'deine Nichte', 'deinen Neffen', 'deine Oma',
      'deinen Opa', 'deine Tante', 'deinen Onkel', 'deinen besten Freund', 'deine Mitbewohner', 'deine Kollegen',
      'deinen Chef', 'deine Klasse', 'deine Lehrer', 'deine Schüler', 'deinen Trainer', 'dein Team', 'deine Nachbarn',
      'deinen Crush', 'deine Schwiegereltern', 'deine Kinder',
    ],
  },
};

/** Dates, marriages and in-laws, in every language. Left out for players under 13. */
const GROWN_UP = /boyfriend|girlfriend|wife|husband|[Cc]rush|partner|situationship|in-laws|bridesmaid|groomsm|novi[oa]|espos[oa]|pareja|suegros|namorad|marido|parceiro|sogros|copain|copine|femme|mari$|partenaire|belle-famille|en Freund$|Freundin$|Frau$|Mann$|Schwieger/;
export const wordsFor = (lang: Lang, kid: boolean): string[] => RELATIONS[lang].words.filter((w) => !kid || !GROWN_UP.test(w) || w === 'deinen besten Freund');

/** The same words in a new order each time, so no visit to the home screen starts alike. */
export function shuffled(words: string[]): string[] {
  const out = [...words];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}
