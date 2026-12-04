"""Chapitre III — Le tournoi des apprenti(e)s, au plus près du récit du MJ."""
from common import VO, K, E, B, G, J

def apply(s):
    b = s.beat
    TAV = s.place('c3p1', 'intro', 0)
    GATE = s.place('c3p1', 'intro', 9)
    OFFICE = s.place('c3p2', 'intro', 0)
    BED = s.place('c3p2', 'intro', 9)
    STREET = s.place('c3p4', 'intro', 0)
    PUB = s.place('c3p1', 'intro', 0, 'Une taverne de Dassom')
    COL = s.place('c3p4', 'intro', 8)
    VOID = s.place('c3p5', 'intro', 0)
    LAB = s.place('c3p6', 'intro', 0)
    ROOF = s.place('c3p10', 'intro', 0)
    MA, KY, HI, MB, GE, JO = 'Maebril', 'Kayla', 'Hilam', 'Messire Balai', 'Georges', 'Jordan'
    VE, PE, FR, SO, ZA, SA = 'Ven', 'Pennedra', 'Frolgor', 'Soryan', 'Zackarie', 'Sameron'
    NJ = 'Les nouveaux jumeaux endormis'

    # Partie 1 : les oisillons du Griffon
    s.set('c3p1', 'intro', [
        b(TAV, VO, 'Sans s’éterniser, les aventuriers retournent au Griffon Doré pour retrouver Maebril.', (MA, 'neutral'), (K, 'neutral')),
        b(TAV, VO, 'Maebril est ravi de comprendre qu’ils ont rencontré la grande fée. Il leur sourit… surtout à Kala et Bolduc, les seuls à s’être montrés avenants jusqu’ici.', (MA, 'happy'), (K, 'friendly'), (B, 'happy')),
        b(TAV, MA, 'Je vais être honnête : ce sont les jumeaux qui m’ont parlé de vous. Ils m’ont guidé pour que je vous aide.', (MA, 'friendly'), (K, 'surprised')),
        b(TAV, VO, 'Ébérien sort alors le pendentif au colibri trouvé près du ver géant.', (E, 'neutral'), (MA, 'surprised')),
        b(TAV, VO, 'Les larmes montent aux yeux du tavernier. Ce médaillon appartenait à son compagnon, John… le même aventurier qui possédait la dague noire.', (MA, 'sad'), (E, 'sad')),
        b(TAV, MA, 'Gardez-le. Avec lui, vous pourrez lire le tableau de chasse… du moins, les contrats à votre niveau de réputation. Vous voilà oisillons de la guilde du Griffon.', (MA, 'sad'), (K, 'neutral')),
        b(TAV, B, 'John n’était qu’un oisillon, lui aussi ? Avec une dague pareille ?', (B, 'surprised'), (MA, 'sad')),
        b(TAV, VO, 'Maebril ne s’étend pas davantage.', (MA, 'neutral')),
        b(TAV, B, 'Et… vous ne connaîtriez pas la recette du roulé céleste, par hasard ?', (B, 'thinking'), (MA, 'neutral')),
        b(TAV, VO, 'Non. Bolduc soupire. Pour la première fois, le tableau de primes s’anime sous leurs yeux : des contrats apparaissent, au niveau colibri.', (B, 'sad'), (G, 'thinking')),
        b(TAV, VO, 'C’est le moment que choisit le miroir de Kala pour s’illuminer : Kayla les invite à les rejoindre au palais.', (K, 'surprised'), (KY, 'friendly')),
        b(TAV, K, 'Lisez plus vite ! Prenez des notes, on y va, maintenant !', (K, 'happy'), (J, 'surprised')),
        b(GATE, VO, 'Quelques notes griffonnées en hâte, et ils filent au palais. Kala presse le pas en suivant les indications de Kayla en direct dans le miroir, jusqu’au couloir des appartements des jumeaux. Fin de la partie 1.', (K, 'happy'), (E, 'neutral')),
    ])

    # Partie 2 : le bureau des jumeaux
    old = s.by['c3p2']['intro']
    s.set('c3p2', 'intro', [
        b(OFFICE, VO, 'Dans leur bureau, Kayla et Hilam les font asseoir.', (KY, 'friendly'), (HI, 'friendly')),
        b(OFFICE, KY, 'Alors, comment se passe votre séjour depuis le procès ? Oui, j’ai bien parlé de vous à Maebril.', (KY, 'friendly'), (K, 'neutral')),
        b(OFFICE, VO, 'Personne n’ose questionner l’intrigant lien qui unit les jumeaux à un tavernier.', (G, 'thinking'), (J, 'thinking')),
        old[1], old[2],
        b(OFFICE, HI, 'Laissez-moi combler ce qui vous manque. Posez vos questions.', (HI, 'neutral'), (K, 'thinking')),
        old[3], old[4], old[5],
        b(OFFICE, VO, 'Kayla fait des yeux ronds en découvrant ce balai à chiottes doué de parole. Un peu déboussolée, elle avoue qu’un parténios qui n’est pas humanoïde, ce n’est pas habituel.', (KY, 'surprised'), (MB, 'shy')),
        b(OFFICE, VO, 'Messire Balai raconte sa chute du portail et sa rencontre avec les loups. Kayla et Hilam restent silencieux, pensifs.', (MB, 'neutral'), (HI, 'thinking'), (KY, 'thinking')),
        old[7], old[8],
        b(BED, VO, 'Après bien des confidences sur leurs histoires respectives, ils rencontrent les nouveaux jumeaux, toujours endormis.', (NJ, 'neutral'), (K, 'neutral')),
        b(BED, VO, 'En leur présence, Messire Balai retombe dans une transe étrange. Il libère une aura électrique qui blesse toute l’équipe ! Le balai magique joue clairement un rôle important dans le réveil des jeunes jumeaux.', (MB, 'surprised'), (E, 'scared'), (G, 'scared')),
        old[10],
        b(OFFICE, KY, 'Nous ne pouvons pas tout vous dire : ce serait prendre parti, et attirer les foudres sur le monde entier. Mais voici ce que nous pouvons dire.', (KY, 'thinking'), (J, 'neutral')),
        b(OFFICE, KY, 'D’autres jumeaux sont encore en vie. Certains ont fait des choix périlleux. Et Caleïzis… est une jumelle.', (KY, 'sad'), (J, 'surprised')),
        old[12], old[13], old[14], old[15],
    ])

    # Partie 3 : Drahul, le nom de la compagnie, puis la cérémonie
    old = s.by['c3p4']['intro']
    s.set('c3p4', 'intro', [
        b(STREET, VO, 'Ils terminent la journée tranquillement, à partager leurs inquiétudes et leurs idées sur les événements à venir.', (K, 'thinking'), (J, 'thinking')),
        old[0],
        b(STREET, VO, 'Bien plus qu’une simple pierre : un objet de compagnie ! En l’observant de près, ils remarquent de fines veines bleu ciel qui courent sur tout son corps gris.', (E, 'surprised'), (G, 'surprised')),
        b(STREET, VO, 'Tout en découvrant plusieurs de ses propriétés, Grimgors l’installe délicatement dans une petite sacoche. Il le tapote avec une certaine tendresse… et sent une vibration lui répondre. Voici Drahul.', (G, 'happy')),
        b(PUB, VO, 'Dans une taverne, pour la première fois, ils cherchent un nom d’équipe à la hauteur de leurs talents.', (K, 'neutral'), (B, 'happy'), (E, 'thinking')),
        b(PUB, G, 'La compagnie du caillou !', (G, 'proud'), (B, 'happy')),
        b(PUB, B, 'Les amateurs de fromages ! Non : les amateurs de fromages tailleurs de pièges !', (B, 'happy'), (G, 'neutral')),
        b(PUB, E, 'Les éclectiques. Les sensés. Les improbables…', (E, 'thinking'), (K, 'neutral')),
        b(PUB, J, 'Les charitables ? Les aideurs ?', (J, 'friendly'), (E, 'neutral')),
        b(PUB, VO, '« Les intrépides ! » « Les grosses araignées ! » « Les velus nocturnes ! » « Les détrousseurs de mineurs ! » « Le club des cinq ! »', (K, 'happy'), (G, 'happy'), (B, 'happy')),
        b(PUB, VO, '« Le fan-club de Jordan ! » « Les Jordaniens ! » « La compagnie des chiottes ? » « Les latriniens ! »', (B, 'happy'), (E, 'angry')),
        b(PUB, VO, '« Les briseurs de golem ! » « Les goleminateurs ! » « Golems et fromages ! » « Le golem vert ! » « Les défenseurs du marché ! »', (G, 'proud'), (B, 'happy')),
        b(PUB, J, 'Soryan, on t’aime.', (J, 'happy'), (K, 'happy')),
        b(PUB, VO, '« Les dealers d’épices. » « L’équipe des noobies. » « L’équipe du poney joyeux. » « Les rêveurs… » « Les rêveurs de golem ? »', (E, 'happy'), (K, 'thinking')),
        b(PUB, K, 'Et pourquoi pas… la compagnie du rêve ?', (K, 'happy'), (J, 'happy')),
        b(PUB, VO, 'Ça met tout le monde d’accord. Ainsi naît la compagnie du rêve.', (K, 'happy'), (G, 'happy'), (B, 'happy'), (J, 'happy')),
        old[8], old[9], old[10], old[11], old[12],
        b(COL, VO, 'La foule exulte et leur lance même une dizaine de pièces d’or ! Les équipes, fières et prêtes, attaquent aussitôt la première épreuve. Fin de la partie 3.'),
    ])

    # Partie 4 : le double
    old = s.by['c3p5']
    s.set('c3p5', 'intro', old['intro'][:6] + [
        b(VOID, VO, '« Que Lumérion te bénisse », répond son double. Tous s’approchent calmement de leur double et partagent avec lui des moments amicaux… et pourquoi pas une partie de dés ?', (J, 'friendly')),
    ])
    s.set('c3p5', 'victory', [
        b(VOID, VO, 'Ces moments partagés font la réussite de l’épreuve. Bolduc émet même une lumière violette qui le démarque, pour l’originalité de son partage culinaire.', (B, 'happy')),
        b(VOID, VO, 'Ils comprennent vite : il ne fallait surtout pas attaquer son adversaire.', (K, 'thinking'), (G, 'neutral')),
        b(COL, VO, 'La plupart des aventuriers réussissent. Certains peinent pourtant : Ven n’a pas hésité à attaquer son double, et écope d’un point rouge pour cette manche.', (VE, 'angry')),
        b(COL, VO, 'Ils remarquent aussi un paladin d’une autre équipe, nommé Kazemiel : c’est l’autre point rouge de la manche.'),
        b(COL, J, 'Le trio des « eaux lointaines »… Les eaux usées, oui !', (J, 'happy'), (K, 'happy')),
        b(COL, VO, 'Kala étouffe un rire. Fin de la partie 4.', (K, 'happy')),
    ])

    # Partie 5 : le labyrinthe des miroirs
    old = s.by['c3p6']
    s.set('c3p6', 'intro', [
        b(LAB, VO, 'Deuxième épreuve : un labyrinthe magique. Chaque couloir s’ouvre au fil des énigmes réussies. Des murmures, des images et des reflets de personnes disparues résonnent dans les miroirs.'),
        b(LAB, VO, 'Cette fois, ils n’agissent pas chacun de leur côté, mais en tant que compagnie du rêve.', (K, 'neutral'), (G, 'neutral'), (B, 'neutral')),
        b(LAB, VO, 'Dans le premier couloir, les miroirs reflètent et déforment presque tout le monde. Sauf Bolduc ! En partageant ce qu’ils voient, ils comprennent qu’il faut prendre sa porte, et vite.', (B, 'happy'), (K, 'thinking')),
        old['intro'][2],
        b(LAB, VO, 'Couloir suivant : quatre portes, chacune surmontée d’un symbole. Sur un mur, trois formes carrées sont sculptées. Toucher une forme fait apparaître l’un des symboles au-dessus des portes.', (E, 'thinking'), (J, 'thinking')),
        b(LAB, VO, 'Il faut agir de concert : en touchant les trois dalles en même temps, le bon symbole se dévoile. Ils passent à la pièce suivante.', (G, 'neutral'), (E, 'happy')),
        b(LAB, VO, 'Le sol y est tout en verre, avec un long chemin central très fin au-dessus d’un vide abyssal. Une seule personne peut passer à la fois. Dans les miroirs, cette fois, leurs défunts les supplient de faire demi-tour.', (K, 'scared'), (G, 'sad')),
        b(LAB, VO, 'Grimgors s’avance le premier, mais l’émotion est trop forte : il tombe à genoux, prisonnier d’un cocon d’illusion. Prévoyants, ils l’avaient encordé… et ils ont bien fait.', (G, 'sad')),
        b(LAB, J, 'Grimgors ! Reviens à toi ! Ce ne sont que des reflets !', (J, 'fight'), (G, 'sad')),
        b(LAB, VO, 'Jhimm le ramène à la raison au moment où ils le tirent vers eux. Bolduc tente alors une entourloupe : marcher à reculons, les oreilles bouchées. Sans succès.', (J, 'neutral'), (B, 'sad')),
        b(LAB, VO, 'Ils décident d’avancer en gardant le contact, les uns derrière les autres. Kala trouve des mots d’encouragement qui les revigorent, et Jhimm apporte son aide précieuse.', (K, 'friendly'), (J, 'friendly')),
        b(LAB, VO, 'Ébérien ne supporte pas le trajet. Grimgors n’hésite pas une seconde et le jette sur ses épaules. Au loin, des applaudissements… mais les reflets des défunts sortent des miroirs pour leur barrer la route !', (G, 'fight'), (E, 'scared')),
    ])
    s.set('c3p6', 'victory', [
        b(LAB, VO, 'Les reflets se brisent en mille éclats. Leur cohésion fait la différence : la compagnie franchit enfin le pont de verre. Fin de la partie 5.', (K, 'happy'), (G, 'happy')),
    ])

    # Partie 6 : l’obscurité et la balance
    old = s.by['c3p7']['intro']
    s.set('c3p7', 'intro', [
        b(LAB, VO, 'Les cris sont de plus en plus forts. Des voix imitent leurs coéquipiers dans un noir glaçant : impossible de voir quoi que ce soit dans cette obscurité magique.', (K, 'scared'), (E, 'scared')),
        b(LAB, VO, 'Ils tentent de se toucher (au moins pour la dixième fois de la journée) et ratent lamentablement. Seul Jhimm parvient à attraper Ébérien.', (J, 'neutral'), (E, 'surprised')),
        b(LAB, VO, 'Les voix disent exactement l’inverse de ce qu’il faudrait et les désorientent. Ils réessaient : Ébérien attrape Bolduc, puis Grimgors attrape Ébérien. Kala, elle, reste seule.', (B, 'scared'), (G, 'thinking')),
        b(LAB, K, 'Criez tous mon nom, en même temps ! Je vous rejoindrai !', (K, 'scared')),
        b(LAB, VO, 'Mais avancer sans toucher un compagnon inflige des dégâts magiques. Kala se rapproche malgré tout. Le choc rend Bolduc et Ébérien sourds.', (B, 'sad'), (E, 'sad')),
        b(LAB, VO, 'Kala finit par attraper… Ébérien, qui crie des questions sans entendre aucune réponse.', (K, 'happy'), (E, 'surprised')),
        b(LAB, E, 'QUOI ? QUI M’A ATTRAPÉ ? ON EST ARRIVÉS ?', (E, 'surprised'), (K, 'happy')),
        old[4],
        old[5],
        b(LAB, VO, 'Le Bois Tendre, le village de Berdésa, la mine et ses araignées, la grotte des jumeaux, la rencontre avec Caleïzis, le lac rose et les nouveaux jumeaux, le golem, la grotte du ver géant, la fée et son quartier des brumes…', (K, 'happy'), (G, 'happy'), (B, 'happy')),
        b(LAB, VO, 'Chacun y ajoute un objet personnel. Lentement, la balance penche en leur faveur : la deuxième épreuve est réussie haut la main !', (E, 'happy'), (J, 'happy')),
        old[7], old[8],
        b(COL, VO, 'Ébérien s’exécute, et le clerc en change les couleurs : l’effet est spectaculaire ! Dans les gradins, on entend même Bulbalina… et ses nombreux canards qui caquettent. Fin de la partie 6.', (E, 'happy'), (J, 'happy')),
    ])

    # Partie 7 : l’épreuve finale
    old = s.by['c3p8']
    s.set('c3p8', 'intro', [
        b(COL, VO, 'Dernière épreuve. Toutes les équipes ont réussi les deux premières : certaines années, au contraire, aucun apprenti n’était sélectionné !'),
        b(COL, VO, 'Cette fois, c’est le Colisée classique : toutes les tribunes sont visibles. Des tonneaux de poudre explosive et inflammable parsèment l’arène, ainsi que des cristaux élémentaires aux fonctions inconnues.'),
    ] + old['intro'][2:])
    s.set('c3p8', 'victory', old['victory'][:2] + [
        old['victory'][2],
        b(COL, VO, 'Presque frustrés par ce combat coupé court, les aventuriers savourent pourtant leur triomphe, sous le regard des sages de la cité et les acclamations ferventes du peuple. Fin de la partie 7.'),
    ])

    # Partie 8 : des regards dans l’ombre
    old = s.by['c3p9']['intro']
    s.set('c3p9', 'intro', [
        b(COL, VO, 'Après leur triomphe, ils prennent un petit bain de foule. Les gens qui les reconnaissent osent même les saluer et lever le pouce sur leur passage.', (B, 'happy'), (G, 'proud')),
        b(STREET, VO, 'Mais l’euphorie laisse vite place à l’anxiété. Kala sent plusieurs regards peser sur eux. En observant mieux, elle repère des visages qui sortent des ruelles alentour… et qui les attendent avec impatience.', (K, 'thinking')),
        b(STREET, VO, 'Ils restent bien groupés jusqu’au palais, avec Jordan qui les attendait à la sortie. À la ceinture de Grimgors, Drahul, le petit élémentaire de pierre, vibre de façon désagréable : le danger est dirigé vers eux, et il est tout proche.', (G, 'thinking'), (JO, 'scared')),
        b(STREET, G, 'Nous ne sommes pas paranoïaques. Nous sommes bel et bien suivis.', (G, 'angry'), (K, 'neutral')),
        b(STREET, VO, 'Jhimm use de sa thaumaturgie et fait gronder un grand coup de tonnerre derrière eux. Les passants, perturbés par ce bruit soudain, se retournent… et la compagnie disparaît dans la foule.', (J, 'fight')),
        b(GATE, VO, 'Ils pressent le pas et arrivent sains et saufs au palais des sages, où Georges les accueille à nouveau.', (GE, 'friendly'), (JO, 'happy')),
        old[5],
        b(GATE, K, 'On nous a suivis depuis le Colisée. Des gens qui nous espionnaient dans les ruelles.', (K, 'thinking'), (GE, 'neutral')),
        b(GATE, GE, 'Avec votre victoire, vous voilà un peu plus riches. Ça ne m’étonne pas. Et pour Jordan, j’ai même prévu des carottes !', (GE, 'happy'), (JO, 'happy')),
        b(GATE, VO, 'Dans un élan de bonté, Grimgors lui offre deux pièces d’or. Avec un regard plein de respect, ils le laissent à son poste et vont se reposer en lieu sûr. Fin de la partie 8.', (G, 'friendly'), (GE, 'happy')),
    ])

    # Partie 9 : le rituel de l’apprenti(e)
    old = s.by['c3p10']['intro']
    s.set('c3p10', 'intro', old[:2] + [
        b(ROOF, VO, 'Le rituel permet aux élus de changer d’élément. Grimgors et Ébérien acceptent la bénédiction : leur élément change.', (G, 'proud'), (E, 'happy')),
        b(ROOF, VO, 'Bolduc, lui, refuse poliment de changer le sien, celui que les jumeaux lui avaient désigné au départ.', (B, 'proud')),
    ] + old[3:])
