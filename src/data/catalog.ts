import featuresJson from './features.json';
import useCasesJson from './useCases.json';

export type BadgeVariant = 'b-g' | 'b-o' | 'b-b' | 'b-r' | 'b-d' | string;

export interface BadgeInfo {
  variant: BadgeVariant;
  text: string;
}

export interface ScreenRow {
  label: string;
  sub?: string;
  badge?: BadgeInfo;
  value?: string;
}

export interface ScreenBar {
  label: string;
  width: string;
  value: string;
}

export interface ScreenChainNode {
  text: string;
  on: boolean;
}

export interface ScreenQuestionBox {
  tag: string;
  code: string;
  question: string;
  suggestedLabel: string;
  suggestedValue: string;
}

export interface ScreenTerminalLine {
  tone: 'default' | 'red' | 'amber' | 'green';
  text: string;
}

export interface ScreenWidget {
  headerTitle: string;
  headerBadge: BadgeInfo | null;
  rows: ScreenRow[];
  bars?: ScreenBar[];
  terminal?: ScreenTerminalLine[];
  questionBoxes?: ScreenQuestionBox[];
  chain?: ScreenChainNode[];
  footNote?: string;
}

export interface FeatureStep {
  title: string;
  desc: string;
}

export interface RelatedUseCaseCard {
  slug: string;
  kicker: string;
  title: string;
  summary: string;
}

export interface FeatureNavLink {
  slug: string;
  label: string;
  title: string;
}

export interface FeatureLocaleContent {
  metaFn: string;
  metaPart: string;
  eyebrow: string;
  title: string;
  lead: string;
  problemLabel: string;
  problemText: string;
  outcomeLabel: string;
  outcomeText: string;
  stepsHeading: string;
  steps: FeatureStep[];
  screenHeading: string;
  screen: ScreenWidget | null;
  agentTiles: { name: string; desc: string }[] | null;
  controlHeading: string;
  controlPoints: string[];
  controlNote?: string;
  proofHeading: string;
  proofMetrics: { value: string; label: string }[];
  proofFoot: string;
  relatedHeading: string;
  relatedUseCases: RelatedUseCaseCard[];
  prev: FeatureNavLink | null;
  next: FeatureNavLink | null;
}

export interface FeatureEntry {
  slug: string;
  num: number;
  part: 'A' | 'B' | 'C' | 'D';
  enFile: string;
  idFile: string;
  en: FeatureLocaleContent & { photo: { base: string; alt: string } | null };
  id: FeatureLocaleContent & { photo: { base: string; alt: string } | null };
}

export interface UseCaseStep {
  featureSlug: string | null;
  title: string;
  desc: string;
  cta: string;
}

export interface UseCaseLocaleContent {
  category: string;
  status: BadgeInfo | null;
  audience: string;
  title: string;
  photo: { base: string; alt: string } | null;
  problemLabel: string;
  problemText: string;
  outcomeLabel: string;
  outcomePoints: string[];
  stepsHeading: string;
  steps: UseCaseStep[];
  relatedHeading: string;
  relatedUseCases: RelatedUseCaseCard[];
}

export interface UseCaseEntry {
  slug: string;
  category: 'Speed' | 'Quality' | 'Governance' | 'Cost';
  tested: boolean;
  enFile: string;
  idFile: string;
  en: UseCaseLocaleContent;
  id: UseCaseLocaleContent;
}

export const FEATURES = featuresJson as FeatureEntry[];
export const USE_CASES = useCasesJson as UseCaseEntry[];

export const PART_META = [
  {
    id: 'part-a',
    part: 'A' as const,
    code: 'PART A',
    titleEn: 'From document to backlog',
    titleId: 'Dari dokumen ke backlog',
    descEn: 'Specifications are parsed, clarified with clients, and broken into ready-to-build stories.',
    descId: 'Spesifikasi dibaca, diklarifikasi dengan klien, lalu dipecah menjadi story siap bangun.',
  },
  {
    id: 'part-b',
    part: 'B' as const,
    code: 'PART B',
    titleEn: 'From ticket to staging',
    titleId: 'Dari tiket ke staging',
    descEn: 'Technical planning, test-first execution, AI review, and staging promotion under team gates.',
    descId: 'Rencana teknis, build berbasis test, review AI, dan rilis staging di bawah gerbang tim.',
  },
  {
    id: 'part-c',
    part: 'C' as const,
    code: 'PART C',
    titleEn: 'Agents that know your context',
    titleId: 'Agen yang memahami konteks Anda',
    descEn: 'Six core agents grounded in project knowledge, memory graphs, team skills, and multi-repo plans.',
    descId: 'Enam agen inti yang mengacu pada pengetahuan proyek, context graph, skill, dan multi-repo.',
  },
  {
    id: 'part-d',
    part: 'D' as const,
    code: 'PART D',
    titleEn: 'Control and visibility',
    titleId: 'Kendali dan visibilitas',
    descEn: 'Paragraph-to-release traceability, per-ticket token budgets, DORA metrics, and private cloud runners.',
    descId: 'Keterlacakan paragraf hingga rilis, anggaran per tiket, metrik DORA, dan runner cloud privat.',
  },
] as const;

export const UC_CATEGORY_META = [
  {
    id: 'speed',
    category: 'Speed' as const,
    kicker: 'SPEED',
    titleEn: 'Ship faster between sprints',
    titleId: 'Lebih cepat tanpa hambatan sprint',
    descEn: 'Clear backlog queues, spin up internal tools, turn staging errors into fixes, and repair CI.',
    descId: 'Kosongkan tumpukan backlog kecil, bangun aplikasi internal, dan tangani error maupun CI gagal.',
  },
  {
    id: 'quality',
    category: 'Quality' as const,
    kicker: 'QUALITY',
    titleEn: 'Enforce strict code quality',
    titleId: 'Jaga kualitas dan konsistensi kode',
    descEn: 'Merge AI-written PRs backed by RED-to-GREEN tests, persistent project knowledge, and standards.',
    descId: 'Gabungkan kode agen dengan bukti test RED ke GREEN, memori proyek, dan standar satu tim.',
  },
  {
    id: 'governance',
    category: 'Governance' as const,
    kicker: 'GOVERNANCE',
    titleEn: 'Clarify scope and keep an audit trail',
    titleId: 'Kejelasan scope dan jejak audit lengkap',
    descEn: 'Lock decisions with clients upfront, answer auditors with linked logs, and report delivery metrics.',
    descId: 'Selesaikan ambiguitas dengan klien, jawab audit dengan jejak lengkap, dan laporkan metrik DORA.',
  },
  {
    id: 'cost',
    category: 'Cost' as const,
    kicker: 'COST',
    titleEn: 'Keep AI spend predictable',
    titleId: 'Biaya AI terkontrol per proyek',
    descEn: 'Cap monthly project spend with 90% alerts, 100% hard limits, and per-ticket token breakdowns.',
    descId: 'Tetapkan batas anggaran per proyek dengan peringatan 90%, henti otomatis 100%, dan rincian per tiket.',
  },
] as const;
