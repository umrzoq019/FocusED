import { AuthError } from './serverAuth';
import { DEFAULT_PLAN, planConfig } from './monetization.mjs';
export async function membershipStatus(auth) {
    const { data,error } = await auth.admin.rpc('focused_membership_status',{profile_id:auth.profile.id});
    if(error || !data) throw new AuthError('Account allowances could not be verified. Please retry.',503);
    return data;
}
export async function reserveAssessment(auth,feature) {
    const {data,error}=await auth.admin.rpc('focused_reserve_assessment',{profile_id:auth.profile.id,feature_name:feature});
    if(error) throw new AuthError('Assessment allowances could not be verified. Please retry.',503);
    if(!data?.success) throw new AuthError(data?.error || 'Your monthly assessment allowance has been reached.',402);
    return data.receipt;
}
export async function finishAssessment(auth,receipt,success) {
    if(!receipt) return;
    const {data,error}=await auth.admin.rpc('focused_finish_assessment',{profile_id:auth.profile.id,receipt_id:receipt,succeeded:success});
    if(error || data?.success===false) throw new AuthError('The assessment allowance could not be finalized. Please retry.',503);
}
let exchangeCache=null;
let lastExchangeAttempt=0;
// Official CBU USD quotation independently verified on 20 October 2026.
// This dated server-only snapshot stays explicitly stale until a live rate wins.
const LAST_VERIFIED_EXCHANGE=Object.freeze({rate:12044.72,date:'20.10.2026',source:'https://cbu.uz/en/arkhiv-kursov-valyut/print/',stale:true});
export async function publicPlan(admin) {
    const {data,error}=await admin.from('premium_plan_config').select('settings').eq('id',true).maybeSingle();
    if(error) throw new AuthError('Premium plan information is unavailable.',503);
    const config=planConfig(data?.settings || DEFAULT_PLAN);
    if((!exchangeCache || Date.now()-exchangeCache.fetchedAt>6*3600000) && Date.now()-lastExchangeAttempt>60000) {
        lastExchangeAttempt=Date.now();
        try {
            const response=await fetch('https://cbu.uz/en/arkhiv-kursov-valyut/json/USD/',{signal:AbortSignal.timeout(2000),cache:'no-store'});
            const rows=await response.json(),row=Array.isArray(rows)?rows.find(item=>item?.Ccy==='USD'):null;
            const dateParts=/^(\d{2})\.(\d{2})\.(\d{4})$/.exec(row?.Date || '');
            const stamp=dateParts?new Date(Date.UTC(Number(dateParts[3]),Number(dateParts[2])-1,Number(dateParts[1]))):null;
            const validDate=stamp && stamp.getUTCDate()===Number(dateParts[1]) && stamp.getUTCMonth()+1===Number(dateParts[2]) && stamp.getUTCFullYear()===Number(dateParts[3]);
            const rate=Number(row?.Rate)/Number(row?.Nominal);
            if(!response.ok || !row || !validDate || !Number.isFinite(Number(row.Rate)) || !(Number(row.Rate)>0) || !Number.isFinite(Number(row.Nominal)) || !(Number(row.Nominal)>0) || !Number.isFinite(rate) || !(rate>0)) throw new Error('Rate unavailable');
            exchangeCache={rate,date:row.Date,fetchedAt:Date.now(),source:'https://cbu.uz/en/arkhiv-kursov-valyut/'};
        } catch { /* Keep the last verified, explicitly dated quotation. */ }
    }
    return {config,exchange:exchangeCache ? {...exchangeCache,stale:Date.now()-exchangeCache.fetchedAt>24*3600000}:LAST_VERIFIED_EXCHANGE};
}
