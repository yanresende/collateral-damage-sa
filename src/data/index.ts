import type {
  BulletinsData,
  PressData,
  CalendarText,
  BribeData,
  Briefings,
  CaseTemplates,
  ClaimCase,
  DayConfig,
  District,
  EconomyConfig,
  EndingsData,
  ManualEntry,
  MoraleConfig,
  DeskNote,
  TrustConfig,
  LastDayConfig,
  OfficeAttack,
  Rule,
  ShiftConfig,
  ShopItem,
  StreetSign,
  Super,
  FamilyData,
  DrawerSearch,
  GrudgeConfig,
  ConspiracyConfig,
  StressConfig,
  DisciplineConfig,
} from '../types/game'
import calendarJson from './calendar.json'
import bulletinsJson from './bulletins.json'
import pressJson from './press.json'
import bribeJson from './bribe.json'
import briefingsJson from './briefings.json'
import caseTemplatesJson from './caseTemplates.json'
import daysJson from './days.json'
import districtsJson from './districts.json'
import economyJson from './economy.json'
import endingsJson from './endings.json'
import familyJson from './family.json'
import fixedCasesJson from './fixedCases.json'
import heroesJson from './heroes.json'
import moraleJson from './morale.json'
import deskNotesJson from './deskNotes.json'
import trustJson from './trust.json'
import disciplineJson from './discipline.json'
import grudgeJson from './grudge.json'
import conspiracyJson from './conspiracy.json'
import stressJson from './stress.json'
import drawerSearchJson from './drawerSearch.json'
import lastDayJson from './lastDay.json'
import officeAttackJson from './officeAttack.json'
import manualGuideJson from './manualGuide.json'
import rulesJson from './rules.json'
import inspectionJson from './inspection.json'
import shiftJson from './shift.json'
import shopJson from './shop.json'
import streetSignsJson from './streetSigns.json'

// JSON imports widen literals to `string`, hence the assertions (see D-003).
export const bulletinsData = bulletinsJson as BulletinsData
export const pressData: PressData = pressJson
export const calendarText = calendarJson as CalendarText
export const supers = heroesJson as Super[]
export const manualGuide: ManualEntry = manualGuideJson
export const rules = rulesJson as Rule[]
export const fixedCases = fixedCasesJson as ClaimCase[]
export const days = daysJson as DayConfig[]
export const bribe = bribeJson as BribeData
export const deskNotes = deskNotesJson as DeskNote[]
export const trust = trustJson as TrustConfig
export const discipline: DisciplineConfig = disciplineJson
export const grudge: GrudgeConfig = grudgeJson
export const conspiracy = conspiracyJson as ConspiracyConfig
export const stress: StressConfig = stressJson
export const drawerSearch = drawerSearchJson as DrawerSearch
export const lastDay: LastDayConfig = lastDayJson
export const officeAttack = officeAttackJson as OfficeAttack
export const briefings = briefingsJson as Briefings
export const districts = districtsJson as District[]
export const moraleConfig = moraleJson as MoraleConfig
export const economy = economyJson as EconomyConfig
export const endingsData = endingsJson as EndingsData
export const familyData = familyJson as FamilyData
export const inspectionLines: Record<string, { question: string; replies: string[] }> =
  inspectionJson
export const shiftConfig = shiftJson as ShiftConfig
export const streetSigns = streetSignsJson as StreetSign[]
export const shopItems = shopJson as ShopItem[]
export const caseTemplates = caseTemplatesJson as CaseTemplates
