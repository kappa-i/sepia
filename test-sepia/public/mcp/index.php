<?php
/**
 * Serveur MCP du site (https://modelcontextprotocol.io), transport « Streamable HTTP »,
 * sans état et en lecture seule : des agents peuvent lister les projets, les services, la FAQ
 * et le contact du studio. Adresse : /mcp/ (décrite dans /.well-known/mcp/server-card.json).
 *
 * Les données viennent de site.json, à côté, régénéré à chaque `npm run generate`
 * (server/routes/mcp/site.json.ts). Ce fichier ne lit rien d'autre et n'écrit rien.
 * Nécessite PHP (Hostinger l'a par défaut).
 */

const VERSION_SERVEUR = '1.0.0';
const VERSIONS_PROTOCOLE = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept, Mcp-Session-Id, Mcp-Protocol-Version, Last-Event-ID');
header('Cache-Control: no-store');

$methode = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($methode === 'OPTIONS') {
    http_response_code(204);
    exit;
}
if ($methode !== 'POST') {
    // Pas de flux SSE côté serveur : uniquement des requêtes POST JSON-RPC
    http_response_code(405);
    header('Allow: POST, OPTIONS');
    header('Content-Type: application/json');
    echo json_encode(['error' => 'Serveur MCP : envoyer des requêtes JSON-RPC en POST.']);
    exit;
}

