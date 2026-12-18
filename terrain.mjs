// Same-origin proxy for real-elevation tiles (AWS Terrarium DEM). The game tries the AWS bucket directly first;
// this is the fallback for networks/browsers that block it. Usage: /.netlify/functions/terrain?z=13&x=1&y=2
export default async (req) => {
  const u = new URL(req.url);
  const z = +u.searchParams.get("z"), x = +u.searchParams.get("x"), y = +u.searchParams.get("y");
  if (!Number.isInteger(z) || !Number.isInteger(x) || !Number.isInteger(y) || z < 0 || z > 15 || x < 0 || y < 0 || x >= 2 ** z || y >= 2 ** z)
    return new Response("bad tile", { status: 400 });
  try {
    const r = await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`);
    if (!r.ok) return new Response("upstream " + r.status, { status: 502 });
    return new Response(await r.arrayBuffer(), { headers: { "content-type": "image/png", "cache-control": "public, max-age=2592000" } });
  } catch (e) { return new Response("fetch failed", { status: 502 }); }
};
