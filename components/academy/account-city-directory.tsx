"use client";

import { Building2, ChevronRight, Search } from "lucide-react";
import { cityCounts, cityTotal } from "@/lib/account-city";
import { accountGuideCategories, type AccountGuideCategory } from "@/data/account-learning-guide";
import type { Locale } from "@/types";

export function AccountCityDirectory({ locale, active, onDistrict, onSearch }: {
  locale: Locale;
  active: AccountGuideCategory | null;
  onDistrict: (id: AccountGuideCategory) => void;
  onSearch: () => void;
}) {
  const ar = locale === "ar";
  return <section className="ag-directory">
    <div className="ag-directory-head">
      <h2><Building2 aria-hidden />{ar ? "دليل الحسابات" : "Account directory"} <bdi>{cityTotal}</bdi></h2>
      <button className="ag-directory-search" type="button" onClick={onSearch}><Search aria-hidden />{ar ? "ابحث بالاسم أو كود الحساب" : "Find by name or account code"}</button>
    </div>
    <nav aria-label={ar ? "فئات الحسابات" : "Account families"}>
      {accountGuideCategories.map((district) => <button key={district.id} type="button" aria-pressed={active === district.id} onClick={() => onDistrict(district.id)}>
        <span>{district[locale]}</span><bdi>{cityCounts[district.id]}</bdi><ChevronRight aria-hidden />
      </button>)}
    </nav>
  </section>;
}
