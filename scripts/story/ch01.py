"""Chapitre I — Les jumeaux de Dassom, au plus près du récit du MJ (sessions 1 à 3)."""
from common import VO, K, E, B, G, J

def apply(s):
    MAP = s.place('c1p1', 'intro', 0)
    GATE = s.place('c1p1', 'intro', 4)
    PALACE = s.place('c1p1', 'intro', 4, 'Dassom • Le palais')
    CABIN = s.place('c1p3', 'intro', 0)
    BERD = s.place('c1p3', 'intro', 20)
    MINE = s.place('c1p4', 'intro', 5)
    FOREST = s.place('c1p2', 'intro', 0)
    TEMPLE = s.place('c1p8', 'intro', 9)
    RITUAL = s.place('c1p8', 'silence', 4)
    LAKE = s.place('c1p8', 'silence', 7)
    SHORE = s.place('c1p9', 'intro', 2)
    KY, HI, MB, CZ = 'Kayla', 'Hilam', 'Messire Balai', 'Caleïzis'
    s.tpl[CZ] = s.tpl['Caleizis']
    FA = 'Vieux fermier'; CN = 'Cheval nain'
    b = s.beat

    # Partie 1 : le résumé de base donné aux aventuriers, puis le départ
    old = s.by['c1p1']['intro']
    s.set('c1p1', 'intro', [
        b(MAP, VO, 'Hacko. Depuis des générations, les jumeaux sont les sauveurs de ce monde peuplé de créatures étranges, où chaque être vivant peut contrôler un élément… et en enfermer un extrait dans une fiole, parfois plusieurs.'),
        b(MAP, VO, 'Six éléments, six magies aux effets parfois spectaculaires, parfois dangereux. La personnalité de chacun dépend souvent de l’élément qu’il porte.'),
        b(MAP, VO, 'On y croise les classiques nains, elfes, fées et démons en tout genre… mais aussi des machines venues d’ailleurs, qui ont pris vie grâce à l’alchimagie de cet univers.'),
        old[2],
        b(MAP, VO, 'Tout le monde connaît les jumeaux, que l’on vienne de Zlinée ou de Port-Dames, riche ou pauvre. Ils peuvent manier tous les éléments à leur guise : de quoi rendre jaloux quiconque a raté son test d’emmagasinement.'),
        b(MAP, VO, 'Ils règnent depuis trente ans, et le temps est venu de préparer la relève : retrouver les prochains jumeaux, qui monteront à leur tour sur le trône.'),
        old[3],
        old[4],
        b(GATE, HI, 'Deux nouveaux jumeaux sont apparus, loin de Dassom. Ramenez-les en sécurité : ils sont destinés à de grandes choses, et peut-être à sauver Hacko des dangers qui viendront.', (HI, 'neutral'), (KY, 'neutral')),
        b(GATE, HI, 'Et méfiez-vous de Caleïzis. C’est une morphe, extrêmement puissante.', (HI, 'thinking'), (KY, 'thinking')),
        old[6],
        b(GATE, KY, 'Prenez ce miroir de communication. Si le besoin s’en fait sentir, appelez-nous : nous vous répondrons.', (KY, 'friendly'), (K, 'neutral')),
    ] + old[8:])

    # Partie 3 : le vieux fermier, déridé par Kala
    old = s.by['c1p3']['intro']
    s.set('c1p3', 'intro', [
        old[0], old[1], old[2],
        b(CABIN, VO, 'Le vieil homme semble un peu perdu, légèrement sénile, mais pas agressif pour deux sous. Kala s’avance doucement, avec beaucoup de tact.', (K, 'friendly'), (FA, 'neutral')),
        b(CABIN, K, 'Nous ne vendons rien, je vous le promets. Nous sommes simplement de passage… Ils sont magnifiques, vos chevaux.', (K, 'friendly'), (FA, 'neutral')),
        b(CABIN, VO, 'Le fermier se déride aussitôt. Ses épaules se relâchent et il se met à vanter les mérites de ses chevaux nains à la robe brune.', (FA, 'happy'), (CN, 'neutral')),
        b(CABIN, FA, 'Des nains, oui ! Solides comme des rocs, et doux comme des agneaux. Pas comme les chariots : il en passe de moins en moins par ici, ces temps-ci.', (FA, 'happy'), (K, 'neutral')),
        b(CABIN, FA, 'Berdésa, le village d’à côté, a l’air bien calme. La dernière diligence est passée il y a une semaine… À moins que ce soit deux. Non, une.', (FA, 'thinking'), (K, 'neutral')),
        old[6], old[7],
        b(CABIN, K, 'Merci pour tout. Nous allons jeter un œil à Berdésa.', (K, 'friendly'), (FA, 'happy')),
    ] + old[9:])

    # Partie 4 : Berdésa, la sorcière verte et l’entrée de la mine
    old = s.by['c1p4']
    s.set('c1p4', 'intro', [
        b(BERD, VO, 'C’est le début de l’après-midi quand les aventuriers arrivent à Berdésa. Le village est presque désert, mais de la fumée s’échappe de quelques cheminées.', (K, 'neutral'), (B, 'neutral'), (E, 'neutral')),
        b(BERD, VO, 'Autour d’un feu de camp éteint, un groupe d’aventuriers les aperçoit… sans leur prêter plus d’attention. Les nôtres leur rendent la pareille.', (G, 'thinking'), (J, 'neutral')),
        b(BERD, VO, 'À l’auberge, plusieurs femmes s’affairent. Elles expliquent que les mineurs ont été attaqués, sans savoir par quoi. Robert le forgeron a ramené un blessé à l’étage.', (K, 'thinking'), (J, 'thinking')),
        b(BERD, VO, 'Kala reste en bas avec les femmes pendant que les autres montent. Jhimm examine le mineur et n’hésite pas une seconde.', (J, 'neutral'), (G, 'neutral')),
        old['intro'][1],
        b(BERD, VO, 'Le mineur soigné raconte : des araignées les ont attaqués dans la mine. Une quinzaine d’hommes tenaient encore debout quand il s’est évanoui.', (J, 'thinking'), (G, 'angry')),
        b(BERD, G, 'Il y a des gens à sauver là-dessous. Qu’est-ce qu’on attend ? Dépêchons-nous !', (G, 'angry'), (B, 'neutral')),
        b(BERD, VO, 'Malgré son impatience, Grimgors accepte de suivre le groupe : d’abord la sorcière verte, puis le forgeron.', (G, 'neutral'), (E, 'neutral')),
        b(BERD, VO, 'Melinda, la sorcière verte, les accueille très chaleureusement et leur présente aussitôt sa marchandise.', (E, 'friendly'), (K, 'neutral')),
        b(BERD, E, 'Chère Melinda, ce livre d’études sur la faune et la flore d’Hackénia… Un savoir pareil mérite un lecteur à sa hauteur, vous ne trouvez pas ?', (E, 'proud'), (K, 'neutral')),
        b(BERD, VO, 'Éblouie par tant de prestance, la sorcière lui donne le livre sans sourciller. Une vraie mine d’informations sur la nature de la région.', (E, 'happy'), (B, 'surprised')),
        old['intro'][4],
        b(BERD, VO, 'Ils vérifient : c’est bien vrai. Puis ils filent vers la mine, Grimgors ouvrant la marche d’un pas décidé.', (G, 'fight'), (J, 'neutral')),
        b(MINE, VO, 'Dans la première salle, chariots et pioches sont abîmés, carrément inutilisables. Deux torches à la lueur bleue brillent, accrochées à des statues.'),
        b(MINE, VO, 'Au-dessus, une inscription elfique dit simplement : « Lumos ». Kala a une idée.', (K, 'thinking'), (E, 'thinking')),
    ] + old['intro'][6:])
    s.set('c1p4', 'victory', [
        b(MINE, K, 'Je vois les galeries… comme une carte dans ma tête. Pas tous les détails, mais le chemin de la traversée.', (K, 'surprised'), (E, 'thinking')),
        b(MINE, VO, 'Ébérien, qui avait déchiffré l’inscription, l’imite aussitôt et prend la seconde torche.', (E, 'happy'), (K, 'neutral')),
        b(MINE, VO, 'Une porte verrouillée leur barre la route. Grimgors lance son énorme pied avec une puissance surprenante : la porte vole en éclats… et les morceaux de bois déclenchent des flèches dans les murs !', (G, 'fight'), (B, 'scared')),
        b(MINE, VO, 'Le groupe passe le piège sans encombre. Mais Grimgors a crié pour interpeller un homme paniqué, et le fracas a attiré une petite horde d’araignées noires.', (G, 'surprised'), (K, 'fight')),
        b(MINE, VO, 'Kala prend appui sur Bolduc pour mieux viser. Ce qui ne semble pas déplaire au nain. Les araignées sont repoussées.', (K, 'fight'), (B, 'happy')),
        b(MINE, E, 'Tu as vu, Bolduc ? Dame Kala t’a pris pour un marchepied.', (E, 'happy'), (B, 'happy')),
        old['victory'][3],
        old['victory'][4],
        b(MINE, VO, 'L’homme qui criait, Charles, est blessé mais pas gravement. Ébérien lorgne les coffres du dortoir… puis renonce en repérant un piège sur l’un d’eux.', (E, 'thinking'), (B, 'neutral')),
        b(MINE, VO, 'Grimgors et Jhimm, partis fouiller une autre pièce, reviennent après avoir réduit en charpie une dernière araignée restée à la traîne.', (G, 'proud'), (J, 'neutral')),
        b(MINE, 'Charles', 'Il reste des survivants, plus loin… mais beaucoup sont déjà morts. Je vous en prie, faites vite.', (K, 'sad'), (J, 'sad')),
        b(MINE, VO, 'Au croisement suivant, le groupe hésite longuement. Kala part vérifier les alentours… et aperçoit une patte d’araignée. Blanche, cette fois.', (K, 'thinking')),
        old['victory'][5],
    ])

    # Partie 5 : la fin de la mine et la nuit à Berdésa
    s.set('c1p5', 'intro', [
        b(MINE, VO, 'Tiraillés entre sauver les mineurs et ne rien rater en chemin, les aventuriers doutent plus que d’habitude. Ébérien enflamme une toile d’araignée immobile, de justesse.', (E, 'fight'), (K, 'thinking')),
        b(MINE, VO, 'Dans une petite pièce sur la droite, deux nouvelles statues portent des flambeaux bleus. Grimgors et Bolduc les prennent à leur tour, puis le groupe repart plus vite vers la salle indiquée par Charles.', (G, 'neutral'), (B, 'happy')),
        b(MINE, VO, 'Une demi-douzaine d’araignées fait face à cinq mineurs encore debout. Le combat tourne bien, malgré le poison qui atteint Grimgors.', (G, 'fight'), (J, 'fight')),
        b(MINE, E, 'Mes jets de flammes ratent tout… Projectiles magiques ! Au moins, je suis sûr de les toucher !', (E, 'angry'), (K, 'fight')),
        b(MINE, J, 'Je ramène les mineurs au dortoir, avec Charles. Continuez, je vous rejoins !', (J, 'fight'), (G, 'neutral')),
        b(MINE, VO, 'Plus loin, des cavités ont clairement été creusées par des araignées. Ni une ni deux, Ébérien prouve qu’il sait se servir de son feu : il les embrase, et les araignées cachées à l’intérieur cuisent sur place.', (E, 'proud'), (K, 'angry')),
        b(MINE, K, 'J’espère que c’était pas des araignées blanches…', (K, 'angry'), (E, 'shy')),
        b(MINE, VO, 'Près d’un petit feu de camp repose le corps d’un jeune homme. Jhimm les rejoint au même moment.', (J, 'sad'), (K, 'sad')),
        b(MINE, VO, 'Dans sa bourse : des baies orange, et des boules appâtantes empoisonnées. Des asticots y grouillent encore.', (B, 'scared'), (E, 'thinking')),
        b(MINE, VO, 'Avant d’entrer dans une immense salle circulaire, Jhimm illumine des cailloux et les lance à l’intérieur. On n’y distingue pas grand-chose. Les boules appâtantes, lancées trop tôt ou trop loin, ne servent à rien.', (J, 'thinking'), (G, 'neutral')),
        b(MINE, VO, 'Ils prennent leur courage à deux mains et tombent nez à nez avec une araignée blanche géante, postée devant ses œufs fraîchement pondus.', (K, 'surprised'), (B, 'surprised')),
        b(MINE, B, 'N’ayez pas peur… Elle me parle. Elle nous demande simplement de l’aider.', (B, 'thinking'), (K, 'neutral')),
        b(MINE, VO, 'Au même moment, une araignée noire géante et deux de ses petits congénères leur sautent dessus !', (G, 'fight'), (E, 'scared')),
        b(MINE, B, 'Toi, la blanche ! Aide-nous, et on te débarrasse d’elles !', (B, 'fight'), (G, 'fight')),
        b(MINE, VO, 'L’araignée blanche se range à leurs côtés… dans un curieux silence.'),
    ])
    s.set('c1p5', 'victory', [
        b(MINE, VO, 'Les projectiles magiques d’Ébérien font mouche. Grimgors protège ses amis presque au péril de sa vie, et Kala, qui avait gardé des baies, préfère finalement une potion.', (E, 'fight'), (G, 'fight'), (K, 'fight')),
        b(MINE, VO, 'Enfin, Bolduc, du haut de son mètre soixante, saute sur la grosse araignée noire. Une rage meurtrière l’habite : les coups de gourdin pleuvent, encore et encore, jusqu’à ce qu’elle s’effondre.', (B, 'angry')),
        b(MINE, VO, 'Dans la toute dernière petite pièce brille une source élémentaire d’eau. Plusieurs aventuriers en remplissent une fiole, puis ils repartent vers le dortoir chercher les mineurs.'),
        b(BERD, VO, 'Les mineurs sont ramenés au village. Le soir, à la petite auberge, les aventuriers se désaltèrent enfin. Jhimm rend les pièces d’or trouvées dans la mine à Alfred, le chef du village.', (J, 'friendly'), (B, 'happy')),
        b(BERD, VO, 'Un mineur tente même de les entraîner dans une partie de poker. Réponse unanime : non merci, ça ne les intéresse pas !', (G, 'neutral'), (K, 'happy')),
        b(BERD, VO, 'Au petit matin, pendant que Jhimm termine ses prières, Alfred se fait plus bavard.', (J, 'thinking')),
        b(BERD, 'Alfred', 'Il paraît qu’un fermier, avec des chevaux, loge dans la cabane abandonnée, à quelques kilomètres d’ici. Frank l’a vu : quelqu’un d’encapuchonné.', (G, 'thinking'), (B, 'thinking')),
        b(BERD, VO, 'Bolduc et Grimgors vont interroger Frank. Bolduc, lui, préfère questionner les femmes de l’auberge, le regard presque un peu coquin.', (B, 'happy'), (G, 'angry')),
        b(BERD, VO, 'Pendant ce temps, Kala, Ébérien et Jhimm fouillent minutieusement la tente des aventuriers croisés la veille. Leurs traces mènent vers la cabane abandonnée.', (K, 'thinking'), (E, 'thinking'), (J, 'neutral')),
        b(BERD, VO, 'L’enquête au village s’arrête là. Les aventuriers reprennent la route, sur les pas de ces trois inconnus.', (K, 'neutral'), (B, 'neutral'), (E, 'neutral')),
    ])

    # Partie 6 : le portail dans le ciel, les loups pétrifiés
    old = s.by['c1p6']
    s.set('c1p6', 'intro', [
        b(CABIN, VO, 'À la cabane abandonnée, aucun fermier : seulement un petit cheval noir, qui broute tranquillement. Les aventuriers fouillent les environs de fond en comble.', (B, 'thinking'), (J, 'thinking')),
        b(CABIN, VO, 'Soudain, un énorme CRAC retentit au-dessus d’eux ! Un portail dimensionnel vient de s’ouvrir dans le ciel. Quelque chose en tombe, en plein milieu du Bois Tendre.', (K, 'surprised'), (G, 'surprised')),
        old['intro'][2],
        b(FOREST, VO, 'Ils courent vers le lieu de la chute, le petit cheval sur les talons de Bolduc. De loin, ils aperçoivent un arbre blanc. Derrière, un cri de détresse : « Au secours ! À l’aide ! »'),
        b(FOREST, VO, 'Des loups pétrifiés, au pelage de pierre, encerclent la victime. D’autres se jettent aussitôt sur les aventuriers.', (G, 'fight'), (K, 'fight')),
        old['intro'][5],
    ])
    v = old['victory']
    s.set('c1p6', 'victory', [
        b(FOREST, VO, 'Le combat s’éternise, mais la victime tient bon : elle repousse les loups à plusieurs reprises. Enfin, les derniers s’enfuient.', (G, 'fight'), (J, 'fight')),
    ] + v[1:])

    # Partie 7 : Pennedra, Ven et Frolgor
    old = s.by['c1p6bis']['intro']
    s.set('c1p6bis', 'intro', [
        b(FOREST, VO, 'Ils s’apprêtent à repartir vers la grotte des jumeaux quand des bruits de pas approchent. Kala se fond dans le décor ; les autres restent prêts à accueillir les visiteurs.', (G, 'fight'), (J, 'neutral')),
        b(FOREST, VO, 'Ce sont les trois aventuriers dont on parlait tant à Berdésa. Pennedra, une guerrière au caractère plutôt amical. Frolgor, un mage hautain. Et Ven, un roublard.'),
    ] + old[2:])

    # Partie 9 : Caleïzis et le portail de flammes
    old = s.by['c1p8']
    i = old['intro']
    s.set('c1p8', 'intro', [
        i[0],
        b(TEMPLE, VO, 'Pendant ce temps, Jhimm brûle les cadavres corrompus des morts-vivants et s’installe pour une prière. Bolduc, lui, propose aussi de boire quelques bières, au cas où il faudrait recommencer.', (J, 'thinking'), (B, 'happy')),
        i[1], i[2],
        b(TEMPLE, VO, 'Ébérien trouve l’idée fascinante. Finalement, ils choisissent la solution la plus logique, et la plus sympathique pour Bolduc : faire tourner la statue centrale, munie de manches en bois.', (E, 'happy'), (B, 'angry')),
        b(TEMPLE, G, 'Je m’en charge seul.', (G, 'proud'), (E, 'thinking')),
        b(TEMPLE, E, 'Ce serait plus prudent de le faire tous ensemble, non ?', (E, 'thinking'), (G, 'angry')),
        b(TEMPLE, VO, 'Un peu piqué dans son ego, Grimgors pousse plus fort que nécessaire. Bolduc et Jhimm s’envolent ; Kala et Ébérien tiennent bon. Les flammes du portail passent du rouge au bleu.', (G, 'fight'), (B, 'surprised'), (J, 'surprised')),
    ] + i[4:11] + [
        b(TEMPLE, VO, 'Une transposition astrale de Caleïzis apparaît au milieu de volutes violettes. Imposante, facétieuse, elle domine la salle de toute sa présence.', (CZ, 'haughty')),
        b(TEMPLE, CZ, 'Vous voilà enfin. Vous portez bien plus que vos armes… Je connais les histoires que vous préférez taire.', (CZ, 'haughty'), (G, 'angry')),
        b(TEMPLE, VO, 'Elle dit parfois des vérités, parfois non. La tension est palpable, et personne ne parvient à deviner ses véritables intentions.', (CZ, 'proud'), (K, 'thinking')),
        b(TEMPLE, VO, 'Soudain, Ébérien, Bolduc et Jhimm se retrouvent paralysés, incapables de faire un pas.', (E, 'scared'), (B, 'scared'), (J, 'scared')),
        b(TEMPLE, G, 'Assez de tes tours ! Montre-moi ce que tu es vraiment.', (G, 'angry'), (CZ, 'haughty')),
        b(TEMPLE, VO, 'Grimgors tente d’user de son don, le sens divin. Sans succès. Caleïzis ressent son intention… et lui montre une infime partie de sa puissance : il tombe à son tour sous son charme.', (G, 'surprised'), (CZ, 'proud')),
        b(TEMPLE, CZ, 'Eh bien ? Plus personne n’a rien à dire ?', (CZ, 'haughty'), (K, 'angry')),
    ])
    s.set('c1p8', 'victory', [
        old['victory'][0], old['victory'][1],
        b(TEMPLE, CZ, 'Peu importe. De mon côté, mon œuvre est achevée.', (CZ, 'angry')),
        old['victory'][2], old['victory'][3],
        b(TEMPLE, KY, 'Caleïzis ? Et elle ne vous a pas attaqués… C’est étonnant, mais la morphe est parfois très malicieuse. Restez sur vos gardes.', (KY, 'thinking'), (K, 'neutral')),
        b(TEMPLE, KY, 'Le moment venu, nous vous enverrons un de nos porteurs. Ce sont de faibles incantateurs, mais ils savent ouvrir des portails bien particuliers, dont eux seuls ont le secret.', (KY, 'friendly'), (K, 'neutral')),
    ])
    sil = old['silence']
    s.set('c1p8', 'silence', [
        b(TEMPLE, CZ, 'Votre silence est bien décevant… De toute façon, de mon côté, mon œuvre est achevée.', (CZ, 'haughty')),
    ] + sil[1:])

    # Partie 10 : la salle de cérémonie et le camp près du lac
    old = s.by['c1p8bis']['intro']
    s.set('c1p8bis', 'intro', [
        b(RITUAL, K, 'J’appelle les jumeaux tout de suite… Voilà. Ils savent. Allons voir cette pièce à gauche avant de partir.', (K, 'neutral'), (E, 'neutral')),
        b(RITUAL, VO, 'Une grande salle de cérémonie : des bancs, des statues face à face, une source élémentaire… et un coffre extrêmement solide.'),
        b(RITUAL, VO, 'Curieusement, ce coffre rapproche les aventuriers. Ébérien le fige de ses stalactites, Kala le maintient avec une corde, Jhimm pose une main sur l’épaule de Grimgors… et Bolduc chante ses louanges, l’air ravi.', (E, 'fight'), (K, 'fight'), (B, 'happy')),
        old[3],
        old[4], old[5],
        b(RITUAL, VO, 'Piqué par la curiosité, Ébérien s’approche des statues pour les étudier de plus près. Puis le groupe quitte enfin la grotte, toujours sur ses gardes.', (E, 'thinking')),
        b(LAKE, VO, 'Devant eux s’étend un panorama magnifique : le grand lac rose, entouré d’immenses montagnes infranchissables.'),
        b(LAKE, VO, 'Aucun signe de vie, mais une certaine sérénité. Ils décident de camper dans le petit bosquet à l’est, le seul coin un peu retiré… où ils seront tranquilles. Ou pas !'),
        old[7], old[8], old[9], old[10], old[11],
    ])

    # Partie 11 : la nuit au bord du lac, les sentinelles
    old = s.by['c1p9']
    S0 = SHORE
    s.set('c1p9', 'intro', [
        b(S0, VO, 'Les aventuriers s’endorment dans le bosquet. Kala prend la première garde de la nuit.', (K, 'neutral')),
        b(S0, VO, 'Au bout d’une petite heure, une voix résonne dans sa tête. Douce, insistante… Elle l’appelle vers le fond du lac.', (K, 'scared')),
        b(S0, VO, 'Kala réveille aussitôt Ébérien, prévu pour le deuxième tour de garde. Lui aussi entend ce chuchotement étrange.', (K, 'scared'), (E, 'surprised')),
        b(S0, E, 'Tu entends ça aussi ? On dirait que le lac nous appelle…', (E, 'scared'), (K, 'scared')),
        b(S0, VO, 'Kala ne parvient pas à surmonter le charme. Elle se met à marcher vers l’eau. Paniqué, Ébérien la retient d’un geste vif et la ramène vers lui.', (E, 'fight'), (K, 'sad')),
        b(S0, K, 'Attache-moi… Attache-moi, sinon je vais y retourner !', (K, 'scared'), (E, 'scared')),
        b(S0, VO, 'Alerté par le bruit, Grimgors se réveille. Le même enchantement le frappe, mais il y résiste… et découvre Ébérien en train de gifler Kala, qui sort peu à peu du charme.', (G, 'surprised'), (E, 'fight'), (K, 'sad')),
        b(S0, G, 'Mais qu’est-ce que tu fabriques ?!', (G, 'angry'), (E, 'scared')),
        b(S0, E, 'Je la réveille ! Ces voix l’attirent au fond du lac !', (E, 'scared'), (G, 'thinking')),
        b(S0, VO, 'Si près du but, l’idée de rater leur mission les effraie. Ils cherchent une solution pendant que Bolduc et Jhimm, à une quinzaine de mètres, ronflent bruyamment.', (K, 'thinking'), (G, 'thinking'), (E, 'thinking')),
        b(S0, VO, 'Le débat dure longtemps : on s’attache, on ne s’attache pas ? On s’attache, on ne s’attache pas…', (E, 'thinking'), (K, 'thinking')),
        b(S0, MB, 'Humhum… Si je puis me permettre, j’ai aperçu comme un mouvement, dans le lac.', (MB, 'thinking'), (E, 'surprised')),
        b(S0, VO, 'Le trio se rapproche de la surface rosée. Grimgors perçoit lui aussi des mouvements étranges.', (G, 'thinking'), (K, 'neutral'), (E, 'neutral')),
        b(S0, E, 'C’est vraiment un joli lac, dame Kala.', (E, 'happy'), (K, 'happy')),
        b(S0, K, 'Superbe !', (K, 'happy'), (E, 'happy')),
        b(S0, VO, 'Mais des cercles se rapprochent à la surface, de plus en plus menaçants. Grimgors donne de la voix pour réveiller les deux dormeurs, et Kala recule jusqu’aux arbres pour grimper sur le premier venu.', (G, 'angry'), (K, 'fight')),
        b(S0, B, 'Mais pourquoi vous gueulez comme ça au bord du lac ?', (B, 'angry'), (J, 'neutral')),
        b(S0, VO, 'Bolduc a la tête enfarinée et la barbe en vrac. Jhimm l’accompagne en silence. Après un rapide point sur la situation, Grimgors jette… un caillou.', (B, 'neutral'), (J, 'neutral'), (G, 'thinking')),
        b(S0, B, 'Là ! Quelque chose de vivant, juste à cet endroit !', (B, 'fight'), (J, 'fight')),
        b(S0, VO, 'Ni une ni deux, Jhimm envoie sa lumière : une sentinelle, cachée jusque-là, se révèle dans l’eau. Une deuxième surgit aussitôt et les prend d’assaut.', (J, 'fight'), (G, 'fight')),
        b(S0, G, 'Je ne vais pas me mouiller pour ça. Un caillou. Un plus gros, cette fois.', (G, 'fight'), (B, 'fight')),
        b(S0, VO, 'Bolduc lance sa hachette et rate sa cible. Mais au moment où l’arme touche l’eau, une bulle géante surgit du lac : à l’intérieur, deux jeunes gens enlacés de lianes magiques. Les nouveaux jumeaux !', (B, 'surprised'), (K, 'surprised')),
        b(S0, VO, 'Le ciel s’obscurcit encore. Un rire retentit, tel un écho : celui de Caleïzis, qu’ils reconnaissent parfaitement. Des hydrelithes d’obsidienne apparaissent et se joignent aux sentinelles.', (K, 'scared'), (E, 'scared')),
        old['intro'][-1],
    ])
    s.set('c1p9', 'victory', [
        b(S0, VO, 'Ébérien achève la première sentinelle de ses projectiles magiques. Bolduc, changé en ours, détruit la seconde en lui explosant les genoux d’un coup de gourdin magistral.', (E, 'fight'), (B, 'fight')),
        b(S0, VO, 'Kala abat un hydrelithe à coups de flèches, toujours dans les yeux. Bolduc refait la coiffure d’un autre à coups de griffes. Ébérien tente une poigne électrique… sans succès.', (K, 'fight'), (B, 'fight'), (E, 'sad')),
        b(S0, VO, 'Kala venge son camarade mage d’une flèche exceptionnelle, à nouveau dans les yeux. Le dernier ennemi s’effondre.', (K, 'proud'), (E, 'happy')),
        b(S0, VO, 'La bulle s’avance vers eux. Les nouveaux jumeaux y sont toujours en transe, enlacés dans des lianes élémentaires, au milieu de tourbillons d’étincelles.', (K, 'thinking'), (J, 'thinking')),
        b(S0, VO, 'Ébérien tend sa main de mage : elle traverse la bulle, sans le moindre effet.', (E, 'thinking')),
        b(S0, K, 'Les voilà… Nous les avons enfin trouvés. Maintenant, il faut les libérer.', (K, 'neutral'), (E, 'neutral')),
    ])

    # Partie 12 : les liens élémentaires
    old = s.by['c1p10']
    s.set('c1p10', 'intro', [
        b(S0, VO, 'Bolduc essaie de trancher une liane d’un coup de griffe. Peine perdue : il retire sa patte, les griffes toutes transies de froid.', (B, 'sad')),
        b(S0, VO, 'Kala rappelle les jumeaux grâce au miroir… mais Ébérien lui coupe allègrement la parole pour tout raconter lui-même.', (K, 'angry'), (E, 'happy')),
        b(S0, KY, 'Ébérien, laisse donc Kala terminer ses phrases.', (KY, 'angry'), (E, 'shy')),
        b(S0, KY, 'Je cherche une solution de mon côté. Cherchez aussi du vôtre, et rappelez-moi.', (KY, 'thinking'), (K, 'neutral')),
        b(S0, J, 'Et si on approchait une fiole vide ? On pourrait capturer l’essence qui les retient.', (J, 'thinking'), (E, 'thinking')),
        b(S0, VO, 'Ébérien essaie. L’essence repousse violemment la fiole, qui s’envole et va valser sur la plage.', (E, 'surprised')),
        old['intro'][5], old['intro'][6],
        b(S0, B, 'Et si on demandait à Messire Balai ?', (B, 'thinking'), (MB, 'happy')),
        b(S0, MB, 'Humhum ! Enfin quelqu’un qui me demande mon avis ! Utilisez les éléments du monde de Hacko : soit en opposition… soit en complémentarité.', (MB, 'happy'), (B, 'neutral')),
        b(S0, VO, 'Bolduc tente d’abord son élément de feu. Sans succès : les lianes restent intactes.', (B, 'angry')),
        b(S0, K, 'Laissez-moi essayer. Doucement…', (K, 'thinking'), (E, 'thinking')),
        b(S0, VO, 'Kala fait doucement couler son élément de glace sur sa rapière, puis la rapproche de la liane bleutée.', (K, 'fight')),
    ])
    s.set('c1p10', 'victory', [
        b(S0, VO, 'La liane bleutée disparaît. Aussitôt, les tourbillons d’étincelles s’éteignent à leur tour. Les nouveaux jumeaux sont libres… mais dorment toujours profondément.', (K, 'happy'), (E, 'surprised')),
        old['victory'][1],
        b(S0, VO, 'Le miroir s’illumine : c’est Kayla, qui les rappelle après avoir consulté des sages. Trop tard, la solution est déjà trouvée !', (KY, 'surprised'), (K, 'happy')),
        b(S0, KY, 'Vous les avez libérés ? Bravo ! Ne bougez plus : notre porteur arrive.', (KY, 'happy'), (K, 'happy')),
        b(S0, VO, 'Aussitôt, un portail ovale et blanchâtre s’ouvre devant eux. Un homme en sort, l’air très fatigué, et les invite à le suivre.'),
        old['victory'][7],
        old['victory'][8],
        b(PALACE, VO, 'Ils arrivent à Dassom, dans une sorte d’antichambre entourée de portes. En face d’eux s’étire un long couloir aux fenêtres gigantesques, où plusieurs armures de métal trônent en silence.'),
        old['victory'][9],
        old['victory'][10],
    ])
