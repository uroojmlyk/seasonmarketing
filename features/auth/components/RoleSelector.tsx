// FILE PATH: features/auth/components/RoleSelector.tsx   (REPLACE)
// Sign up step 1: 12 account types, 3 groups me (aam aadmi pehle, phir professionals).
"use client";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import {
  faBriefcase,
  faBullhorn,
  faBuilding,
  faCity,
  faHelmetSafety,
  faKey,
  faLaptopHouse,
  faScaleBalanced,
  faScrewdriverWrench,
  faSearchDollar,
  faUserTie,
  faUsersGear,
} from "@fortawesome/free-solid-svg-icons";
import type { PublicRole } from "@/features/auth/types/auth.types";
import { PUBLIC_ROLES } from "@/lib/constants/auth";

export const ROLE_ICONS: Record<PublicRole, IconDefinition> = {
  agent: faUserTie,
  agency_admin: faBuilding,
  consultant: faBriefcase,
  marketing_company: faBullhorn,
  developer: faCity,
  contractor: faHelmetSafety,
  online_seller: faLaptopHouse,
  property_manager: faUsersGear,
  owner: faKey,
  buyer_tenant: faSearchDollar,
  finance_legal: faScaleBalanced,
  service_provider: faScrewdriverWrench,
};

const GROUPS: { title: string; text: string; roles: PublicRole[] }[] = [
  {
    title: "For yourself",
    text: "Buying, renting, investing or selling your own property",
    roles: ["buyer_tenant", "owner"],
  },
  {
    title: "Property professionals",
    text: "You buy, sell, rent out or market property for others",
    roles: ["agent", "agency_admin", "marketing_company", "consultant", "online_seller", "property_manager"],
  },
  {
    title: "Builders and services",
    text: "You build, finance, or provide services to the property market",
    roles: ["developer", "contractor", "finance_legal", "service_provider"],
  },
];

export default function RoleSelector({
  value,
  onChange,
  error,
}: {
  value?: PublicRole;
  onChange: (role: PublicRole) => void;
  error?: string;
}) {
  const byId = new Map(PUBLIC_ROLES.map((r) => [r.value, r]));

  return (
    <div className="space-y-8">
      {GROUPS.map((group) => (
        <fieldset key={group.title}>
          <legend className="w-full">
            <span className="block text-[15px] font-semibold text-ink">{group.title}</span>
            <span className="mt-0.5 block text-sm text-neutral-500">{group.text}</span>
          </legend>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {group.roles.map((id) => {
              const r = byId.get(id);
              if (!r) return null;
              const active = value === id;
              return (
                <label
                  key={id}
                  className={`relative flex cursor-pointer items-start gap-3.5 rounded-xl border bg-white p-4 transition-[border-color,box-shadow] focus-within:ring-4 focus-within:ring-brand-500/15 ${
                    active ? "border-brand-500 shadow-[0_0_0_1px_var(--color-brand-500)]" : "border-neutral-200 hover:border-neutral-400"
                  }`}
                >
                  <input type="radio" name="role" value={id} checked={active} onChange={() => onChange(id)} className="sr-only" />
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                      active ? "bg-brand-500 text-white" : "bg-neutral-100 text-neutral-700"
                    }`}
                  >
                    <FontAwesomeIcon icon={ROLE_ICONS[id]} className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1 pr-6">
                    <span className="block text-[15px] font-semibold leading-snug text-ink">{r.label}</span>
                    <span className="mt-1 block text-[13px] leading-relaxed text-neutral-600">{r.description}</span>
                  </span>
                  <span
                    aria-hidden="true"
                    className={`absolute right-4 top-4 flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                      active ? "border-brand-500" : "border-neutral-300"
                    }`}
                  >
                    {active && <span className="h-2.5 w-2.5 rounded-full bg-brand-500" />}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}

      {error && (
        <p role="alert" className="text-sm font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}