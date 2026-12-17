import type {
  Briefings,
  CaseTemplates,
  ClaimCase,
  DayConfig,
  District,
  EconomyConfig,
  MoraleConfig,
  Rule,
  ShopItem,
  Super,
} from '../types/game'
import briefingsJson from './briefings.json'
import caseTemplatesJson from './caseTemplates.json'
import daysJson from './days.json'
import districtsJson from './districts.json'
import economyJson from './economy.json'
import fixedCasesJson from './fixedCases.json'
import heroesJson from './heroes.json'
import moraleJson from './morale.json'
import rulesJson from './rules.json'
import shopJson from './shop.json'

// JSON imports widen literals to `string`, hence the assertions (see D-003).
export const supers = heroesJson as Super[]
export const rules = rulesJson as Rule[]
export const fixedCases = fixedCasesJson as ClaimCase[]
export const days = daysJson as DayConfig[]
export const briefings = briefingsJson as Briefings
export const districts = districtsJson as District[]
export const moraleConfig = moraleJson as MoraleConfig
export const economy = economyJson as EconomyConfig
export const shopItems = shopJson as ShopItem[]
export const caseTemplates = caseTemplatesJson as CaseTemplates
