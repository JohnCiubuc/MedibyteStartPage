// QGenda on-call search; `q` must already be URI-encoded. An empty search opens the full list.
export const contactSearchUrl = (q) =>
  `https://app.qgenda.com/OnCallSearch/68e7ce6d-aae2-453b-bc2e-01918097b1f5?isFromLandingPage=true&searchString=${q}`
