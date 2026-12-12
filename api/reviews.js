import { route } from '../server/http.js'

// Avis Google réels (Places API). Variables Vercel : GOOGLE_PLACES_API_KEY et GOOGLE_PLACE_ID.
// Sans elles, la section avis ne s'affiche pas. Aucun avis n'est modifié ni trié par le site.
export default route(['GET'], async (req, res) => {
  const key = process.env.GOOGLE_PLACES_API_KEY
  const place = process.env.GOOGLE_PLACE_ID
  if (!key || !place) return { configured: false }
  const r = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(place)}?languageCode=fr`, {
    headers: { 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'rating,userRatingCount,reviews,googleMapsUri' },
  })
  if (!r.ok) {
    console.error('Avis Google :', r.status, await r.text().catch(() => ''))
    return { configured: true, error: true }
  }
  const d = await r.json()
  res.setHeader('Cache-Control', 'public, s-maxage=21600, stale-while-revalidate=3600')
  res.statusCode = 200
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(
    JSON.stringify({
      configured: true,
      rating: d.rating,
      count: d.userRatingCount,
      url: d.googleMapsUri,
      reviews: (d.reviews || []).map((v) => ({
        author: v.authorAttribution?.displayName,
        authorUrl: v.authorAttribution?.uri,
        photo: v.authorAttribution?.photoUri,
        rating: v.rating,
        text: v.text?.text || v.originalText?.text || '',
        when: v.relativePublishTimeDescription,
      })),
    }),
  )
})
