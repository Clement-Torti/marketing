// Tables de Brumelle reprises du module 4, une ligne par enregistrement, colonnes séparées par « ; »
const lire = t => { const [c, ...l] = t.split('\n').map(x => x.split(';')); return [c, l]; };
export const MARS = lire(`Commande;Client;Pays;Produit;Date;Quantité;Prix HT (€)
CMD-1301;Épicerie Lutz;France;Tisane des Vosges;01/03/2027;40;4,50
CMD-1302;Casa Verde;Espagne;Verveine-menthe;01/03/2027;75;4,00
CMD-1303;Hôtel du Parc;France;Nuit calme;02/03/2027;24;5,20
CMD-1304;Bio Neudorf;France;Verveine-menthe;02/03/2027;30;4,00
CMD-1305;Té y Más;Espagne;Tisane des Vosges;03/03/2027;80;4,50
CMD-1306;Herboristería Sol;Espagne;Verveine-menthe;04/03/2027;100;4,00
CMD-1307;Casa Verde;Espagne;Nuit calme;04/03/2027;50;5,20
CMD-1307;Casa Verde;Espagne;Tisane des Vosges;04/03/2027;36;4,50
CMD-1308;Hôtel Les Tilleuls;France;Tisane des Vosges;05/03/2027;48;4,50
CMD-1309;Épicerie Lutz;France;Verveine-menthe;08/03/2027;20;4,00
CMD-1310;Hôtel du Parc;France;Tisane des Vosges;08/03/2027;24;4,50
CMD-1311;Té y Más;Espagne;Nuit calme;09/03/2027;60;5,20
CMD-1312;Bio Neudorf;France;Nuit calme;10/03/2027;36;5,20
CMD-1313;Casa Verde;Espagne;Verveine-menthe;10/03/2027;60;4,00
CMD-1314;Hôtel Les Tilleuls;France;Nuit calme;11/03/2027;50;5,20
CMD-1315;Herboristería Sol;Espagne;Tisane des Vosges;11/03/2027;72;4,50
CMD-1315;Herboristería Sol;Espagne;Verveine-menthe;11/03/2027;48;4,00
CMD-1316;Épicerie Lutz;France;Nuit calme;12/03/2027;30;5,20
CMD-1317;Hôtel du Parc;France;Verveine-menthe;15/03/2027;18;4,00
CMD-1318;Té y Más;Espagne;Verveine-menthe;15/03/2027;90;4,00
CMD-1319;Bio Neudorf;France;Tisane des Vosges;16/03/2027;45;4,50
CMD-1320;Casa Verde;Espagne;Tisane des Vosges;17/03/2027;64;4,50
CMD-1321;Hôtel Les Tilleuls;France;Verveine-menthe;18/03/2027;36;4,00
CMD-1322;Herboristería Sol;Espagne;Nuit calme;18/03/2027;40;5,20
CMD-1322;Herboristería Sol;Espagne;Tisane des Vosges;18/03/2027;30;4,50
CMD-1323;Épicerie Lutz;France;Tisane des Vosges;19/03/2027;52;4,50
CMD-1324;Hôtel du Parc;France;Nuit calme;22/03/2027;24;5,20
CMD-1325;Té y Más;Espagne;Tisane des Vosges;23/03/2027;55;4,50
CMD-1326;Bio Neudorf;France;Verveine-menthe;24/03/2027;50;4,00
CMD-1327;Casa Verde;Espagne;Nuit calme;25/03/2027;45;5,20
CMD-1328;Hôtel Les Tilleuls;France;Tisane des Vosges;25/03/2027;30;4,50`);
export const LIVRAISONS = lire(`Commande;Client;Pays;Transporteur;Promise;Livrée;Boîtes;Montant HT (€)
CMD-1301;Épicerie Lutz;France;Cigogne Fret;04/03/2027;04/03/2027;40;180,00
CMD-1302;Casa Verde;Espagne;Pyrénéa;08/03/2027;08/03/2027;75;300,00
CMD-1303;Hôtel du Parc;France;Cigogne Fret;05/03/2027;05/03/2027;24;124,80
CMD-1304;Bio Neudorf;France;Cigogne Fret;05/03/2027;05/03/2027;30;120,00
CMD-1305;Té y Más;Espagne;Pyrénéa;09/03/2027;09/03/2027;80;360,00
CMD-1306;Herboristería Sol;Espagne;Pyrénéa;10/03/2027;12/03/2027;100;400,00
CMD-1307;Casa Verde;Espagne;Pyrénéa;10/03/2027;10/03/2027;86;422,00
CMD-1308;Hôtel Les Tilleuls;France;Cigogne Fret;09/03/2027;09/03/2027;48;216,00
CMD-1309;Épicerie Lutz;France;Cigogne Fret;11/03/2027;11/03/2027;20;80,00
CMD-1310;Hôtel du Parc;France;Rapidis;11/03/2027;12/03/2027;24;108,00
CMD-1311;Té y Más;Espagne;Pyrénéa;15/03/2027;18/03/2027;60;312,00
CMD-1312;Bio Neudorf;France;Cigogne Fret;15/03/2027;15/03/2027;36;187,20
CMD-1313;Casa Verde;Espagne;Pyrénéa;16/03/2027;16/03/2027;60;240,00
CMD-1314;Hôtel Les Tilleuls;France;Cigogne Fret;16/03/2027;16/03/2027;50;260,00
CMD-1315;Herboristería Sol;Espagne;Pyrénéa;17/03/2027;22/03/2027;120;516,00
CMD-1316;Épicerie Lutz;France;Cigogne Fret;17/03/2027;17/03/2027;30;156,00
CMD-1317;Hôtel du Parc;France;Rapidis;18/03/2027;18/03/2027;18;72,00
CMD-1318;Té y Más;Espagne;Pyrénéa;19/03/2027;22/03/2027;90;360,00
CMD-1319;Bio Neudorf;France;Cigogne Fret;19/03/2027;19/03/2027;45;202,50
CMD-1320;Casa Verde;Espagne;Pyrénéa;23/03/2027;23/03/2027;64;288,00
CMD-1321;Hôtel Les Tilleuls;France;Rapidis;23/03/2027;23/03/2027;36;144,00
CMD-1322;Herboristería Sol;Espagne;Pyrénéa;23/03/2027;25/03/2027;70;343,00
CMD-1323;Épicerie Lutz;France;Cigogne Fret;24/03/2027;24/03/2027;52;234,00
CMD-1324;Hôtel du Parc;France;Rapidis;24/03/2027;25/03/2027;24;124,80
CMD-1325;Té y Más;Espagne;Pyrénéa;25/03/2027;25/03/2027;55;247,50
CMD-1326;Bio Neudorf;France;Cigogne Fret;25/03/2027;25/03/2027;50;200,00
CMD-1327;Casa Verde;Espagne;Pyrénéa;01/04/2027;;45;234,00
CMD-1328;Hôtel Les Tilleuls;France;Cigogne Fret;01/04/2027;;30;135,00`);
export const BOUTIQUE = lire(`Commande;Source;Client;Produit;Boîtes;Montant TTC (€)
WEB-601;Newsletter;Connu;Nuit calme;6;46,30
WEB-602;Instagram;Nouveau;Verveine-menthe;2;15,90
WEB-603;Moteur de recherche;Nouveau;Tisane des Vosges;3;22,60
WEB-604;Instagram;Nouveau;Nuit calme;1;11,80
WEB-605;Newsletter;Connu;Tisane des Vosges;8;47,20
WEB-606;Instagram;Nouveau;Verveine-menthe;1;10,40
WEB-607;Lien direct;Connu;Nuit calme;4;32,50
WEB-608;Moteur de recherche;Nouveau;Nuit calme;2;18,70
WEB-609;Instagram;Connu;Verveine-menthe;2;15,90
WEB-610;Newsletter;Connu;Verveine-menthe;6;37,90
WEB-611;Moteur de recherche;Connu;Tisane des Vosges;4;28,50
WEB-612;Instagram;Nouveau;Nuit calme;2;18,70
WEB-613;Newsletter;Nouveau;Nuit calme;3;25,60
WEB-614;Lien direct;Connu;Tisane des Vosges;5;34,40
WEB-615;Instagram;Nouveau;Tisane des Vosges;1;10,80
WEB-616;Moteur de recherche;Nouveau;Verveine-menthe;2;15,90
WEB-617;Newsletter;Connu;Nuit calme;10;69,00
WEB-618;Instagram;Nouveau;Verveine-menthe;2;15,90
WEB-619;Lien direct;Nouveau;Nuit calme;2;18,70
WEB-620;Moteur de recherche;Nouveau;Tisane des Vosges;2;16,70
WEB-621;Instagram;Connu;Nuit calme;3;25,60
WEB-622;Newsletter;Connu;Tisane des Vosges;5;34,40
WEB-623;Instagram;Nouveau;Verveine-menthe;1;10,40
WEB-624;Moteur de recherche;Connu;Nuit calme;5;39,40
WEB-625;Newsletter;Connu;Verveine-menthe;4;26,90
WEB-626;Instagram;Nouveau;Tisane des Vosges;2;16,70
WEB-627;Lien direct;Connu;Verveine-menthe;6;37,90
WEB-628;Moteur de recherche;Nouveau;Nuit calme;3;25,60
WEB-629;Instagram;Nouveau;Nuit calme;1;11,80
WEB-630;Newsletter;Nouveau;Tisane des Vosges;4;28,50
WEB-631;Moteur de recherche;Nouveau;Verveine-menthe;1;10,40
WEB-632;Instagram;Nouveau;Verveine-menthe;3;21,40
WEB-633;Lien direct;Connu;Nuit calme;3;25,60
WEB-634;Newsletter;Connu;Nuit calme;7;53,20
WEB-635;Instagram;Connu;Tisane des Vosges;2;16,70
WEB-636;Moteur de recherche;Connu;Verveine-menthe;3;21,40
WEB-637;Instagram;Nouveau;Nuit calme;2;18,70
WEB-638;Newsletter;Connu;Tisane des Vosges;6;40,30
WEB-639;Moteur de recherche;Nouveau;Tisane des Vosges;3;22,60
WEB-640;Lien direct;Connu;Tisane des Vosges;2;16,70`);
export const FACTURES = lire(`Facture;Client;Pays;Statut;Échéance;Montant à régler (€)
FAC-2101;Épicerie Lutz;France;Payée;15/02/2027;189,90
FAC-2102;Casa Verde;Espagne;Payée;18/02/2027;300,00
FAC-2103;Hôtel du Parc;France;Payée;20/02/2027;131,66
FAC-2104;Hôtel de la Doller;France;À payer;22/02/2027;412,72
FAC-2105;Té y Más;Espagne;Payée;25/02/2027;360,00
FAC-2106;Herboristería Sol;Espagne;Payée;26/02/2027;640,00
FAC-2107;Bio Neudorf;France;Payée;01/03/2027;126,60
FAC-2108;Hôtel Les Tilleuls;France;À payer;05/03/2027;227,88
FAC-2109;Casa Verde;Espagne;Payée;08/03/2027;422,00
FAC-2110;Épicerie Lutz;France;Payée;10/03/2027;84,40
FAC-2111;Hôtel de la Doller;France;À payer;12/03/2027;316,50
FAC-2112;Té y Más;Espagne;Payée;16/03/2027;312,00
FAC-2113;Hôtel du Parc;France;Payée;19/03/2027;113,94
FAC-2114;Bio Neudorf;France;Payée;22/03/2027;197,50
FAC-2115;Herboristería Sol;Espagne;À payer;26/03/2027;516,00
FAC-2116;Casa Verde;Espagne;Payée;01/04/2027;240,00
FAC-2117;Hôtel Les Tilleuls;France;À payer;03/04/2027;274,30
FAC-2118;Épicerie Lutz;France;Payée;08/04/2027;164,58
FAC-2119;Té y Más;Espagne;À payer;12/04/2027;360,00
FAC-2120;Bio Neudorf;France;À payer;15/04/2027;213,64
FAC-2121;Casa Verde;Espagne;À payer;19/04/2027;288,00
FAC-2122;Herboristería Sol;Espagne;À payer;24/04/2027;343,00
FAC-2123;Hôtel du Parc;France;À payer;29/04/2027;131,66
FAC-2124;Hôtel de la Doller;France;À payer;30/04/2027;158,25`);
