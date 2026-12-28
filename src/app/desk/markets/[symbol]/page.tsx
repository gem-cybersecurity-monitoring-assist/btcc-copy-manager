import type { Metadata } from "next";
import { GemMarketShell, PageHead } from "@/components/gem-market-shell";
import { AssetDetail } from "@/components/gem-market-live";
import "../../desk.css";
import "../../market.css";
export function generateStaticParams(){return [{symbol:"btc"},{symbol:"eth"},{symbol:"sol"}];}
export async function generateMetadata({params}:{params:Promise<{symbol:string}>}):Promise<Metadata>{
  const {symbol}=await params; return {title:`${symbol.toUpperCase()} market detail`,description:"GEM asset detail with source timestamp, 7d sparkline, parity and feed-failure state."};
}
export default async function AssetPage({params}:{params:Promise<{symbol:string}>}){
  const {symbol}=await params;
  return <GemMarketShell active="/desk/markets">
    <PageHead eyebrow="Markets · Asset detail" title={`${symbol.toUpperCase()} detail before action`}
      lead="Source-backed price, 24h change, 7-day sparkline and timestamps. Reference data only — confirm venue price, fees, slippage and eligibility before any trade."/>
    <AssetDetail symbol={symbol}/>
  </GemMarketShell>;
}
