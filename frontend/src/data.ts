import { C } from "./ui";

export interface ScenarioResult {
  healthy: number[]; sick: number[]; dead: number[]; immune: number[];
  grid_history: number[][];
  final_deaths: number; total_population: number;
}
export interface SimResult { scenario1: ScenarioResult; scenario2: ScenarioResult; }

// ─── city data ────────────────────────────────────────────────────────────────
export const CITIES = [
  { id: "jaguaruana",         name: "Jaguaruana",         pop: "33 mil hab." },
  { id: "tabuleiro-do-norte", name: "Tabuleiro do Norte", pop: "32 mil hab." },
  { id: "credo",              name: "Cedro",              pop: "23 mil hab." },
  { id: "umirim",             name: "Umirim",             pop: "18 mil hab." },
  { id: "ubajara",            name: "Ubajara",            pop: "34 mil hab." },
] as const;

export const CITY_META: Record<string, { label: string; popFull: string }> = {
  jaguaruana:         { label: "Jaguaruana · CE",         popFull: "33.115 hab." },
  "tabuleiro-do-norte": { label: "Tabuleiro do Norte · CE", popFull: "32.122 hab." },
  credo:              { label: "Cedro · CE",              popFull: "22.564 hab." },
  umirim:             { label: "Umirim · CE",             popFull: "17.751 hab." },
  ubajara:            { label: "Ubajara · CE",            popFull: "34.000 hab." },
};

// ─── hypothesis data ──────────────────────────────────────────────────────────
export const HYPOTHESES = [
  {
    id: "vacina", badge: "MISSÃO 01", dot: C.green,
    title: "A vacina salva vidas?",
    desc: "Teste com e sem vacina e compare os resultados.",
    missionTitle: "Uma doença respiratória grave chegou no Ceará. O que você faz?",
    missionBody: "Um estudante da sua escola chegou  apresentando sintomas respiratórios. Nos próximos dias, mais colegas começam a faltar. Você é o responsável pela saúde da cidade — decide: vacinar, exigir máscaras, pedir distanciamento... ou não fazer nada?",
    hypothesis: "💡 Cidades que vacinam a população têm menos mortes do que cidades que não vacinam, mesmo com o mesmo vírus.",
    defaultInterventions: { vaccination: true, vaccination_pct: 0.6, vaccination_week: 1, masks: false, masks_adherence: 0, masks_start: 1, masks_end: 52, distancing: false, distancing_intensity: 0, distancing_start: 1, distancing_end: 52, lockdown: false, lockdown_intensity: 0, lockdown_start: 1, lockdown_end: 52 },
  },
  {
    id: "mascara", badge: "MISSÃO 02", dot: C.amber,
    title: "Máscara ou distanciamento?",
    desc: "Qual medida evita mais mortes quando usada sozinha?",
    missionTitle: "O prefeito te ligou. Você tem verba para uma só medida.",
    missionBody: "Há casos confirmados na cidade. O orçamento é limitado — só dá para uma medida. O que salva mais vidas: obrigar máscara em lugares públicos ou pedir que as pessoas fiquem em casa?",
    hypothesis: "💡 O distanciamento social evita mais mortes do que o uso de máscara quando apenas uma dessas medidas é adotada.",
    defaultInterventions: { vaccination: false, vaccination_pct: 0, vaccination_week: 1, masks: true, masks_adherence: 0.8, masks_start: 1, masks_end: 52, distancing: false, distancing_intensity: 0, distancing_start: 1, distancing_end: 52, lockdown: false, lockdown_intensity: 0, lockdown_start: 1, lockdown_end: 52 },
  },
  {
    id: "sem-intervencao", badge: "MISSÃO 03", dot: C.red,
    title: "O que acontece sem nenhuma ação?",
    desc: "Veja o impacto real quando ninguém toma nenhuma medida.",
    missionTitle: "O pior cenário. Sem vacina, sem máscara, sem nada.",
    missionBody: "Nenhuma vacina, máscara, distanciamento ou lockdown. O vírus se espalha livremente. Execute a simulação e veja os números reais.",
    hypothesis: "💡 Sem nenhuma medida de proteção, o número de mortes cresce tão rápido que ultrapassa a capacidade dos hospitais em menos de 8 semanas.",
    defaultInterventions: { vaccination: false, vaccination_pct: 0, vaccination_week: 1, masks: false, masks_adherence: 0, masks_start: 1, masks_end: 52, distancing: false, distancing_intensity: 0, distancing_start: 1, distancing_end: 52, lockdown: false, lockdown_intensity: 0, lockdown_start: 1, lockdown_end: 52 },
  },
  {
    id: "livre", badge: "MISSÃO 04", dot: C.skyBlue,
    title: "Criar minha própria hipótese",
    desc: "Você escolhe todas as variáveis e define o que quer testar.",
    missionTitle: "Agora você é o cientista. O que você quer descobrir?",
    missionBody: "Monte os dois cenários do zero. Escolha a taxa de transmissão, as medidas e a cidade. Antes de rodar, escreva o que você acha que vai acontecer — isso é uma hipótese científica.",
    hypothesis: "",
    defaultInterventions: { vaccination: true, vaccination_pct: 0.5, vaccination_week: 4, masks: true, masks_adherence: 0.5, masks_start: 1, masks_end: 52, distancing: false, distancing_intensity: 0, distancing_start: 1, distancing_end: 52, lockdown: false, lockdown_intensity: 0, lockdown_start: 1, lockdown_end: 52 },
  },
] as const;

export type HypothesisId = (typeof HYPOTHESES)[number]["id"];
export type CityId = (typeof CITIES)[number]["id"];
export type InterventionKey = "vaccination" | "masks" | "distancing" | "lockdown";
export interface InterventionSettings {
  vaccination: boolean;
  vaccination_pct: number;
  vaccination_week: number;
  masks: boolean;
  masks_adherence: number;
  masks_start: number;
  masks_end: number;
  distancing: boolean;
  distancing_intensity: number;
  distancing_start: number;
  distancing_end: number;
  lockdown: boolean;
  lockdown_intensity: number;
  lockdown_start: number;
  lockdown_end: number;
}
export type AppScreen = "home" | "result" | "sobre";

