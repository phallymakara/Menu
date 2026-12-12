import type { FC } from 'react'
import { TenantAuditLogsCard } from '../components/settings/TenantAuditLogsCard'

/** Dedicated Admin page for viewing operational & security audit logs. */
export const AuditLogsTab: FC = () => {
  const orgId =
    localStorage.getItem('emenu_tenant_id') || localStorage.getItem('emenu_organization_id')

  return (
    <div className="w-full h-full min-h-0 flex flex-col">
      <TenantAuditLogsCard orgId={orgId} />
    </div>
  )
}
