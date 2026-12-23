![ŠOK](ikone/logo.png)

# ŠOK

HIIT i calisthenics bez sprava. Nacrtani 3D vježbač izvodi vježbe dok teče odbrojavanje.

**Otvori aplikaciju: https://clockwork-75.github.io/SOK/**

- Coach složi trening prema pravilima iz literature, a uz svako pravilo stoji izvor.
- U odmoru jednim dodirom upišeš ponavljanja, a sljedeći put dobiješ cilj, rekorde i težu varijantu kad je vježba svladana.
- Napredak pokazuje tjedni ritam, minute, mišiće zadnjih 7 dana i kretanje svake vježbe.
- Lik se okreće prstom, usporava i pokazuje mišiće dok se kreće.
- Vlastite treninge slažeš vježbu po vježbu i spremaš pod svojim imenom.
- 181 vježba s pokretom, mišićima i uputama, za četiri razine i različitu opremu.
- Svaku vježbu možeš raditi i samu, pa odabrati sljedeću.
- Puls uživo stiže sa sata ili trake koja ga emitira preko Bluetootha.
- Uz svaku vježbu lik pokaže česte greške i ispravan položaj, a na strani je ritam spuštanja i dizanja.
- Coach iz upisa prepoznaje zastoj, umor i zapostavljene mišiće te uz savjet navodi izvor.
- Trening se može pratiti na televizoru: na njemu otvori https://clockwork-75.github.io/SOK/tv/ i u aplikaciji upiši broj sa zaslona.
- Puls može prijeći i na drugi uređaj s istim računom. Poslužitelj ga drži samo nekoliko sekundi.

Na iPhoneu ili iPadu otvori adresu u Safariju, pa Dijeli i Dodaj na početni zaslon. Nakon prvog otvaranja radi i bez interneta. Puls u Safariju nije moguć jer Safari stranicama ne dopušta Bluetooth, ali radi u pregledniku Bluefy te u Chromeu na Macu, Windowsima i Androidu.

Aplikacija nema oglase ni praćenje. Treninzi se čuvaju na uređaju i u tvom računu na privatnom poslužitelju, da budu isti na svim uređajima.

Ovo nije liječnički savjet.

## Zasluge

- Figura: MakeHuman (CC0). Reljef mišića: Mindfront (CC0).
- Tenisice: culturalibre i yanix, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), prerađene.
- Snimke pokreta: [Mixamo](https://www.mixamo.com) (Adobe), [CMU Graphics Lab Motion Capture Database](http://mocap.cs.cmu.edu), nastala uz potporu NSF EIA-0196217, i [ACCAD/The Ohio State University](https://accad.osu.edu/research/motion-lab/mocap-system-and-data), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), prerađeno. Ovdje su samo pokreti preračunati na lik aplikacije, bez izvornih datoteka.
- Font: Sofia Sans, [SIL Open Font License 1.1](https://openfontlicense.org/).

## Coach i program

`misicje.js` oživljava muskulaturu: iz kutova zglobova i popisa mišića vježbe računa koliko se koji mišić skratio i zadebljao, a lopatice okreće i pomiče po rebrima. Pomak točaka radi grafička kartica u `crtez.js`. Iznosi su procjena prema anatomiji, nisu izmjereni na snimljenoj osobi.

`tjedno.js` nakon svakog tjedna programa uspoređuje planirane i odrađene serije po mišiću, pa doda ili skine serije i napiše zašto. Dodaje najviše za tri mišića tjedno, propušteno ne nadoknađuje, a trening ostaje u zadanim minutama. Provjera: `node alati/tjedno.node.js 400`.

`coach.js` slaže jedan trening i mijenja samo odabranu vježbu za onu sličnog učinka. `program.js` slaže program od 4 do 12 tjedana: dvije faze, lakši tjedan, završna provjera i prilagodba prema ocjenama. Koljeno se uzima u obzir samo kad je označeno.

## Računi

Svatko tko otvori aplikaciju napravi svoj račun (ime i lozinka, bez odobrenja). Program, povijest i postavke vezani su uz račun i sinkroniziraju se između uređaja preko privatnog poslužitelja; na zajedničkom uređaju bira se tko trenira. Aplikacija radi i bez interneta, a promjene šalje kad se veza vrati. Lozinke se na poslužitelju čuvaju samo kao scrypt sažetak.

## Dnevnik

`dnevnik.js` drži upise serija (`z.log` u povijesti treninga), računa cilj, rekorde, ritam i ljestvice težih varijanti. Izvori su navedeni uz pravila; pragovi označeni kao procjena nemaju izravan dokaz.

## Lik i pokreti

`pokreti2.js` opisuje pokrete ključnim pozama, a `el` je visina kamere u stupnjevima za ležeće vježbe. Poslije promjene pokreta pokreni `okviri.node.js` dvaput, `mjeri.node.js`, `dodir.node.js` i `greske.node.js`, a sličice se stvaraju iz `pregled.html`. `zglobovi.node.js` ispisuje kutove zglobova.

`snimljeno.js` drži dvije vrste pokreta, a slaže ga `prijenos/napravi.js`:

- 36 pokreta prenesenih izravno sa snimki stvarnih ljudi (`prijenos/popis.js`);
- 133 izvedena pokreta (`prijenos/izvedeno.js`, postupak u `prijenos/stil.js`): položaji i oslonci ostaju iz `pokreti.js` i `pokreti2.js`, a sa snimke srodne vježbe dolaze raspored u vremenu po dijelovima tijela, držanje trupa i lopatica te njihanje težišta. Burpee inačice i skokovi spojeni su od snimljenih dijelova i ručne sredine. Kod nogu u zamahu (climbers, crab walk) rad zdjelice je izračunat, nije snimljen.

Izvedeni pokreti čitaju ručni zapis, pa nakon promjene u `pokreti2.js` treba ponovno pokrenuti `napravi.js`.

Ključ s oznakom `I` je prolazni: vrijedi samo za kanale koje navodi, a ostali kroz njega teku bez zastoja. Bez te oznake izostavljen kanal zadržava prethodni položaj, pa se ruka ili noga ukoči i zatim trgne. `sklad.node.js` traži takve trzaje, a s nazivom vježbe ispisuje kutove zglobova kroz ciklus.
