import type {Locale} from '@/types';
import {PlatformNav} from './platform-nav';
import { FinalLanding } from './final-landing';
import "@/app/landing-final-v2.css";
import "@/app/season-landing.css";

export function MarketingLanding({locale}:{locale:Locale}) {
  return <div className="landing-final" dir={locale === "ar" ? "rtl" : "ltr"}>
    <PlatformNav locale={locale} marketing/>
    <FinalLanding locale={locale}/>
  </div>;
}
