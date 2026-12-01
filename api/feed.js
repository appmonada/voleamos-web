export const config = {
  runtime: 'edge',
};

const DEFAULT_SUPABASE_URL = 'https://uifxmmhetbefdhrxkvue.supabase.co';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Accept, apikey, x-supabase-anon-key',
};

function buildUpstreamSpec(resource, mode) {
  const isLite = mode === 'lite';
  // Round timestamp to 60-second buckets so all concurrent clients share one cache snapshot
  const nowBucket = new Date(Math.floor(Date.now() / 60000) * 60000).toISOString();

  switch (resource) {
    case 'game_sessions':
      return {
        path: isLite
          ? `/rest/v1/game_sessions?select=id,title,venue,district,starts_at,level,capacity,taken,price,profiles:organizer_id(name)&starts_at=gt.${encodeURIComponent(nowBucket)}&order=starts_at.asc&limit=20`
          : `/rest/v1/game_sessions?select=*,profiles:organizer_id(name)&starts_at=gt.${encodeURIComponent(nowBucket)}&order=starts_at.asc&limit=100`,
        sMaxAge: 10,
        swr: 30,
      };
    case 'live_scoreboards':
      return {
        path: isLite
          ? '/rest/v1/live_scoreboards?select=id,code,team_a,team_b,score_a,score_b,sets_a,sets_b,mode_label,is_live&is_live=eq.true&order=updated_at.desc&limit=15'
          : '/rest/v1/live_scoreboards?select=*&is_live=eq.true&order=updated_at.desc&limit=30',
        sMaxAge: 3,
        swr: 10,
      };
    case 'teams':
      return {
        path: isLite
          ? '/rest/v1/teams?select=id,name,district,wins,losses&order=wins.desc&limit=20'
          : '/rest/v1/teams?select=*,profiles:captain_id(name),team_members(*,profiles:user_id(name))&order=wins.desc,created_at.asc&limit=100',
        sMaxAge: 15,
        swr: 45,
      };
    case 'courts':
      return {
        path: isLite
          ? '/rest/v1/courts?select=id,name,district,price_per_hour&order=name.asc&limit=20'
          : '/rest/v1/courts?select=*,court_reviews(*,profiles:user_id(name))&order=created_at.desc&limit=100',
        sMaxAge: 30,
        swr: 120,
      };
    case 'tournaments':
      return {
        path: isLite
          ? '/rest/v1/tournaments?select=id,name,format,starts_at&order=starts_at.desc&limit=15'
          : '/rest/v1/tournaments?select=*&order=starts_at.desc&limit=50',
        sMaxAge: 15,
        swr: 45,
      };
    default:
      return null;
  }
}

export default async function handler(req) {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: {
        ...CORS_HEADERS,
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });
  }

  const url = new URL(req.url);
  const resource = url.searchParams.get('resource') || '';
  const mode = url.searchParams.get('mode') || 'full';
  const spec = buildUpstreamSpec(resource, mode);

  if (!spec) {
    return new Response(
      JSON.stringify({
        error: 'Invalid resource',
        allowed: ['game_sessions', 'live_scoreboards', 'teams', 'courts', 'tournaments'],
      }),
      {
        status: 400,
        headers: {
          ...CORS_HEADERS,
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store',
        },
      },
    );
  }

  const supabaseUrl = (process.env.SUPABASE_URL || DEFAULT_SUPABASE_URL).replace(/\/+$/, '');
  const anonKey =
    process.env.SUPABASE_ANON_KEY ||
    req.headers.get('apikey') ||
    req.headers.get('x-supabase-anon-key') ||
    '';

  if (!anonKey) {
    return new Response(JSON.stringify({ error: 'Missing public API key' }), {
      status: 401,
      headers: {
        ...CORS_HEADERS,
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });
  }

  try {
    const upstreamRes = await fetch(`${supabaseUrl}${spec.path}`, {
      method: 'GET',
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
        Accept: 'application/json',
        'Accept-Profile': 'public',
      },
    });

    const bodyText = await upstreamRes.text();

    // Never cache upstream errors or unauthorized responses at the shared CDN
    if (upstreamRes.status !== 200) {
      return new Response(bodyText, {
        status: upstreamRes.status,
        headers: {
          ...CORS_HEADERS,
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store',
        },
      });
    }

    const cacheValue = `public, max-age=0, s-maxage=${spec.sMaxAge}, stale-while-revalidate=${spec.swr}`;
    return new Response(bodyText, {
      status: 200,
      headers: {
        ...CORS_HEADERS,
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': cacheValue,
        'CDN-Cache-Control': cacheValue,
        'Vercel-CDN-Cache-Control': cacheValue,
        'X-Voleamos-Resource': resource,
      },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: 'Upstream fetch failed', detail: String(err?.message || err) }),
      {
        status: 502,
        headers: {
          ...CORS_HEADERS,
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store',
        },
      },
    );
  }
}
