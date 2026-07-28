import { AuthClient } from '~/utils/api/auth-client'
import { CrudClient } from '~/utils/api/crud-client'
import type {
  Naprs,
  Obrs,
  ObrTargets,
  ObrTypes,
  Podrs,
  Poks,
  Protocols,
  ProtocolTypes,
  Resobjects,
  Results,
  Sandoctors,
  SecurityEvent,
  Statuses,
  Targets,
  Tests,
  Users,
  UserTypes,
  Zakls
} from '~/types'

type ApiFetch = ReturnType<typeof $fetch.create>

function createApiFetch(): ApiFetch {
  const config = useRuntimeConfig()
  const token = useCookie<string | null>('token')
  const apiBase = import.meta.server ? config.apiBase : config.public.apiBase

  return $fetch.create({
    baseURL: apiBase,

    onRequest({ options }) {
      if (!token.value) {
        return
      }

      options.headers = new Headers(options.headers)
      options.headers.set('Authorization', `Bearer ${token.value}`)
    }
  })
}

export function useApiClient() {
  const apiFetch = createApiFetch()

  return {
    auth: new AuthClient('/auth', apiFetch),
    users: new CrudClient<Users>('/users', apiFetch),
    userTypes: new CrudClient<UserTypes>('/user-types', apiFetch),
    podrs: new CrudClient<Podrs>('/podrs', apiFetch),
    sandoctors: new CrudClient<Sandoctors>('/sandoctors', apiFetch),
    resobjects: new CrudClient<Resobjects>('/resobjects', apiFetch),
    statuses: new CrudClient<Statuses>('/statuses', apiFetch),
    zakls: new CrudClient<Zakls>('/zakls', apiFetch),
    protocolTypes: new CrudClient<ProtocolTypes>('/protocol-types', apiFetch),
    protocols: new CrudClient<Protocols>('/protocols', apiFetch),
    obrTypes: new CrudClient<ObrTypes>('/obr-types', apiFetch),
    obrs: new CrudClient<Obrs>('/obrs', apiFetch),
    obrTargets: new CrudClient<ObrTargets>('/obr-targets', apiFetch),
    naprs: new CrudClient<Naprs>('/naprs', apiFetch),
    targets: new CrudClient<Targets>('/targets', apiFetch),
    poks: new CrudClient<Poks>('/poks', apiFetch),
    results: new CrudClient<Results>('/results', apiFetch),
    tests: new CrudClient<Tests>('/tests', apiFetch),
    securityEvents: new CrudClient<SecurityEvent>('/security-events', apiFetch)
  }
}
