// Données structurées (schema.org) communes : le studio, décrit une fois sur l'accueil,
// et repris ailleurs par son identifiant (@id)

export const idOrganisation = `${siteUrl}/#organisation`
export const idSite = `${siteUrl}/#site`

/** Le studio : organisation et service professionnel local (sous-type de LocalBusiness) */
export function organisationLd(description: string) {
  // Réseaux : seulement les vraies adresses (les « # » restant à remplir dans site.ts sont ignorés)
  const sameAs = reseaux.map((r) => r.url).filter((u) => /^https?:\/\//.test(u))
  return {
    '@type': ['Organization', 'ProfessionalService'],
    '@id': idOrganisation,
    name: 'Sepia',
    url: `${siteUrl}/`,
    description,
    slogan: accroche,
    email,
    image: `${siteUrl}/medias/maison-ocre/hero.jpg`,
    areaServed: { '@type': 'AdministrativeArea', name: 'Suisse romande' },
    ...(ville ? { address: { '@type': 'PostalAddress', addressLocality: ville, addressCountry: 'CH' } } : {}),
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      email,
      url: `${siteUrl}/contact/`,
      availableLanguage: ['fr'],
    },
    knowsAbout: ['Création de sites internet', 'Site vitrine', 'E-commerce', 'Identité visuelle', 'Webdesign', 'Photographie', 'Vidéo'],
    knowsLanguage: 'fr',
    ...(sameAs.length ? { sameAs } : {}),
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Services',
      itemListElement: listeServices.map((s) => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          '@id': `${siteUrl}/services/#${s.id}`,
          name: s.nom,
          description: s.texte,
          serviceType: s.nom,
          url: `${siteUrl}/services/#${s.id}`,
          provider: { '@id': idOrganisation },
        },
      })),
    },
  }
}
