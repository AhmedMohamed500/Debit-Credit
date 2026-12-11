import { CloudCompetition } from "@/components/cloud/competition";
import { GuestCompetition } from "@/components/cloud/guest-competition";
import { headers } from "next/headers";
import { requireUser } from "@/lib/server/auth/guards";
import { HttpError } from "@/lib/server/security/http";
import type { Locale } from "@/types";
export const metadata={title:"competition",robots:{index:false,follow:false}};
export const dynamic="force-dynamic";
export default async function Page({params}:{params:Promise<{locale:Locale}>}){
 const {locale}=await params;
 try { await requireUser(await headers()); }
 catch (error) {
   if(error instanceof HttpError && [401,503].includes(error.status))return <GuestCompetition locale={locale}/>;
   throw error;
 }
 return <CloudCompetition locale={locale}/>;
}
