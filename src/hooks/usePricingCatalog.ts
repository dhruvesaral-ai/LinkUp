import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import type { CoinPackage } from '../data/coinPackages';
import type { DiscoverCreator } from '../data/mockCreators';
import { pricingService, type Plan } from '../services/pricing.service';

async function loadCoinBundles(): Promise<CoinPackage[]> {
  const { subscriptions } = await pricingService.listSubscriptions();
  return subscriptions.map(bundle => ({
    id: bundle.id,
    coins: bundle.coinAmount,
    priceInr: bundle.pricePaise / 100,
    subtitle: bundle.name,
  }));
}

async function loadPlan(): Promise<Plan | null> {
  return (await pricingService.getActivePlan()).plan;
}

function useCatalogResource<T>(load: () => Promise<T>, enabled: boolean) {
  const [data, setData] = useState<T>();
  const [failed, setFailed] = useState(false);
  const [revision, setRevision] = useState(0);

  useFocusEffect(
    useCallback(() => {
      if (!enabled) return;
      let current = true;
      setData(undefined);
      setFailed(false);
      load().then(
        result => {
          if (current) setData(result);
        },
        () => {
          if (current) setFailed(true);
        },
      );
      return () => {
        current = false;
      };
    }, [enabled, load, revision]),
  );

  return { data, failed, retry: () => setRevision(value => value + 1) };
}

export function useCoinBundles(enabled = true) {
  return useCatalogResource(loadCoinBundles, enabled);
}

export function usePublishedPlan() {
  return useCatalogResource(loadPlan, true);
}

export function applyPlatformRates(
  creator: DiscoverCreator,
  plan: Plan | null | undefined,
): DiscoverCreator {
  if (!plan) return creator;
  return {
    ...creator,
    rates: {
      voiceCoinsPerMin: plan.voiceCoinsPerMinute,
      videoCoinsPerMin: plan.videoCoinsPerMinute,
      chatCoins: plan.chatCoinsPerMessage,
      photoCoins: plan.photoCoinsPerPhoto,
    },
  };
}