function repondre($corps, int $statut = 200): void
{
    http_response_code($statut);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($corps, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
}

function erreur($id, int $code, string $message): array
{
    return ['jsonrpc' => '2.0', 'id' => $id, 'error' => ['code' => $code, 'message' => $message]];
}

function donnees(): array
{
    static $d = null;
    if ($d === null) {
        $brut = @file_get_contents(__DIR__ . '/site.json');
        $d = $brut ? (json_decode($brut, true) ?: []) : [];
    }
    return $d;
}

function resultatTexte($valeur): array
{
    return [
        'content' => [['type' => 'text', 'text' => json_encode($valeur, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT)]],
        'structuredContent' => is_array($valeur) && array_is_list($valeur) ? ['items' => $valeur] : $valeur,
    ];
}

function outils(): array
{
    $lecture = ['readOnlyHint' => true, 'openWorldHint' => false];
    return [
        [
            'name' => 'list_projects',
            'title' => 'Lister les projets',
            'description' => 'Liste les réalisations du studio Sepia (titre, savoir-faire, année, résumé, adresse de la page). Filtre facultatif par savoir-faire, ex. « Identité », « Site vitrine », « E-commerce ».',
            'inputSchema' => [
                'type' => 'object',
                'properties' => ['tag' => ['type' => 'string', 'description' => 'Savoir-faire à filtrer (insensible à la casse)']],
            ],
            'annotations' => $lecture,
        ],
        [
            'name' => 'get_project',
            'title' => 'Détail d’un projet',
            'description' => 'Fiche complète d’un projet : client, secteur, rôle du studio, défi, réponse, témoignage, lien du site réalisé.',
            'inputSchema' => [
                'type' => 'object',
                'properties' => ['slug' => ['type' => 'string', 'description' => 'Identifiant du projet, tel que renvoyé par list_projects']],
                'required' => ['slug'],
            ],
            'annotations' => $lecture,
        ],
        [
            'name' => 'list_services',
            'title' => 'Services du studio',
            'description' => 'Les services proposés par Sepia (sites vitrines, e-commerce, identité visuelle, photo & vidéo) avec leur description et ce qu’ils comprennent.',
            'inputSchema' => ['type' => 'object', 'properties' => new stdClass()],
            'annotations' => $lecture,
        ],
        [
            'name' => 'get_faq',
            'title' => 'Questions fréquentes',
            'description' => 'Questions fréquentes sur les tarifs, les délais, la mise à jour du site et le référencement.',
            'inputSchema' => ['type' => 'object', 'properties' => new stdClass()],
            'annotations' => $lecture,
        ],
        [
            'name' => 'get_contact',
            'title' => 'Contacter le studio',
            'description' => 'Adresse e-mail, ville, réseaux et page de contact du studio. Le studio travaille sur devis : pour un projet, lui écrire.',
            'inputSchema' => ['type' => 'object', 'properties' => new stdClass()],
            'annotations' => $lecture,
        ],
    ];
}

function appelerOutil(string $nom, array $args): ?array
{
    $d = donnees();
    switch ($nom) {
        case 'list_projects':
            $tag = isset($args['tag']) && is_string($args['tag']) ? mb_strtolower(trim($args['tag'])) : '';
            $liste = [];
            foreach ($d['projets'] ?? [] as $p) {
                $tags = array_map('mb_strtolower', $p['tags'] ?? []);
                if ($tag !== '' && !in_array($tag, $tags, true)) continue;
                $liste[] = array_intersect_key($p, array_flip(['slug', 'titre', 'tags', 'annee', 'description', 'url']));
            }
            return resultatTexte($liste);
        case 'get_project':
            $slug = isset($args['slug']) && is_string($args['slug']) ? trim($args['slug']) : '';
            foreach ($d['projets'] ?? [] as $p) {
                if ($p['slug'] === $slug) return resultatTexte($p);
            }
            return ['content' => [['type' => 'text', 'text' => "Projet « $slug » introuvable. Utiliser list_projects pour les identifiants."]], 'isError' => true];
        case 'list_services':
            return resultatTexte($d['services'] ?? []);
        case 'get_faq':
            return resultatTexte($d['faq'] ?? []);
        case 'get_contact':
            return resultatTexte([
                'nom' => $d['nom'] ?? 'Sepia',
                'email' => $d['email'] ?? null,
                'ville' => $d['ville'] ?? null,
                'site' => $d['url'] ?? null,
                'page_contact' => rtrim($d['url'] ?? '', '/') . '/contact/',
                'reseaux' => $d['reseaux'] ?? [],
            ]);
    }
    return null;
}

function traiter(array $msg): ?array
{
    $id = $msg['id'] ?? null;
    $methode = $msg['method'] ?? null;
    if (!is_string($methode)) return erreur($id, -32600, 'Requête invalide');
    // Notification (pas d'id) : rien à répondre
    if (!array_key_exists('id', $msg)) return null;

    switch ($methode) {
        case 'initialize':
            $demandee = $msg['params']['protocolVersion'] ?? null;
            return ['jsonrpc' => '2.0', 'id' => $id, 'result' => [
                'protocolVersion' => in_array($demandee, VERSIONS_PROTOCOLE, true) ? $demandee : VERSIONS_PROTOCOLE[0],
                'capabilities' => ['tools' => ['listChanged' => false]],
                'serverInfo' => ['name' => 'sepia', 'title' => 'Sepia — agence de design & web', 'version' => VERSION_SERVEUR],
                'instructions' => 'Serveur en lecture seule du studio Sepia (Lausanne). Contenu en français. Pour un devis, renvoyer vers l’e-mail donné par get_contact.',
            ]];
        case 'ping':
            return ['jsonrpc' => '2.0', 'id' => $id, 'result' => new stdClass()];
        case 'tools/list':
            return ['jsonrpc' => '2.0', 'id' => $id, 'result' => ['tools' => outils()]];
        case 'tools/call':
            $nom = $msg['params']['name'] ?? '';
            $args = $msg['params']['arguments'] ?? [];
            $resultat = is_string($nom) ? appelerOutil($nom, is_array($args) ? $args : []) : null;
            if ($resultat === null) return erreur($id, -32602, "Outil inconnu : $nom");
            return ['jsonrpc' => '2.0', 'id' => $id, 'result' => $resultat];
    }
    return erreur($id, -32601, "Méthode non prise en charge : $methode");
}

$corps = json_decode(file_get_contents('php://input') ?: '', true);
if (!is_array($corps)) {
    repondre(erreur(null, -32700, 'JSON invalide'), 400);
    exit;
}

// Lot de messages (anciennes versions du protocole) ou message seul
if (array_is_list($corps)) {
    $reponses = array_values(array_filter(array_map(fn($m) => is_array($m) ? traiter($m) : erreur(null, -32600, 'Requête invalide'), $corps)));
    if (!$reponses) {
        http_response_code(202);
        exit;
    }
    repondre($reponses);
    exit;
}
$reponse = traiter($corps);
if ($reponse === null) {
    http_response_code(202);
    exit;
}
repondre($reponse);
