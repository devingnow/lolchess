"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

// Riot API Key (실습용)
const API_KEY = process.env.NEXT_PUBLIC_API_KEY; 
const REGION = "kr";

// 내 계정 + 친구들 Riot ID (gameName + tagLine)
const SUMMONERS = [
  { gameName: "LoLStats", tagLine: "KR1" },
  { gameName: "로마 이모부", tagLine: "KR1" },
  { gameName: "Kuzei", tagLine: "7675" },
  { gameName: "Goddes of sphere", tagLine: "KR1" },
  { gameName: "Mango flavor", tagLine: "KR1" },
];

// 티어 순서 점수화
const tierOrder: Record<string, number> = {
  CHALLENGER: 9,
  GRANDMASTER: 8,
  MASTER: 7,
  DIAMOND: 6,
  PLATINUM: 5,
  GOLD: 4,
  SILVER: 3,
  BRONZE: 2,
  IRON: 1,
};

export default function TierRanking() {

  
  const [ranking, setRanking] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTiers = async () => {
      try {
        const results = await Promise.all(
          SUMMONERS.map(async ({ gameName, tagLine }) => {
            // 1. Riot ID로 계정 정보 가져오기
            const accountRes = await fetch(
              `https://asia.api.riotgames.com/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(
                gameName
              )}/${encodeURIComponent(tagLine)}?api_key=${API_KEY}`
            );

            if (!accountRes.ok) {
              return {
                name: `${gameName}#${tagLine}`,
                tier: "UNRANKED",
                rank: "",
                lp: 0,
                score: 0,
              };
            }

            const account = await accountRes.json();
            const summonerId = account.puuid; // TFT용 PUUID

            // 2. TFT 솔로 랭크 가져오기
            const leagueRes = await fetch(
              `https://${REGION}.api.riotgames.com/tft/league/v1/by-puuid/${summonerId}?api_key=${API_KEY}`
            );

            console.log('하이',leagueRes)
            console.log('뜨냐')
            const leagues = await leagueRes.json();

            console.log('ㅁㄴㅇㄹ',leagues);

            if (!leagues || !Array.isArray(leagues) || leagues.length === 0) {
              return {
                name: `${gameName}#${tagLine}`,
                tier: "UNRANKED",
                rank: "",
                lp: 0,
                score: 0,
              };
            }

            // TFT 솔로 랭크만
            const tftRank = leagues.find((l: any) => l.queueType === "RANKED_TFT");

            if (!tftRank) {
              return {
                name: `${gameName}#${tagLine}`,
                tier: "UNRANKED",
                rank: "",
                lp: 0,
                score: 0,
              };
            }

            const score =
              (tierOrder[tftRank.tier] || 0) * 1000 +
              (5 - (["I", "II", "III", "IV"].indexOf(tftRank.rank) + 1)) * 100 +
              tftRank.leaguePoints;
              console.log('티어확인', tftRank.tier)

            return {
              name: `${gameName}#${tagLine}`,
              tier: tftRank.tier,
              rank: tftRank.rank,
              lp: tftRank.leaguePoints,
              score,
            };
          })
        );

        results.sort((a, b) => b.score - a.score);
        setRanking(results);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchTiers();
  }, []);

  if (loading) return <p>불러오는 중...</p>;

  return (
    <div className="p-6">
      <h1 className="w-full text-5xl font-bold mb-8 text-center">강동구배 TFT 순위</h1>
      <ol className="space-y-3">
        {ranking.map((r, idx) => (
          <li
            key={idx}
            className="p-3 border rounded flex justify-between items-center"
          >
            <div className="flex font-semibold relative h-16 items-center">
              {idx + 1}위: {r.name}
            </div>
            <span className="flex items-center">
              <Image src={`/${r.tier}.png`} alt='티어아이콘' width={96} height={96} className='absolute right-50'/> 
              <span>{r.tier} {r.rank} ({r.lp} LP)</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
