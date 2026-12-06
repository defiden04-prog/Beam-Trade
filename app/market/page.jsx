import MarketClient from '@/components/MarketClient';
import { LightTheme } from '@/components/AppLight';
import { getNaosStocks, getNaosTokenInfo } from '@/lib/naos';
import {
  getCoinGeckoCategories,
  getCoinGeckoGlobal,
  getCoinGeckoMarkets,
  getCoinGeckoTrending,
} from '@/lib/coingecko';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Markets | Beam — Live Cryptocurrency Prices & Tokenized Stocks',
  description:
    'Live CoinGecko-style market screener powered by CoinGecko Pro API and Naos Trade: Global Market Cap, Trending, Top Gainers, All Categories, Tokenized Stocks, and direct Buy to Swap.',
};

export default async function MarketPage() {
  const [globalData, trendingCoins, cgTop100, cgCategories, stocksData, mrvData] =
    await Promise.all([
      getCoinGeckoGlobal(),
      getCoinGeckoTrending(),
      getCoinGeckoMarkets({ perPage: 250, page: 1, label: 'Crypto' }),
      getCoinGeckoCategories(),
      getNaosStocks(),
      getNaosTokenInfo({ token: '0xbcc08d83defafd003ec20dbab1de2bf9e9e5e880', chain: 'ROBINHOOD' }),
    ]);

  const extraTokens = mrvData?.success && mrvData.token ? [mrvData.token] : [];

  return (
    <>
      <LightTheme />
      <MarketClient
        globalData={globalData}
        trendingCoins={trendingCoins}
        initialCoins={cgTop100}
        initialCategories={cgCategories}
        stocks={stocksData?.stocks || []}
        extraTokens={extraTokens}
      />
    </>
  );
}
