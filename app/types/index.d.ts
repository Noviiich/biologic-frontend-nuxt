import type { AvatarProps } from '@nuxt/ui'

export type UserStatus = 'subscribed' | 'unsubscribed' | 'bounced'
export type SaleStatus = 'paid' | 'failed' | 'refunded'

export interface User {
  id: number
  name: string
  email: string
  avatar?: AvatarProps
  status: UserStatus
  location: string
}

export interface Mail {
  id: number
  unread?: boolean
  from: User
  subject: string
  body: string
  date: string
}

export interface Member {
  name: string
  username: string
  role: 'member' | 'owner'
  avatar: AvatarProps
}

export interface Stat {
  title: string
  icon: string
  value: number | string
  variation: number
  formatter?: (value: number) => string
}

export interface Sale {
  id: string
  date: string
  status: SaleStatus
  email: string
  amount: number
}

export interface Notification {
  id: number
  unread?: boolean
  sender: User
  body: string
  date: string
}

export type Period = 'daily' | 'weekly' | 'monthly'

export interface Range {
  start: Date
  end: Date
}

export interface Obrs {
  id: number
  month: number
  id_month: number
  year: number
  napr_id: number
  obr_type_id: number
  obr_type_name?: string | null
  name: string
  alt_name: string
  mass?: string | null
  target?: string | null
  comment?: string | null
  section?: string | null
  postavka?: string | null
  nomencl_cod?: string | null
  part_cod?: string | null
  postavshik?: string | null
  urgent: boolean
  time_in?: string | null
  time_out?: string | null
  status_id: number
  simple_status: boolean
  protocol_id?: number | null
  user_id?: number | null
  created?: string | null
  modified?: string | null
  deleted: boolean
}

export interface ObrTypes {
  id: number
  name: string
  user_id?: number | null
  created?: string | null
  modified?: string | null
  deleted: boolean
}

export interface Naprs {
  id: number
  id_year: number
  id_baza?: number | null
  year: number
  sandoctor_id: number
  resobject_id: number
  simple_status: boolean
  urgent: boolean
  status_id?: number | null
  time_otbor?: string | null
  time_in?: string | null
  time_out?: string | null
  user_id?: number | null
  created?: string | null
  modified?: string | null
  deleted: boolean
  sandoctor_name?: string
  resobject_name?: string
  status_name?: string
}

export interface Protocols {
  id: number;
  id_year: number;
  year: number;
  zakl_id: number;
  protocol_type_id: number;
  zakl_name?: string | null;
  protocol_type_name?: string | null;
  ex_num: number | null;
  simple_status: boolean;
  file_name: string | null;
  file_vyp_name: string | null;
  user_id: number | null;
  created: string | null;
  modified: string | null;
  deleted: boolean;

  obrs?: Obrs[];
}

export interface Zakls {
  id: number;
  name: string;
  text: string | null;
  user_id: number | null;
  created: string | null;
  modified: string | null;
  deleted?: boolean;
}

export interface ProtocolTypes {
  id: number;
  name: string;
  user_id?: number | null;
  created?: string | null;
  modified?: string | null;
  deleted: boolean;
}

export interface ObrTargets {
  id: number
  obr_id?: number | null
  target_id?: number | null
  user_id?: number | null
  created?: string | null
  modified?: string | null
  deleted: boolean
}

export interface Podrs {
  id: number
  name: string
  podr_cod?: string | null
  name_full?: string | null
  created?: string | null
  modified?: string | null
  deleted: boolean
}

export interface Poks {
  id: number
  obr_type_id?: number | null
  podr_id: number
  name: string
  edizm: string
  norm?: string | null
  norm_value: string
  default_text?: string | null
  comment?: string | null
  user_id?: number | null
  created?: string | null
  modified?: string | null
  deleted: boolean
}

export interface Resobjects {
  id: number
  name: string
  name_full?: string | null
  adress?: string | null
  user_id?: number | null
  created?: string | null
  modified?: string | null
  deleted: boolean
}

export interface Results {
  id: number
  obr_id?: number | null
  obr_name?: string | null
  podr_id?: number | null
  podr_name?: string | null
  status_id?: number | null
  status_name?: string | null
  simple_status: boolean
  comment?: string | null
  recommend?: string | null
  time_in?: string | null
  time_out?: string | null
  user_id?: number | null
  created?: string | null
  modified?: string | null
  deleted: boolean
}

export interface Sandoctors {
  id: number
  name: string
  name_full?: string | null
  user_id?: number | null
  created?: string | null
  modified?: string | null
  deleted: boolean
}

export interface Statuses {
  id: number
  name: string
  created?: string | null
  modified?: string | null
}

export interface Targets {
  id: number
  name: string
  comment?: string | null
  user_id?: number | null
  created?: string | null
  modified?: string | null
  deleted: boolean
}

export interface Tests {
  id: number
  result_id: number
  pok_id: number
  active: boolean
  value?: string | null
  comment?: string | null
  norm?: string | null
  status_id: number
  user_id?: number | null
  created?: string | null
  modified?: string | null
  deleted: boolean
}

export interface UserTypes {
  id: number
  name: string
  user_rights?: string | null
  created?: string | null
  modified?: string | null
}

export interface Users {
  id: number
  username: string
  password?: string
  full_name?: string | null
  user_cod?: string | null
  user_type_id: number
  user_type_name?: string | null
  user_type_rights?: string | null
  reg: boolean
  center: boolean
  lab: boolean
  podr_id?: number | null
  podr_name?: string | null
  user_id?: number | null
  created_at?: string | null
  updated_at?: string | null
  deleted?: boolean
  password_hash?: string | null
  auth_key?: string | null
  email?: string | null
}

export interface SecurityEvent {
  id: number
  user_id?: number | null
  username?: string | null
  user_role?: string | null
  event: string
  entity?: string | null
  entity_id?: string | null
  method: string
  route: string
  status_code?: number | null
  ip_address?: string | null
  user_agent?: string | null
  details?: Record<string, unknown> | null
  created_at: string
}
