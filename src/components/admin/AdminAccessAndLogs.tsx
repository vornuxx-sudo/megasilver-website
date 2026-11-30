import { useState } from "react";
import { Activity, Code2, Shield, Trash2, UserPlus } from "lucide-react";
import type {
  ActivityLogRecord,
  AdminMemberRecord,
  SiteContent,
  StaffPermissions,
  StaffRoleLevel,
} from "@/lib/types";
import { DEFAULT_ADMIN_PERMISSIONS, DEFAULT_DEVELOPER_PERMISSIONS } from "@/lib/cms-defaults";

const PERM_KEYS: ReadonlyArray<[keyof StaffPermissions, string]> = [
  ["products", "Products & Inventory"],
  ["orders", "Orders & Delivery"],
  ["customers", "Customers"],
  ["payments", "Payments & Receipts"],
  ["promotions", "Promotions & Discounts"],
  ["design", "Visual Design Studio"],
  ["content", "Website Content CMS"],
  ["settings", "Store Settings"],
  ["logs", "Activity Logs"],
  ["developer_tools", "Developer Tools"],
];

export function AdminAccessAndLogs({
  mode,
  isOwner,
  staffMembers,
  activityLogs,
  publishedContent,
  publishedVersion,
  onGrantStaff,
  onRevokeStaff,
}: {
  mode: "staff" | "logs" | "developer";
  isOwner: boolean;
  staffMembers: AdminMemberRecord[];
  activityLogs: ActivityLogRecord[];
  publishedContent: SiteContent;
  publishedVersion: number;
  onGrantStaff: (payload: {
    email: string;
    roleLevel: "admin" | "developer";
    permissions: StaffPermissions;
    reauthPassword: string;
  }) => Promise<void>;
  onRevokeStaff: (payload: { userId: string; reauthPassword: string }) => Promise<void>;
}) {
  const [email, setEmail] = useState("");
  const [roleLevel, setRoleLevel] = useState<"admin" | "developer">("admin");
  const [perms, setPerms] = useState<StaffPermissions>(DEFAULT_ADMIN_PERMISSIONS);
  const [reauthPassword, setReauthPassword] = useState("");
  const [logFilter, setLogFilter] = useState("");

  if (mode === "staff") {
    if (!isOwner) {
      return (
        <div className="mt-6 border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          Only Owner / Super Admin accounts can manage administrator and developer access.
        </div>
      );
    }

    return (
      <div className="mt-6 grid gap-6 text-xs lg:grid-cols-12">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await onGrantStaff({ email: email.trim(), roleLevel, permissions: perms, reauthPassword });
            setEmail("");
            setReauthPassword("");
          }}
          className="space-y-4 border border-border bg-card p-5 lg:col-span-5"
        >
          <h2 className="flex items-center gap-2 font-editorial text-2xl text-foreground">
            <UserPlus className="h-5 w-5 text-gold" />
            Grant / Update Staff Role
          </h2>
          <p className="text-muted-foreground">
            The person must sign up at <code>/account</code> first. Granting or updating permissions requires your Owner password.
          </p>
          <label className="block">
            <span className="uppercase text-muted-foreground">Account Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="staff@example.com"
              className="mt-1 w-full border border-border bg-ivory px-3 py-2"
            />
          </label>
          <label className="block">
            <span className="uppercase text-muted-foreground">Role Level</span>
            <select
              value={roleLevel}
              onChange={(e) => {
                const next = e.target.value as "admin" | "developer";
                setRoleLevel(next);
                setPerms(next === "developer" ? DEFAULT_DEVELOPER_PERMISSIONS : DEFAULT_ADMIN_PERMISSIONS);
              }}
              className="mt-1 w-full border border-border bg-ivory px-3 py-2"
            >
              <option value="admin">ADMIN (Custom Business Permissions)</option>
              <option value="developer">DEVELOPER (Technical & Maintenance Tools)</option>
            </select>
          </label>

          <div className="space-y-1.5 border border-border bg-ivory p-3">
            <p className="font-semibold uppercase text-muted-foreground">Granular Permissions</p>
            {PERM_KEYS.map(([key, label]) => (
              <label key={key} className="flex items-center gap-2 py-0.5">
                <input
                  type="checkbox"
                  checked={perms[key]}
                  onChange={(e) => setPerms({ ...perms, [key]: e.target.checked })}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>

          <label className="block">
            <span className="uppercase text-muted-foreground">Owner Reauthentication Password *</span>
            <input
              type="password"
              required
              value={reauthPassword}
              onChange={(e) => setReauthPassword(e.target.value)}
              placeholder="Enter your Owner password to confirm"
              className="mt-1 w-full border border-border bg-ivory px-3 py-2"
            />
          </label>
          <button
            type="submit"
            className="w-full bg-obsidian py-2.5 font-semibold uppercase tracking-wider text-ivory"
          >
            Save Staff Permissions
          </button>
        </form>

        <div className="space-y-3 lg:col-span-7">
          <h2 className="flex items-center gap-2 font-editorial text-2xl text-foreground">
            <Shield className="h-5 w-5 text-gold" />
            Authorized Staff ({staffMembers.length})
          </h2>
          {staffMembers.map((m) => (
            <div key={m.user_id} className="border border-border bg-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-foreground">{m.email}</p>
                  <span className="mt-1 inline-block border border-gold/60 bg-gold/10 px-2 py-0.5 text-[10px] font-semibold uppercase">
                    {m.role_level as StaffRoleLevel}
                  </span>
                </div>
                {m.role_level !== "owner" && (
                  <button
                    type="button"
                    onClick={() => {
                      const pwd = prompt(`Enter your Owner password to revoke ${m.email}:`);
                      if (!pwd) return;
                      void onRevokeStaff({ userId: m.user_id, reauthPassword: pwd });
                    }}
                    className="inline-flex items-center gap-1 border border-destructive px-3 py-1.5 uppercase text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Revoke
                  </button>
                )}
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {PERM_KEYS.filter(([k]) => m.permissions[k]).map(([k, label]) => (
                  <span key={k} className="border border-border bg-ivory px-2 py-0.5 text-[10px]">
                    {label}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (mode === "developer") {
    return (
      <div className="mt-6 space-y-4 text-xs">
        <div className="border border-border bg-card p-5">
          <h2 className="flex items-center gap-2 font-editorial text-2xl text-foreground">
            <Code2 className="h-5 w-5 text-gold" />
            Developer Diagnostics & Design Token Inspector
          </h2>
          <p className="mt-1 text-muted-foreground">
            Published version: <strong>v{publishedVersion}</strong> · Active sections:{" "}
            {publishedContent.sections.filter((s) => s.visible).length}/{publishedContent.sections.length}
          </p>
          <pre className="mt-4 max-h-96 overflow-auto border border-border bg-obsidian p-4 font-mono text-[11px] text-ivory">
            {JSON.stringify(
              {
                publishedVersion,
                theme: publishedContent.theme,
                sections: publishedContent.sections,
              },
              null,
              2
            )}
          </pre>
        </div>
      </div>
    );
  }

  const filteredLogs = activityLogs.filter((l) => {
    const q = logFilter.trim().toLowerCase();
    if (!q) return true;
    return (
      l.actor_email.toLowerCase().includes(q) ||
      l.action.toLowerCase().includes(q) ||
      l.entity_type.toLowerCase().includes(q)
    );
  });

  return (
    <div className="mt-6 space-y-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border border-border bg-card p-4">
        <h2 className="flex items-center gap-2 font-editorial text-2xl text-foreground">
          <Activity className="h-5 w-5 text-gold" />
          Activity Audit Logs ({filteredLogs.length})
        </h2>
        <input
          value={logFilter}
          onChange={(e) => setLogFilter(e.target.value)}
          placeholder="Filter by email or action..."
          className="border border-border bg-ivory px-3 py-1.5"
        />
      </div>
      <div className="overflow-x-auto border border-border bg-card">
        <table className="w-full text-left">
          <thead className="border-b border-border bg-secondary uppercase text-muted-foreground">
            <tr>
              <th className="p-3">Time</th>
              <th className="p-3">Actor</th>
              <th className="p-3">Role</th>
              <th className="p-3">Action</th>
              <th className="p-3">Entity</th>
              <th className="p-3">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filteredLogs.map((l) => (
              <tr key={l.id}>
                <td className="p-3 whitespace-nowrap">{new Date(l.created_at).toLocaleString()}</td>
                <td className="p-3 font-medium">{l.actor_email}</td>
                <td className="p-3 uppercase">{l.actor_role}</td>
                <td className="p-3 font-mono">{l.action}</td>
                <td className="p-3">{l.entity_type}{l.entity_id ? ` #${l.entity_id.slice(0, 8)}` : ""}</td>
                <td className="p-3 max-w-xs truncate font-mono text-[11px] text-muted-foreground">
                  {l.details}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}