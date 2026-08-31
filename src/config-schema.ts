/**
 * Schema for village.config.ts. Edit village.config.ts (not this file)
 * to customize your village. This file just defines the types.
 */

export type RoomId =
  | 'mgmt'
  | 'engineering'
  | 'operations'
  | 'reception'
  | 'collab'
  | 'break'
  | 'marketing'
  | 'sales'
  | 'quiet'

export type RoomAccent = 'neutral' | 'collab' | 'break' | 'reception'

export interface AgentLook {
  skin: string   // hex color
  hair: string
  shirt: string
  pants: string
  hairStyle?: 'default' | 'bob' | 'bun'
  accessoryColor?: string
  silhouette?: 'standard' | 'executive'
}

export interface AgentConfig {
  /** Lowercase slug, no spaces. Used as React key and adapter id. */
  id: string
  /** Display name shown in roster + event feed. */
  name: string
  /** Which room this agent calls home. Must be one of the 9 room ids. */
  room: RoomId
  /** Optional palette override. If omitted, derived deterministically from `id`. */
  look?: AgentLook
  /** Gender affects body proportions and hair style. Defaults to 'neutral'. */
  gender?: 'male' | 'female' | 'neutral'
}

export interface RoomConfig {
  /** Display label shown on the room floor and in the roster. */
  label: string
  /** Visual accent. 'neutral' is gray; collab=yellow, break=green, reception=blue. */
  accent: RoomAccent
}

export interface AdapterConfig {
  /** 'mock' for the scripted demo, 'openclaw' for OpenClaw bridge, 'hermes' for Hermes Agent bridge. */
  type: 'mock' | 'openclaw' | 'hermes'
  /** WebSocket URL of your bridge. Required when type=='openclaw' or type=='hermes'. */
  openclawUrl?: string
  hermesUrl?: string
}

export interface OrgConfig {
  /** Shown in the sidebar header. */
  name: string
  /** Brand accent color (hex). Reserved for future theming. */
  accent: string
}

export interface VillageConfig {
  organization: OrgConfig
  adapter: AdapterConfig
  agents: AgentConfig[]
  /** Override labels or accents for any of the 9 fixed-layout rooms. */
  rooms: Record<RoomId, RoomConfig>
}
