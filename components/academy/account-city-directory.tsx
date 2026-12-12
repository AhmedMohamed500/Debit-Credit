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
    <header className="ag-section-banner ag-city-banner">
      <h2><Building2 />{ar ? "دليل مدينة الحسابات" : "Account City directory"}</h2>
      <p>{ar ? `ابحث في ${cityTotal} حسابًا أو اختر الفئة المحاسبية.` : `Search ${cityTotal} reference accounts or choose a family.`}</p>
    </header>
    <button className="ag-directory-search" type="button" onClick={onSearch}><Search />{ar ? "ابحث بالاسم أو كود الحساب" : "Find by name or account code"}</button>
    <nav aria-label={ar ? "فئات الحسابات" : "Account families"}>
      {accountGuideCategories.map((district) => <button key={district.id} type="button" aria-pressed={active === district.id} onClick={() => onDistrict(district.id)}>
        <span>{district[locale]}</span><bdi>{cityCounts[district.id]}</bdi><ChevronRight aria-hidden />
      </button>)}
    </nav>
  </section>;
}
