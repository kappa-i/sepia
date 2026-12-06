/**
 * Les services du studio (textes). Mis en images côté site par app/utils/services.ts ;
 * lus aussi côté serveur pour les fichiers destinés aux agents.
 *
 * TODO : relire et ajuster les textes (contenu provisoire, à valider)
 */

export interface Service {
  /** Ancre sur la page Services */
  id: string
  nom: string
  /** Savoir-faire des fiches projet qui correspondent (pour trouver un projet d'exemple) */
  tags: string[]
  /** Texte court, pour l'accueil */
  texte: string
  /** Ce que comprend le service (pastilles de l'accueil) */
  inclus: string[]
  /** Page Services uniquement (l'accueil reste court) : le service raconté plus en détail */
  recit: string[]
  /** Facultatif : image imposée (chemin depuis public/), à la place du visuel du projet d'exemple */
  image?: string
}

export const listeServices: Service[] = [
  {
    id: 'sites-vitrines',
    nom: 'Sites vitrines',
    tags: ['Site vitrine'],
    texte:
      'Un site sur mesure qui présente votre activité et donne envie de vous contacter. Pensé pour le référencement dès la maquette, rapide sur mobile, et simple à mettre à jour vous-même.',
    inclus: ['Design sur mesure', 'Développement', 'Référencement', 'Mises à jour faciles'],
    recit: [
      'Tout commence par une conversation. Avant de parler couleurs ou mise en page, on cherche à comprendre votre métier, les personnes que vous voulez toucher et ce qu’elles doivent trouver en arrivant sur votre site.',
      'On dessine ensuite des pages sur mesure, pensées d’abord pour le téléphone, avec des textes clairs et une structure que Google comprend. Une fois le site en ligne, vous gardez la main : textes, photos et réalisations se modifient depuis une interface simple.',
    ],
  },
  {
    id: 'e-commerce',
    nom: 'E-commerce',
    tags: ['E-commerce'],
    texte:
      'Une boutique en ligne construite autour de vos produits : un catalogue clair, un paiement sécurisé et une gestion des commandes qui ne vous prend pas vos journées.',
    inclus: ['Catalogue', 'Paiement en ligne', 'Livraison', 'Suivi des commandes'],
    recit: [
      'Une bonne boutique ne se remarque pas : on y trouve vite ce qu’on cherche, on comprend le prix, la livraison, et on paie sans hésiter. C’est ce parcours qu’on construit en premier, autour de vos produits.',
      'Paiement, frais de port, stocks, e-mails de confirmation : on met en place uniquement les outils dont vous avez besoin, puis on vous accompagne pour que la gestion des commandes reste une affaire de quelques minutes par jour.',
    ],
  },
  {
    id: 'applications',
    nom: 'Applications',
    tags: ['Application', 'Application web', 'Application mobile'],
    image: '/medias/compagnon/hero.jpg',
    texte:
      'Une application web ou mobile pensée pour un usage précis : outil interne, espace client ou assistant du quotidien. Simple à prendre en main, installable sur le téléphone, et qui fait gagner du temps chaque jour.',
    inclus: ['Conception', 'Application web & mobile', 'Notifications', 'Intelligence artificielle'],
    recit: [
      'Une bonne application part d’un geste qu’on répète trop souvent : noter une tâche, suivre une demande, retrouver une information. On commence par observer ce geste, puis on dessine l’écran le plus court possible pour l’accomplir.',
      'On la développe ensuite pour le navigateur et le téléphone, installable sans passer par les stores, avec les notifications, la synchronisation et, quand c’est utile, une intelligence artificielle qui comprend ce qu’on lui écrit. Vous la testez au fil de la construction, et elle évolue avec vous.',
    ],
  },
  {
    id: 'identite-visuelle',
    nom: 'Identité visuelle',
    tags: ['Identité'],
    texte:
      'Logo, couleurs, typographies : une image cohérente et reconnaissable, déclinée de votre site à vos réseaux sociaux et à vos supports imprimés.',
    inclus: ['Logo', 'Palette', 'Typographies', 'Charte graphique'],
    recit: [
      'Une identité ne se résume pas à un logo. On commence par ce qui vous rend différent, votre histoire, vos clients, votre ton, avant de proposer plusieurs pistes visuelles bien distinctes.',
      'La piste retenue est affinée jusqu’au détail, puis rassemblée dans une charte simple que vous et vos prestataires pourrez suivre. Et si le site se fait en même temps, l’un nourrit l’autre.',
    ],
  },
  {
    id: 'photo-video',
    nom: 'Photo & vidéo',
    tags: ['Photo & vidéo', 'Photo', 'Photographie', 'Vidéo', 'Shooting', 'Aftermovie'],
    texte:
      'Des images qui sont vraiment les vôtres : shootings photo de votre équipe, de vos produits ou de vos lieux, aftermovies de vos événements et vidéos courtes pour les réseaux sociaux.',
    inclus: ['Shooting photo', 'Aftermovie', 'Vidéos pour les réseaux', 'Retouche & montage'],
    recit: [
      'Un beau site ou une belle identité méritent mieux que des photos de banque d’images. On vient sur place, dans votre atelier, votre boutique ou votre événement, pour saisir ce qui fait votre quotidien et vos gens.',
      'Portraits, produits, ambiance, aftermovie d’un lancement ou d’une soirée, formats courts pour Instagram et TikTok : chaque prise est pensée pour s’accorder à votre image, puis retouchée et montée pour être prête à publier.',
    ],
  },
]
