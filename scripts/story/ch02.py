"""Chapitre II — Les mystères de Dassom, au plus près du récit du MJ."""
import copy, re
from common import VO, K, E, B, G, J

def apply(s):
    b = s.beat
    CAVE = s.place('c2p7', 'intro', 1)
    DEEP = s.place('c2p8', 'intro', 0)
    MYCO = s.place('c2p8', 'intro', 7)
    TAV = s.place('c2p8', 'intro', 10)
    GATE = s.place('c2p9', 'intro', 0)
    QUART = s.place('c2p9', 'intro', 4)
    NIGHT = s.place('c2p9', 'intro', 6)
    REF = s.place('c2p10', 'intro', 0)
    MISTS = s.place('c2p5', 'intro', 6)
    GUILD = s.place('c2p11', 'intro', 5)
    QUEEN = s.place('c2p11', 'intro', 10)
    PE, FR, MA, VM, GE, BU, VC, PA, MB, JO = 'Pennedra', 'Frolgor', 'Maebril', 'Velmarys', 'Georges', 'Bulbalina', 'Velcan', 'La fée Pachié', 'Messire Balai', 'Jordan'
    MY = 'Les myconides'

    # Partie 3 : la première nuit au palais (seul Bolduc rêve, d’après le récit)
    n3 = s.by['c2p3']['intro']
    dreams = [copy.deepcopy(x) for x in n3[7:16]]
    dreams[-1]['t'] = re.sub(r'\s*Fin de la partie 3.*$', '', dreams[-1]['t'])
    s.set('c2p3', 'intro', n3[:7] + [
        b(s.place('c2p3', 'intro', 1), VO, 'Ils échangent un sourire, et le nain finit sa nuit calmement… doté de facultés particulières, sans vraiment s’en rendre compte pour le moment. Fin de la partie 3 du chapitre 2 : Une nuit mouvementée.', (B, 'happy'), (J, 'neutral')),
    ])

    # Partie 8 : le ver géant, combat raconté en détail
    i7 = s.by['c2p7']['intro']
    s.set('c2p7', 'intro', i7[:6] + [
        b(CAVE, VO, 'Ils s’y dirigent… quand le maître des lieux jaillit de la source d’eau centrale. Une vague crasseuse éclabousse tout le monde. Un ver gigantesque et immonde regarde droit devant lui, sans les voir.', (G, 'surprised'), (K, 'scared')),
        b(CAVE, E, 'Attention, tout le monde ! Un ver géant !', (E, 'scared'), (G, 'angry')),
        b(CAVE, VO, 'Les autres l’avaient sans doute déjà remarqué, vu son entrée fracassante… Mais le cri d’Ébérien alerte la créature, qui se tourne aussitôt vers eux.', (E, 'shy'), (G, 'angry')),
        b(CAVE, G, 'Beurk ! Bon… Merci, Ébérien. Tout le monde en position. On le fait tomber !', (G, 'fight'), (J, 'fight')),
        i7[-1],
    ])
    s.set('c2p7', 'victory', [
        b(CAVE, VO, 'Grimgors, Ébérien et Jhimm attaquent de front. Kala et Bolduc s’entraident pour la première fois : le nain chauffe le métal des flèches de Kala, qui font des dégâts considérables.', (K, 'fight'), (B, 'fight')),
        b(CAVE, VO, 'La bulle protectrice de Grimgors encaisse un coup terrible. Mais le ver s’acharne sur lui et le met à terre un instant ; son talent lui permet de se relever aussitôt.', (G, 'fight')),
        b(CAVE, VO, 'Ses petites larves rejoignent la mère géante à plusieurs reprises. Pire encore : la créature cache sa tête dans l’eau, et seule sa queue frétille à la surface.', (J, 'scared'), (E, 'angry')),
        b(CAVE, VO, 'Ils sont à bout de forces quand des bruits de course se rapprochent. Pennedra et Frolgor arrivent, arme à la main !', (PE, 'fight'), (FR, 'fight')),
        b(CAVE, G, 'Mon attaque va peut-être glisser… à un moment.', (G, 'angry'), (PE, 'fight')),
        b(CAVE, PE, 'Attrape, Kala ! Balance-lui ça dessus !', (PE, 'fight'), (K, 'surprised')),
        b(CAVE, VO, 'Kala attrape au vol une petite sacoche. À l’intérieur repose une poudre aux reflets métalliques. Pendant ce temps, Grimgors rate un lancer de javeline.', (K, 'thinking'), (G, 'sad')),
        b(CAVE, VO, 'Kala lance la poudre sur la créature. Dans un cri effroyable, la peau du ver géant fond à son contact. Il se dissout en un liquide verdâtre qui retombe dans la mare.', (K, 'fight')),
        b(CAVE, VO, 'Le silence retombe sur la grande caverne. Fin de la partie 8.'),
    ])

    # Partie 9 : après le ver, les myconides, puis Maebril
    s.set('c2p8', 'intro', [
        b(DEEP, PE, 'Vous allez bien ? Par les six éléments, vous êtes couverts de blessures… et de l’eau croupie de cette chose !', (PE, 'scared'), (FR, 'neutral'), (K, 'neutral')),
        b(DEEP, E, 'Merci. Vraiment.', (E, 'neutral'), (PE, 'neutral')),
        b(DEEP, VO, 'Ébérien la remercie un peu les dents serrées… ou peut-être est-il simplement plus réservé. Kala, elle, semble bien plus sincère.', (E, 'neutral'), (K, 'happy')),
        b(DEEP, K, 'Merci, du fond du cœur. Sans vous, on y restait.', (K, 'happy'), (PE, 'happy')),
        b(DEEP, PE, 'Les myconides nous ont dit que vous étiez entrés dans la grotte. Ils nous ont confié cette poudre, qu’un collègue du palais leur avait apportée. On a fait au plus vite.', (PE, 'friendly'), (K, 'neutral')),
        s.by['c2p8']['intro'][2], s.by['c2p8']['intro'][3], s.by['c2p8']['intro'][4], s.by['c2p8']['intro'][5],
        b(DEEP, PE, 'Voulez-vous qu’on vous escorte jusqu’à la sortie de la caverne ?', (PE, 'friendly'), (J, 'neutral')),
        b(DEEP, K, 'C’est gentil, mais ça ira. Merci encore.', (K, 'friendly'), (PE, 'neutral')),
        b(DEEP, VO, 'Avant de repartir, Grimgors et Ébérien fouillent le campement de fortune. Dans les sacoches : d’autres azurites… et deux objets bien particuliers.', (G, 'thinking'), (E, 'thinking')),
        b(DEEP, E, 'Une dague d’acier noir, joliment sculptée, où brillent des runes étranges. Et ce pendentif : une pièce ronde en bois, sur une simple cordelette, gravée d’un petit oiseau… On dirait un colibri.', (E, 'thinking'), (G, 'neutral')),
        b(DEEP, E, 'Ça a sûrement appartenu à une guilde. Ou ça lui appartient encore. Il faudrait le montrer au tenancier du Griffon.', (E, 'thinking'), (K, 'neutral')),
        b(DEEP, VO, 'Bolduc, qui avait pris la forme d’un tigre pour le combat, redevient lui-même. Ils font demi-tour et retrouvent Jordan, qui les attend patiemment.', (B, 'neutral'), (JO, 'happy')),
        b(DEEP, VO, 'Bolduc s’arrête auprès de son fidèle destrier et fouille ses sacoches avec précaution : et si Pennedra et Frolgor avaient tenté quelque chose ?', (B, 'thinking'), (JO, 'neutral')),
        b(DEEP, G, 'Cette apparition soudaine… Et s’ils nous avaient suivis ?', (G, 'thinking'), (E, 'thinking')),
        b(DEEP, E, 'Ils étaient au Griffon, eux aussi. Ils ont pu apprendre là-bas ce qui se passait au quartier myconide.', (E, 'thinking'), (G, 'neutral')),
        b(MYCO, VO, 'Ils retrouvent les deux myconides qui les avaient accueillis. Grimgors leur offre sept pièces d’or, symboliques, et leur présente ses condoléances pour leurs combattants perdus.', (G, 'sad'), (MY, 'sad')),
        b(MYCO, MY, 'Avez-vous mis fin à leurs souffrances ?', (MY, 'sad'), (G, 'sad')),
        b(MYCO, G, 'Oui. Dignement.', (G, 'sad'), (MY, 'neutral')),
        s.by['c2p8']['intro'][8],
        b(MYCO, MY, 'Malgré tout, prenez ceci. Pour traverser le quartier des brumes sans encombre.', (MY, 'neutral'), (E, 'neutral')),
        b(MYCO, VO, 'Une fiole remplie d’une poudre scintillante aux teintes changeantes, et des pièces de cuivre. Ils comprennent vite que le quartier féerique est le plus complexe et le plus important de Dassom.', (E, 'thinking'), (J, 'thinking')),
        b(MYCO, G, 'Le quartier des drogués, quoi.', (G, 'angry'), (J, 'happy')),
        b(MYCO, J, 'Le quartier de la poudre, disons.', (J, 'happy'), (G, 'neutral')),
        b(MYCO, VO, 'Ils se reposent dans la demeure de ce charmant myconide, puis reprennent la route du quartier des chasseurs. Bolduc chantonne gaiement dans le grand escalier du quartier noble.', (B, 'happy'), (K, 'neutral')),
        b(TAV, VO, 'Au Griffon Doré, ils ne reconnaissent pas tout de suite la personne derrière le comptoir : depuis la dernière fois, le tenancier est devenu tenancière. Pour Maebril, rien de plus normal.', (MA, 'neutral'), (G, 'surprised'), (J, 'surprised')),
        b(TAV, MA, 'Alors, ce périple ? Racontez-moi tout.', (MA, 'friendly'), (K, 'neutral')),
        b(TAV, MA, 'Vous n’avez pas rencontré la grande fée ? La véritable épreuve, c’était de traverser le quartier des brumes jusqu’à la maîtresse des lieux.', (MA, 'surprised'), (K, 'thinking')),
        b(TAV, VO, 'Pendant qu’ils échangent, les clients de la taverne ne se cachent pas pour écouter allègrement.', (MA, 'neutral'), (E, 'thinking')),
        b(TAV, K, 'Concrètement… qu’est-ce que vous attendez de nous ?', (K, 'thinking'), (MA, 'neutral')),
        b(TAV, MA, 'Je vous teste. Ce quartier est l’une des épreuves les plus connues d’Hackénia. Les sages y envoient souvent leurs groupes de sélection, pour voir comment ils se débrouillent et s’ils seront à la hauteur.', (MA, 'proud'), (K, 'neutral')),
        b(TAV, J, 'À vrai dire, la plupart d’entre nous ne veulent pas participer à ce tournoi.', (J, 'neutral'), (MA, 'surprised')),
        b(TAV, VO, 'Maebril se renfrogne. Combats épiques, trésors, récompenses : tout le monde sait ce qui attend les vainqueurs du tournoi des apprentis. Elle ne comprend pas qu’ils l’ignorent encore.', (MA, 'angry'), (J, 'neutral')),
        b(TAV, J, 'On fait ça par ennui. Depuis qu’on a ramené les nouveaux jumeaux, on est un peu bloqués dans la cité.', (J, 'neutral'), (MA, 'angry')),
        b(TAV, MA, 'Par ennui ?! Eh bien… montrez-moi au moins ce que vous valez aux dés.', (MA, 'angry'), (J, 'surprised')),
    ])
    s.set('c2p8', 'victory', [
        b(TAV, MA, 'Pas mal… Mais si le tournoi ne vous intéresse pas, je ne vois pas ce que je peux faire de plus pour vous.', (MA, 'neutral'), (K, 'neutral')),
        b(TAV, VO, 'Constatant leur désintérêt, la tenancière se désintéresse d’eux à son tour. Commerçante jusqu’au bout, elle leur propose des places dans sa taverne… visiblement les pires.', (MA, 'haughty'), (G, 'angry')),
        b(TAV, VO, 'Le groupe quitte aussitôt la taverne.', (K, 'neutral'), (B, 'neutral')),
        b(NIGHT, B, 'Dites… on aurait pu lui demander, pour la dague et le pendentif.', (B, 'thinking'), (K, 'neutral')),
        b(NIGHT, K, 'Revenir quémander des informations après cet échange ? Ce serait un peu limite.', (K, 'neutral'), (B, 'sad')),
        b(NIGHT, VO, 'Ils prennent le chemin du palais. Fin de la partie 9.', (K, 'neutral'), (B, 'neutral')),
    ])

    # Partie 10 : la soirée, le rendez-vous de Kala, puis les rêves de la deuxième nuit
    i9 = s.by['c2p9']['intro']
    s.set('c2p9', 'intro', i9[:6] + [
        i9[6],
        b(NIGHT, VM, 'Kala. Tu es venue. Nous avons beaucoup à nous dire.', (VM, 'friendly'), (K, 'neutral')),
        i9[7],
        b(NIGHT, VM, 'Ils parlent d’un sage. Je n’ai pas réussi à savoir lequel. Mais une chose est sûre : les gens qui gravitent autour de Yoris ne présagent rien de bon.', (VM, 'thinking'), (K, 'thinking')),
        i9[8], i9[9],
        b(NIGHT, VO, 'Une petite pièce d’argent, gravée d’un soldat sur une face : l’emblème de la maison de son noble. Kala regagne sa chambre en silence.', (K, 'thinking')),
        b(QUART, VO, 'Cette nuit-là, chacun vit des rêves très différents, perturbants… Au réveil, ils les marquent encore, comme si chaque instant s’était réellement passé.', (K, 'neutral'), (G, 'neutral'), (J, 'neutral')),
    ] + dreams + [
        b(QUART, VO, 'Fin de la partie 10.', (E, 'thinking')),
    ])

    # Partie 11 : les confidences du matin
    i10 = s.by['c2p10']['intro']
    s.set('c2p10', 'intro', [
        b(QUART, VO, 'Après une nuit mouvementée, chacun se réveille de son côté, toujours hanté par ses cauchemars. Ébérien en profite pour analyser la dague trouvée près du ver géant.', (E, 'thinking')),
        b(QUART, VO, 'Elle est bien plus qu’une lame affûtée : une magie ancienne et puissante l’imprègne… et surtout une malédiction un peu gênante.', (E, 'surprised')),
        i10[0],
        b(REF, VO, 'Bolduc est le seul à avoir dormi comme un bébé.', (B, 'happy'), (G, 'angry'), (J, 'sad')),
        b(REF, G, 'Non.', (G, 'angry'), (J, 'sad')),
        b(REF, J, 'Non plus.', (J, 'sad'), (G, 'angry')),
        b(REF, E, 'Caleïzis m’a montré mon village, dévasté il y a une vingtaine d’années par un mal inconnu, à la fois céleste et infernal.', (E, 'sad'), (K, 'sad')),
        b(REF, E, 'Elle m’a glissé un parchemin sous ma veste. Au réveil, il était là, exactement où elle l’avait laissé.', (E, 'thinking'), (B, 'surprised')),
        b(REF, B, 'Ooooooh !', (B, 'surprised'), (E, 'neutral')),
        b(REF, E, 'Et cette dague du ver : elle rend son porteur plus fort… mais elle le blesse s’il prononce des chiffres ou des nombres à voix haute. Débarrassons-nous-en dès que possible.', (E, 'thinking'), (G, 'thinking'), (J, 'thinking')),
        b(REF, J, 'Cette nuit, j’ai rencontré Caleïzis… et une divinité que j’ai connue par le passé. Avec elle, je n’avais jamais réussi à avoir le moindre contact. Jusqu’à maintenant.', (J, 'thinking'), (E, 'neutral')),
        b(REF, VO, 'Jhimm effleure le tatouage sur le côté de son front.', (J, 'sad')),
        b(REF, J, 'Je suis peut-être en conflit avec l’ordre de cette ancienne divinité, l’ordre de Lunargent. Mes actes ont peut-être eu des conséquences que j’ignore… Et Caleïzis : vraie apparition divine, ou mirage de la créature ?', (J, 'thinking'), (B, 'surprised')),
        b(REF, B, 'Ooooooh…', (B, 'surprised'), (J, 'neutral')),
        b(REF, G, 'Dans ma jeunesse, j’ai rencontré un grand paladin. Il est devenu mon maître… puis il a été tué par un démon dont je ne sais rien.', (G, 'sad'), (E, 'neutral')),
        b(REF, G, 'Le démon de mon rêve est le même, j’en suis certain. Cornu, des ailes décharnées… Il m’a arraché un fragment de lumière. Et Ébérien… ton nom est revenu dans leur conversation.', (G, 'angry'), (E, 'surprised')),
        b(REF, VO, 'Il y a sûrement un lien avec les entités qui ont frappé le village du magicien. Ébérien tente une identification sur Grimgors : il décèle une part de doute en lui. Quelque chose d’inexplicable a ébranlé le paladin.', (E, 'thinking'), (G, 'thinking')),
        b(REF, K, 'Mon rêve était chaotique… mais il s’est terminé sur quelque chose de beau. Nous avons clairement des choses à accomplir ensemble.', (K, 'happy'), (G, 'neutral')),
        b(REF, K, 'Cette nuit, j’ai aussi retrouvé Velmarys. D’après lui, Zackarie et Soryan sont des sages de valeur, en qui on peut avoir confiance.', (K, 'neutral'), (J, 'neutral')),
        b(REF, J, 'Une nuit bien remplie.', (J, 'happy'), (K, 'happy')),
        b(REF, VO, 'Tout le monde acquiesce. Ils remarquent aussi que Velmarys n’a rien dit de Sameron.', (E, 'thinking'), (G, 'thinking')),
        b(REF, K, 'J’ai un passé militaire. Je ne m’étendrai pas dessus. Mon ancien commandant, Yoris, et moi ne nous entendions pas vraiment. Il aurait parlé avec un sage dont Velmarys ignore le nom.', (K, 'neutral'), (G, 'thinking')),
        i10[8], i10[9],
        b(REF, VO, 'Tout pointe bien curieusement vers le nord de Dassom, comme si quelqu’un, ou quelque chose, les poussait dans une direction précise.', (K, 'thinking'), (J, 'thinking')),
        i10[10],
        b(REF, VO, 'Leur prochaine destination choisie, ils examinent la poudre des myconides : c’est l’un des ingrédients du fameux roulé céleste, cet énorme fromage aux propriétés parfaites. Bolduc en met une portion de côté.', (B, 'happy')),
        b(REF, VO, 'À deux doigts de la goûter, le nain se ravise au dernier moment.', (B, 'shy')),
        b(GATE, VO, 'Aux portes du palais, Jordan les retrouve, ravi d’être à nouveau avec eux. Le soldat Georges les salue chaleureusement.', (JO, 'happy'), (GE, 'friendly'), (B, 'happy')),
        b(GATE, GE, 'Je n’ai croisé aucun sage pendant ma ronde, désolé. Avec la cérémonie du tournoi qui approche, les gens influents du palais sont presque introuvables.', (GE, 'neutral'), (E, 'sad')),
        b(GATE, VO, 'Jhimm en profite pour lui montrer le médaillon trouvé avec la dague.', (J, 'neutral'), (GE, 'thinking')),
    ] + i10[13:])

    # Partie 12 : le quartier des brumes, Bulbalina, la guilde des enchanteurs et la reine des fées
    s.set('c2p11', 'intro', [
        b(GATE, G, 'Et si on achetait des tapettes à mouches ? Pour les pixies.', (G, 'happy'), (K, 'angry')),
        b(GATE, VO, 'Kala lui jette un regard désapprobateur.', (K, 'angry'), (G, 'shy')),
        b(MISTS, VO, 'À nouveau, ils empruntent ce chemin brumeux, littéralement. La musique résonne encore à leurs oreilles, mais les paroles semblent avoir changé.'),
        b(MISTS, VO, 'Plusieurs pixies apparaissent et s’approchent, curieuses de ce qui se cache dans leurs sacs. Ébérien, devenu la mule du groupe depuis qu’il porte le sac sans fond, sort les pièces de cuivre des myconides.', (E, 'neutral'), ('Les pixies', 'happy')),
        b(MISTS, VO, 'Le cuivre est un ingrédient indispensable à leur magie : les pixies l’empochent et leur indiquent sans se faire prier la grande maison de leur reine, tout au fond du quartier.', ('Les pixies', 'happy'), (E, 'happy')),
        b(MISTS, VO, 'Près d’une fontaine, une dizaine de canards entourent une belle barde, les cheveux tombant en cascade dans son dos. Ébérien, lui, reste bloqué sur un bâtiment : la guilde des enchanteurs. L’endroit idéal pour analyser son parchemin.', (BU, 'happy'), (E, 'thinking')),
        b(MISTS, BU, 'Bonjour, bonjour ! Je suis Bulbalina ! Ravie de vous rencontrer. Vous auriez un moment ? J’aurais besoin d’aide. Et je peux vous aider aussi, si besoin !', (BU, 'happy'), (K, 'friendly')),
        b(MISTS, BU, 'J’adore les canards. J’ai perdu ma harpe dans le Bois Tendre, il y a plusieurs semaines. Je l’avais enchantée moi-même : elle est attirée par les canards, un vrai détecteur de volatiles exceptionnels !', (BU, 'sad'), (K, 'neutral')),
        b(MISTS, BU, 'Mais il y a des Canours dans ce bois, et je n’ose pas les affronter toute seule…', (BU, 'scared'), (G, 'neutral')),
        b(MISTS, K, 'On la retrouvera pour toi après le grand tournoi, si tu veux bien attendre.', (K, 'friendly'), (BU, 'happy')),
        b(MISTS, VO, 'Bulbalina accepte avec joie. Le groupe fait même don de quelques pièces d’or à l’elfe chanteuse.', (BU, 'happy'), (B, 'happy')),
        b(GUILD, VO, 'La guilde des enchanteurs est entourée d’un cirque aux créatures diverses, qui lancent flammes et jets de glace avec grâce. À l’intérieur, les gens ont l’air joyeux et un peu ailleurs. Les objets volent, aucun meuble ne reste en place, et certains tremblent à leur passage.'),
        b(GUILD, VO, 'Une femme les accueille et appelle Velcan, un halfelin aux cheveux bruns, l’air blasé, presque indifférent. Lui seul peut analyser le parchemin d’Ébérien.', (VC, 'neutral'), (E, 'neutral')),
        b(GUILD, VO, 'Le prix annoncé est élevé pour une simple analyse. Jhimm cherche l’entourloupe… et n’en trouve pas. Le groupe propose alors un peu de la poudre des myconides.', (J, 'thinking'), (VC, 'neutral')),
        b(GUILD, VO, 'Surprise d’avoir la chance d’y goûter, l’enchanteresse offre l’analyse, se jette sur l’épice… et tombe rapidement dans les pommes. Velcan et Grimgors l’installent délicatement sur un canapé qui lévite sur place.', (G, 'neutral'), (VC, 'neutral')),
        s.by['c2p11']['intro'][6],
        s.by['c2p11']['intro'][7], s.by['c2p11']['intro'][8],
        b(GUILD, VO, 'Ébérien trouve les parchemins un poil trop chers. Le groupe propose alors de vendre la dague noire et dorée, mais le halfelin se renfrogne aussitôt et refuse catégoriquement.', (E, 'sad'), (VC, 'angry')),
        b(GUILD, VC, 'Je l’ai déjà vue passer. C’est un objet qui apporte le malheur.', (VC, 'angry'), (E, 'surprised')),
        b(GUILD, VO, 'Ébérien propose ensuite la larve morte qu’il garde dans une boîte. Velcan ne se cache même plus pour le juger fortement.', (E, 'happy'), (VC, 'blasé')),
        b(QUEEN, VO, 'Au fond du quartier se dresse une maison toute végétale : celle de la grande fée, reine des lieux, la fée Pachié.'),
        b(QUEEN, VO, 'Au centre de la pièce, un grand trône s’élève au milieu d’un lotus ouvert. La reine y est assise et attend leurs questions… mais avant cela, une partie !', (PA, 'neutral')),
    ])
    s.set('c2p11', 'victory', [
        s.by['c2p11']['victory'][0],
        b(QUEEN, VO, 'Ils ont soif de questions, et elle leur laisse la parole. Ébérien sort de sa poche les épices des myconides : la reine ne semble pas surprise, plutôt satisfaite.', (E, 'neutral'), (PA, 'happy')),
        b(QUEEN, VO, 'Grimgors pose beaucoup de questions sur les sages.', (G, 'thinking'), (PA, 'neutral')),
        s.by['c2p11']['victory'][1],
        b(QUEEN, VO, 'La reine détecte la poudre dans la poche de Bolduc, et lui confie un petit fromage.', (PA, 'happy'), (B, 'surprised')),
        s.by['c2p11']['victory'][2],
        b(QUEEN, B, 'Mais il lui manque quoi ?', (B, 'thinking'), (PA, 'happy')),
        b(QUEEN, VO, 'Pachié reste vague. Grimgors, lui, repense au démon de sa nuit : il s’apprête à demander ce qu’il a perdu avec ce fragment de lumière… mais la reine le coupe, amusée par sa passion pour les cailloux.', (G, 'thinking'), (PA, 'happy')),
        s.by['c2p11']['victory'][3],
        b(QUEEN, VO, 'La pierre fait une vingtaine de centimètres de diamètre et tient parfaitement dans la main de Grimgors.', (G, 'surprised'), (PA, 'happy')),
        b(QUEEN, VO, 'Bolduc, les yeux rivés sur son roulé détraqué, décide d’y goûter à un moment plus calme. Peut-être après le tournoi.', (B, 'happy')),
        s.by['c2p11']['victory'][4],
    ])
