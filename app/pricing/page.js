import { publicPageMetadata } from '../lib/public-site.mjs';
import { getAdminClient } from '../lib/serverAuth';
import { DEFAULT_PLAN, planConfig } from '../lib/monetization.mjs';
import PricingView from './PricingView';

export const metadata = publicPageMetadata({
  title: 'Pricing',
  description: 'Compare FocusED Free, Premium and Learning Centre plans. Prices are in UZS, with no automatic charges.',
  path: '/pricing',
});

// Prices come from the plan settings administrators edit, refreshed every ten minutes.
// If the settings cannot be read, the published defaults are shown rather than an error.
export const revalidate = 600;

async function currentPlan() {
  try {
    const { data, error } = await getAdminClient().from('premium_plan_config').select('settings').eq('id', true).maybeSingle();
    if (error) throw error;
    return planConfig(data?.settings || DEFAULT_PLAN);
  } catch { return planConfig(DEFAULT_PLAN); }
}

export default async function PricingPage() {
  return <PricingView config={await currentPlan()} />;
}
