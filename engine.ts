import { scope, stance } from "./lib/scope.ts";
import { forget, mentions, taxonomy } from "./taxonomy.ts";
export { taxonomy, taxonomyVersion } from "./taxonomy.ts";
export type Status =
  | "CONFIRMED_EXPOSURE"
  | "POSSIBLE_EXPOSURE"
  | "EXPLICITLY_EXCLUDED"
  | "UNKNOWN"
  | "CONTRADICTORY_INFORMATION";
export type Finding = {
  id: string;
  group: number;
  status: Status;
  evidence: string;
  confidence: "high" | "medium" | "low";
  reason: string;
  reasonEn: string;
  /** Rule that decided the status, then the category: AL3-denial-iban. */
  ruleId: string;
  /** Date expression quoted from the notice, when one is attached to the claim. */
  date?: string;
};
const confirmed = "CONFIRMED_EXPOSURE",
  possible = "POSSIBLE_EXPOSURE",
  excluded = "EXPLICITLY_EXCLUDED",
  unknown = "UNKNOWN",
  conflict = "CONTRADICTORY_INFORMATION";
export const explanations: Record<Status, [string, string]> = {
  [confirmed]: [
    "Le texte indique une exposition. Vérifiez auprès de l’organisme.",
    "The notice reports exposure. Check with the organization.",
  ],
  [possible]: [
    "Le texte évoque une possibilité. Demandez confirmation.",
    "The wording suggests possible exposure. Ask for confirmation.",
  ],
  [excluded]: [
    "Le passage indique que cette donnée est épargnée.",
    "This passage says the data was unaffected.",
  ],
  [unknown]: [
    "Simple mention ou formulation insuffisante. Vérifiez le contexte.",
    "Mention only or insufficient information. Check the context.",
  ],
  [conflict]: [
    "Les passages divergent. Demandez une clarification.",
    "The statements disagree. Request clarification.",
  ],
};
// Nouns worth recovering from a single typing or OCR error.
const vocabulary =
  "password passwords telephone telephones adresse adresses address addresses bancaire bancaires passeport passport securite security identifiant identifiants naissance medicale medicales medical username".split(
    " ",
  );
// Real words one letter away from the vocabulary must survive.
const genuine =
  "medicare adresser adressee adressees adressez adressent adressait addressed addressee bancaires".split(
    " ",
  );
const repaired = new Map<string, string>(
  [...vocabulary, ...genuine].map((w) => [w, w]),
);
function near(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1 || a[0] !== b[0]) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  let j = 0;
  while (
    j < Math.min(a.length, b.length) - i &&
    a[a.length - 1 - j] === b[b.length - 1 - j]
  )
    j++;
  const left = a.length - i - j,
    right = b.length - i - j;
  return (
    Math.max(left, right) <= 1 ||
    (left === 2 && right === 2 && a[i] === b[i + 1] && a[i + 1] === b[i])
  );
}
function repair(word: string) {
  let fixed = repaired.get(word);
  if (fixed === undefined) {
    fixed = vocabulary.find((v) => near(word, v)) ?? word;
    if (repaired.size < 5000) repaired.set(word, fixed);
  }
  return fixed;
}
function normalize(s: string) {
  return (
    s
      .normalize("NFKD")
      .toLowerCase()
      .replace(/\p{M}/gu, "")
      .replace(/œ/g, "oe")
      .replace(/[^a-z0-9]+/g, " ")
      // The month is not the modal verb.
      .replace(
        /\b(\d{1,2}(?:st|nd|rd|th)?|in|on|since|until|early|late|of) may\b/g,
        "$1",
      )
      .replace(/\bmay (?=(?:\d{1,4}|event|incident|breach)\b)/g, "")
      .replace(/\be ?mial\b/g, "email")
      .replace(/\bfone\b/g, "phone")
      .replace(
        /\badresses? (postales?|e ?mails?|electroniques?) (et|ou) (postales?|e ?mails?|electroniques?)\b/g,
        "adresse $1 $2 adresse $3",
      )
      .replace(
        /\bn (?:a|ont|avait|avaient) (?:jamais|pas) cesse d etre (?:protege|securise|chiffre|en securite)\w*/g,
        "est reste protege",
      )
      .replace(/\bn (?:a|ont|avait|avaient) pas echappe\b/g, "ont ete copie")
      .replace(
        /\b(?:sans|without) (?:(?:votre|vos|notre|leur|aucune?|son|l|your|our|any|proper|prior|explicit) )*(?:accord|autorisation|consentement|authentification|permission|consent|authori[sz]ation|authentication|knowledge)\b(?: (?:prealable|appropriee?))?/g,
        "sans autorisation",
      )
      // "An unidentified visitor", "was not recovered": no claim about the data.
      .replace(
        /\bnon (?:autorise|habilite|identifie|securise|protege|chiffre|consenti|sollicite)\w*/g,
        "sans autorisation",
      )
      .replace(
        /\b(?:et )?(?:n (?:a|ont) (?:pas|jamais) (?:encore )?(?:ete )?retrouve\w*|(?:has|have|was|were) (?:not|never) (?:yet )?(?:been )?(?:recovered|found|returned))\b/g,
        " ",
      )
      .replace(
        /\b(?:not (?:one|a single) .{1,30} (?:was|were) left|left no .{1,30}) un(copied|touched|read|opened)\b/g,
        "were copied",
      )
      .trim()
      .replace(/[a-z]{6,12}/g, repair)
  );
}
const affirmative =
  /\b(?:acces (?:\w+ )?(?:sans autorisation|frauduleux|illegitime|illicite|indu) (?:a|aux?)|unauthori[sz]ed (?:\w+ )?access (?:to|of)|skimmed|capte(?:e|es|s)?|(?:left|leave) (?:our|the) (?:network|systems?|servers?|premises)|quitte\w* (?:nos|notre|le|les) (?:serveurs?|systemes?|reseau|locaux)|(?:re)?partis? avec|affecte\w*|concerne\w*|touche\w*|expos(?:e\w*|ition)|consulte(?:e|es|s)?|accede\w*|derobe\w*|copie(?:e|es|s)?|divulgu\w*|publie\w*|diffuse\w*|compromi\w*|fuites?|fuitees?|revele\w*|pirate\w*|vole\w*|soutire\w*|exfiltr\w*|partage\w*|telecharge\w*|recupere\w*|subtilise\w*|obtenu\w*|intercepte\w*|(?:port(?:e|ait|aient|ant)|ayant porte) sur|entre les mains de|mis(?:e|es|s)? en vente|en vente sur|ete (?:voler|pirater|derober|exposer|consulter|copier|divulguer|compromettre)|aspire(?:e|es|s)?|siphonne\w*|harvested|acquired|scraped|put up for sale|offered for sale|open server|unsecured (?:server|bucket|database)|at risk|en danger|mis(?:e|es)? en cause|impacte\w*|en cause|seen by|(?:was|were) seen|can now (?:see|read)|elements vus|vus? par|parvenu\w*|en libre acces|libre acces|trainai\w*|readable|traded|resurfaced|leake|l (?:a|ont|est|sont) (?:ete )?(?:aussi|egalement)|emporte\w*|ended up in|indexed by|indexe\w* par|(?:unprotected|unsecured|misconfigured|public) .{0,20}(?:bucket|server|folder|storage|database)|acquisition|obtention|(?:went|gone) missing|disparu\w*|(?:ete|was|were) (?:opened|ouvert\w*)|hijacked|hacked|dumped|pris|prise|prises|sorti(?:e|es|s)?|captured|grabbed|lifted|swiped|walked away with|made off with|got hold of|(?:now )?(?:has|have|holds?) (?:your|a copy of|copies of) .{1,60}(?:outside|attacker\w*)|(?:outside|attackers?|criminals?|hackers?|intruders?|third part(?:y|ies)|strangers?) .{0,40}(?:now )?(?:has|have|holds?|possess\w*|obtain\w*)|(?:attaquants?|pirates?|tiers|cybercriminels?|malfaiteurs?|escrocs?|inconnus?) .{0,40}(?:detien\w*|dispos\w*|posse\w*)|en possession de|in possession of|in the hands of|(?:tomb|retrouv)\w* .{0,30}(?:nature|ligne|internet|public|poubelle|benne|forum|tiers|mains|dark ?web)|dans la nature|(?:posted|surfaced|circulat\w*|appeared|found) .{0,30}(?:online|internet|forum|dark ?web|public|trash|dumpster)|circul(?:e|ent|ait|aient)|televerse\w*|uploaded|mis(?:e|es|s)? en ligne|egare(?:e|es|s)?|misplaced|lost|spilled|harponne\w*|capture(?:e|es|s)|rafle\w*|recopie\w*|detourne\w*|vendu(?:e|es|s)?|sold|revendu\w*|transmis\w*|devoile\w*|acces (?:illicite|non autorise|frauduleux)|eu acces|pris connaissance|compromission|perdu\w*|acces a vos|did not affect|didn t affect|were released|was released|publicly accessible|unauthori[sz]ed export|divulgation de|breached|leak(?:ed|s)?|compromised|accessed|disclosed|revealed|exfiltration|theft of|download of|viewed|exposed|exposure|stolen|stole|taken|copied|shared|downloaded|published|affected|involved|impacted|intercepted|obtained|read|retrieved|unauthori[sz]ed access|gained access|able to access|had access to|access to your|made public|rendu\w* (?:public|publiqu|visible)\w*)\b/;
const unconfirmed =
  /\b(?:not (?:\w+ ){0,3}enough to (?:tell|say|know|determine|establish)|(?:ne )?(?:sait|savons) pas|not sure|don t know|aucune conclusion|no conclusion|(?:determin|verif|check|etabli|savoir|assess|confirm|investigat|examin|review|verifient)\w* (?:encore |still )?(?:if|whether|si)|aucun\w* (?:preuve|indication|indice|trace)|pas de (?:preuve|trace|confirmation)|no (?:evidence|proof|sign|indication|confirmation)|(?:cannot|can t|unable to|not able to|could not) confirm|pas (?:en mesure de )?confirmer|ignorons|ne savons pas|incertain\w*|pas de certitude|indetermine\w*|impossible de confirmer|(?:does not|doesn t|did not|didn t) (?:say|specify|clarify|state) whether|no indication|no reason to believe|yet to confirm|still investigating whether|we do not know|unable to determine|reste ouverte|remains unresolved|unknown|inconnu\w*|reste a (?:verifier|confirmer)|unclear|not confirmed|non confirme\w*|non etabli\w*|ne permet\w* pas (?:de |d )(?:trancher|savoir|determiner|preciser)|ne permet (?:pas )?d (?:affirmer|etablir|indiquer|conclure)|nothing (?:to )?(?:suggest|indicate)s?|(?:has|have) not (?:yet )?(?:determined|established))\b/;
const advice =
  /\b(?:consider (?:re)?(?:setting|changing)|par precaution|(?:change|changer|modifiez|modifier|verifiez|renouvelez|renouveler|reinitialisez|reinitialiser|changez|surveillez|update|reset|rotate|check|monitor|replace) (?:tous |all )?(?:votre|vos|le|les|la|your|the)|as a precaution|revoke your|recommend\w*|recommand\w*|conseillons|do not share|never share|avoid sharing|ne communiquez|ne partagez|contactez nous|contact us|will never|vous invitons|(?:saisir|saisissez|renseignez|communiquez|confirmez|entrez|enter|provide|confirm|submit|type) (?:your|votre|vos))\b/;
const uncertainty =
  /\b(?:peut etre|se peut|serai\w*|vraisemblablement|doute\w* (?:sur|subsiste\w*|persiste\w*|demeure\w*|plane\w*)|sans certitude|pourrai\w*|aurai\w*|susceptible\w*|eventuel\w*|ont pu|a pu|peuvent|potentiel\w*|possib\w*|n excluons pas|ne (?:peut|saurait)(?: \w+){0,3} etre exclu\w*|(?:pas|plus) en mesure d (?:exclure|ecarter)|pas exclu|pas ecarte\w*|ne pouvons exclure|risque de|probabl\w*|peut avoir|auraient|semble\w*|may|might|potentially|could|potential\w*|suspect\w*|likely|cannot be (?:ruled out|excluded)|cannot rule out|can t rule out|can t exclude|cannot exclude|not ruled out|perhaps|if|si)\b/;
const protectedTerms =
  /\b(?:non (?:extrait|copie|transmis|envoye)\w*|escaped|(?:a|ont) echappe|stayed out of|exclude|excludes|unaffected|uncompromised|unexposed|untouched|unimpacted|spared|unharmed|hidden|masque\w*|truncated|redacted|(?:est|sont|reste\w*|demeure\w*) (?:bien |toujours |parfaitement )?en (?:securite|surete)|(?:remain\w*|stay\w*|is|are|were|was) (?:fully )?(?:safe|secure)|excluded|(?<!\b(?:d|l|comptes?|votre|vos|livrets?|en) )epargne\w*|hors (?:de |du )?perimetre|exclu(?:s|e|es)?|intact\w*|a l abri|a l ecart|a l abri|(?:remain\w*|stay\w*|are|were) (?:fully )?(?:protected|private|confidential)|outside (?:the )?scope|(?:est |sont )?(?:reste|demeure)\w* confidentiel\w*|(?:rest\w*|demeur\w*|sont|est) (?:bien )?protege\w*)\b/;
const denial =
  /\b(?:n (?:ont|a|avaient|avait|est|etaient|etait|auraient|aurait|ait|aient|apparai\w*|etant|incluai\w*|inclu\w*|y)|ne (?:sont|seraient|seront|figurent|font|contient|concerne|comprend|touche|s agi\w*|faisaient|figure|figurai\w*|contenai\w*|comport\w*|sembl\w*|fait)) (?:\w+ ){0,3}(?:pas|jamais|nullement|aucun\w*)\b|\b(?:pas de|aucun\w*|jamais|non|sans|pas d|nullement|not|never|no|weren t|wasn t|didn t|haven t|hasn t|hadn t|isn t|aren t|neither|none|except|sauf|pas (?:du tout )?(?:impacte|touche|concerne|affecte|compromis|vole|expose|derobe)\w*|excluding|hormis|excepte\w*)\b/;
// Distinguish exposure predicates from the property of being public by design.
// For broad verbs such as "received", require an unauthorized audience.
const disclosure =
  /\b(?:(?:ete|ete aussi|avons|a|ont|seraient|etre|sont|est) (?:communique[es]*|extrait[es]*)|extraction (?:frauduleuse|illegitime|non autorisee)|(?:a|ont|ete|etre|aurait|avons|pu) (?:lu[es]*)|(?:a|ont) (?:peut etre )?lu[es]*|(?:have|had|has) seen|captured|(?:at no point|never) .{0,80}access)\b/;
const disclosureContext =
  /\b(?:sans (?:accord|authentification|controle|protection|autorisation|consentement|authentification|controle|protection|permission|connexion|identification)|without (?:consent|permission|authorization|authorisation)|(?:wrong|unintended|unauthori[sz]ed) (?:address|party|household|recipient|person|customer)|mauvais(?:e)? (?:destinataire|adresse|client)|par erreur|by mistake|accidental\w*|par inadvertance|a (?:tous|d autres|un autre|un homonyme|des tiers|n importe qui)|(?:to|let|allowed|allowing|enabled) (?:anyone|everyone|any|other|strangers|all)|permis a|public (?:site|dashboard|page)|another (?:policy ?holder|household|customer|client|patient|member|user|person|company)|printing error)\b/;
const visibility =
  /\b(?:sent|received|joint[es]*|showed|shown|see|seen|view|viewable|voir|apercevoir|readable|displayed|envoye\w*|affiche\w*|visible\w*|accessible\w*|publics?|publiques?|consultable\w*)\b/;
const possibilityOfExposure =
  /\b(?:ne (?:peut|pouvons|pouvait) (?:pas )?(?:exclure|ecarter)|ne plus etre confidentiel\w*|doute\w* (?:sur|subsiste\w*))\b/;
const explicitScopeDenial =
  /\b(?:ecarte\w* (?:toute? |une |la |le )?(?:fuite|exposition|acces|compromission)|(?:can|able to) (?:now )?rule out|ruled out|(?:outside|out of) (?:the )?scope|at no (?:point|time)|a aucun moment|(?:did not|didn t|does not|doesn t|never) (?:extend|reach\w*|spread)|ne s (?:est|etend\w*) pas|(?:was|were) (?:empty|blank)|(?:etait|etaient) (?:vides?|non renseigne\w*))\b/;
const safeguard =
  /\b(?:n (?:a|ont|avait|avaient|etait|etaient|est)|ne (?:sont|seront)|was|were) (?:pas|not) (?:ete )?(?:chiffr\w*|protege\w*|encrypted|protected) (?:and|et) /g;
const notExcluded =
  /\b(?:(?:pas|plus) en mesure d (?:exclure|ecarter)|n excluons pas|ne (?:peut|saurait)(?: \w+){0,3} etre exclu\w*|pas exclu|pas ecarte\w*|ne pouvons exclure|cannot be ruled out|cannot rule out|can t rule out|can t exclude|cannot exclude|not ruled out)\b/;
const notImpossible =
  /\b(?:pas (?:du tout )?(?:impossible|improbable|invraisemblable)|not (?:impossible|unlikely|inconceivable))\b/;
// "It is not accurate that X was not exposed" asserts exposure. Without the
// inner negation the same frame rejects the claim that follows.
const falseClaim =
  /\b(?:(?:n est pas|n etait pas|serait) (?:exact|vrai|correct|inexact|faux|errone)|(?:est|etait) (?:inexact|faux|errone)|(?:isn|wasn) t (?:true|accurate|correct|the case)|(?:is|was|would be|be) (?:not (?:true|accurate|correct|the case)|wrong|untrue|inaccurate|incorrect|false)) (?:de (?:dire|penser|croire|pretendre)|d affirmer|to (?:say|claim|think|suggest|believe))? ?(?:que|qu|that)\b/;
const emphasis =
  /\b(?:sans (?:aucun |nul )?doute|(?:il n y a )?aucun doute|nul doute|(?:there is |there s )?no doubt|without (?:a |any )?doubt|undoubtedly|sans changement|sans motif\w*(?: legitime)?|(?:ce )?qui n aurait jamais du(?: arriver| etre| se produire)?|(?:which |this )?should never have happened|(?:not only|non seulement|pas seulement))\b(?: (?:que|qu|that))?/g;
// "The records were left visible for two days" needs no verb of theft.
const leftOpen =
  /\b(?:(?:laisse\w*|reste\w*|restai\w*|demeure\w*|left|remained|stayed) (?:\w+ )?(?:accessible|visible|consultable|public|readable|exposed|open|viewable)\w*|(?:accessible|visible|consultable)s? (?:publiquement|en ligne|par tous|sur internet)|publicly (?:visible|viewable))\b/;
const ellipticPossibility = /\b(?:a|ont) (?:egalement |aussi )?pu l etre\b/;
const onlyThese =
  /^(?:seule?s?|only) .{1,100}?\b(?:ont|a|sont|est|was|were|have been|has been)\b(?! (?:not|pas|jamais))|\b(?:held|contained|contenait|showed) .{1,80} only$/;
const cleft =
  /^(?:ce (?:n est|n etait|ne sont|n etaient) pas|it (?:is|was) not|it (?:isn|wasn) t)\b/;
const misdirected =
  /\b(?:(?:envoye|adresse|transmis|communique|expedie|email|mail|sent|post|deliver|forward)\w*)\b.{0,90}\b(?:(?:wrong|unintended|incorrect|unauthori[sz]ed|unrelated) \w+|everybody|(?:mauvais|autre|autres|tiers) \w*|par erreur|by mistake|in error|accidentally)\b/;
const membership =
  /\b(?:includ\w*|contain\w*|collect\w*|store\w*|conserve\w*|heberge\w*|hosted|held|hold|stocke\w*|part of|figurait|figuraient|contenait|contenaient|faisait partie|faisaient partie|compren\w*|figure\w*|apparai\w*|appear\w*|fait partie|font partie|contient|dans le perimetre)\b/;
// A container verb asserts exposure only once the notice has described an event.
const container =
  /\b(?:il s agit|s agissait|contain(?:s|ed|ing)?|includ(?:e|es|ed|ing)|held|consist(?:s|ed) of|contenai(?:t|ent)|contient|contiennent|comport(?:e|ent|ait|aient|ant)|comprend|comprenait|comprenaient|comprennent|regroup\w*|listed|listing|listai\w*|show(?:ed|ing|n)|mention(?:ed|nai\w*|ne)|recens\w*|a savoir|namely|notamment|figur(?:e|ent|ait|aient)|(?:data|information|donnees|informations|elements|fields|champs) (?:is|are|was|were|en question|suivante?s?|sont|etaient|involved))\b/;
// Being "in the stolen file" states exposure without any verb of theft.
const inScope =
  /\b(?:(?:in|among|amongst|within|part of|dans|parmi|partie (?:de|du|des|d)|figur\w* (?:sur|a)) (?:the|this|these|that|those|les|la|le|l|ce|cet|cette|ces|ceux|celles)? ?(?:\w+ ){0,3}(?:files?|backups?|exports?|archives?|datasets?|databases?|documents|records|data|mailbox(?:es)?|leak|breach|incident|fichiers?|bases?|sauvegardes?|lots?|perimetre|extractions?|extraits?|donnees|informations|elements|fuite)|(?:en|y) (?:font|fait|faisaient|faisait) partie)\b/;
const affectedFile =
  /\b(?:(?:leaked|stolen|affected|compromised|exposed|impacted|exfiltrated|published) \w+|(?:derobe|vole|compromis|expose|concerne|affecte|exfiltre|publie|extrait|copie)\w*|(?:was|were|etait|etaient|figurai\w*) (?:in|among|part of|dans|parmi) (?:the|le|la|les|l) (?:files?|export|backup|fichiers?|base|sauvegarde))\b/;
// "Dates of birth are not." / "Votre téléphone ne l'est pas."
const background =
  /\b(?:vous nous (?:avez|aviez) (?:confie|communique|transmis|fourni)\w*|you (?:gave|provided|entrusted)|(?:we|nous) (?:\w+ )?(?:store|hold|collect|use|keep|process|need|conserv\w*|stock\w*|deten\w*|utilis\w*|collect\w*|demand\w*|gerons)|kept with|registered|associe\w* a votre|linked to your|necessaire\w*|required|enregistre\w* (?:sur|dans) votre)\b/;
const guidance =
  /\b(?:mefie\w*|raccroche\w*|surveille\w*|choisi(?:r|ssez)|pensez|evitez|hesitez|if you|si vous|si on|vous pouvez|you (?:can|should|may|will)|please|merci de|veuillez|contact\w*|appele[zr]|call|write to|enroll\w*|vous demand\w*|ask(?:s|ing)? (?:you|for)|consequences?|risques?|risks?|phishing|hameconnage|usurpation|identity theft|fraud\w*|conseiller|delegue|saisir|resilier|a l adresse|sent to you at|update|reset|reinitialis\w*|cliquez|click|log ?in to|connectez)\b/;
const strongDenial =
  /\b(?:ne|n) (?:\w+ ){0,3}?(?:pas|jamais|aucun\w*|nullement|ni)\b|\b(?:not|never|none|neither|nor|weren t|wasn t|didn t|hasn t|haven t|isn t|aren t|absents?|aucun\w*|pas)\b|\bni .{1,80}\bni\b/;
// Phishing often borrows a real breach to ask for the data itself. What a message
// requests from the reader is never evidence that it was exposed.
export const solicitation =
  /\b(?:(?:sign|log) ?in (?:\w+ ){0,5}with your|(?:repondez|repondre) (?:\w+ ){0,4}(?:en|avec)|(?:reply|respond) (?:\w+ ){0,5}with|en (?:nous )?(?:indiquant|communiquant|transmettant|fournissant)|(?:re )?enter (?:your|the)|reply with|respond with|send (?:us|me|back)|verify your|confirm your|provide (?:us|your)|submit your|log ?in now|sign in now|fill in your|validate your|(?:indique|saisisse|communique|renseigne|transmette|fournisse|confirme|valide|verifie|remplisse|envoye)z (?:nous )?(?:vos|votre|nom|numero|le|les)|(?:devez|merci de|veuillez|pour) (?:nous )?(?:indiquer|saisir|communiquer|renseigner|transmettre|fournir|confirmer|valider|remplir|envoyer|repondre) (?:vos|votre|le|les|avec))\b/;
const actor =
  /\b(?:attackers?|hackers?|intruders?|criminals?|thie(?:f|ves)|strangers?|attaquants?|pirates?|intrus|voleurs?|cambrioleurs?|cybercriminels?|malfaiteurs?|auteurs? de l attaque|inconnus?)\b/;
const ellipticDenial =
  /(?:\b(?:are|is|were|was|have|has|did) not|\b(?:aren|isn|weren|wasn|haven|hasn|didn) t|\bne (?:l )?(?:est|sont|etait|etaient|a|ont) (?:pas|nullement)(?: ete)?|\b(?:aucun\w*|ni) .{1,60} ne (?:l )?(?:est|sont|a|ont|a ete|ont ete)(?: ete)?)$/;
const wrongPerson =
  /\b(?:qui )?(?:n (?:en |y )?(?:avait|avaient|etait|etaient) (?:pas|aucunement) (?:le droit|autorise\w*|habilite\w*|le besoin)|(?:was|were) not (?:authori[sz]ed|allowed|entitled|supposed)(?: to)?)\b/g;
const likely =
  /\b(?:probabl\w*|(?:more than |quite |very )?likely|(?:may|might|could) (?:\w+ )?have|(?:a|ont) pu (?:etre|avoir))\b/;
const cannotGuarantee =
  /\b(?:ne (?:pouvons|peut|pouvez|sommes) (?:pas |plus )(?:en mesure de )?(?:affirmer|garantir|certifier|assurer|dire|promettre)|(?:cannot|can t|can no longer|unable to) (?:guarantee|assure|promise|be sure|say))\b/;
// Elliptic follow-up: "Your phone number may also have been."
const ellipsis =
  /\b(?:(?:may|might|could) (?:also |well )?(?:have been|be)(?: as well| too)?|pourrai\w* (?:aussi |egalement )?(?:l )?(?:etre|avoir ete)(?: aussi| egalement)?)$/;
// "No evidence of misuse", "not readable": usual notice wording that says nothing
// about exposure. Reading it as "not exposed" would clear stolen data.
const noEvidence =
  /\b(?:rien n (?:indique|laisse (?:penser|supposer)|suggere|montre)|nothing (?:to )?(?:indicates?|suggests?)|(?:(?:we|nous|il|there|there s)(?: \w+){0,4} )?(?:no|not (?:\w+ )?any|aucun\w*|pas d|pas de|pas (?:connaissance|constate|observe|detecte|identifie|releve) d\w*|not aware of(?: any)?)(?: \w+)? (?:evidence|proof|indications?|signs?|reason to believe|reports?|instances?|cas|preuves?|indices?|traces?|elements?|signes?|raison de (?:croire|penser)))\b(?: (?:that|que|qu|of|d|de|to suggest|suggesting|laissant penser|indiquant|at this (?:time|point)|a ce (?:stade|jour)))*/g;
const misused =
  /\b(?:(?:(?:has|have|had|was|were|is|are|be|been|being|ait|aient|a|ont|soit|soient|ete|etre) )+(?:actually |fraudulently |improperly |effectivement |frauduleusement )?(?:misused|abused|used|utilise\w*|exploite\w*|detourne\w*)|(?:any |une? |d |l )?(?:(?:actual|fraudulent|improper|attempted) )?(?:misuse|fraud|fraudulent use|utilisation|usage|exploitation)(?: (?:frauduleu\w+|abusi\w+|malveillante?|illicite|detournee?))?(?: (?:of|involving|de|d|des|du))?)\b(?: (?:fraudulently|improperly|maliciously|frauduleusement|de (?:maniere|facon) \w+|a des fins \w+|for (?:fraud|identity theft|\w+ purposes)))?/g;
const notMisused =
  /\b(?:(?:have|has|had|were|was) not (?:yet )?(?:been )?|(?:n (?:a|ont|avait|avaient) )(?:pas|jamais) (?:encore )?ete )(?:misused|abused|(?:fraudulently )?used|utilise\w*|exploite\w*|detourne\w*)\b(?: a des fins \w+| frauduleusement| fraudulently)?|\b(?:(?:and|et|is|are|was|were|ne sont|n est|n etaient|n etait|donc|therefore|thus|so|hence|ils|elles|they) )*(?:(?:not|pas|non|cannot be|can t be) (?:directly |directement |easily |facilement )?(?:readable|legible|lisibles?|exploitables?|usable|utilisables?|dechiffr\w+|decrypted|read in clear|(?:stockes? |conserves? |stored )?(?:en clair|in (?:clear|plain) ?text))|unreadable|illisibles?|inexploitables?)\b/g;
const observed =
  /\b(?:n (?:a|ont) (?:a ce (?:jour|stade) )?ete (?:constate|observe|signale|detecte|releve|identifie)\w*|(?:has|have) been (?:reported|detected|observed|identified))\b/g;
function withoutMisuse(s: string) {
  let out = s.replace(notMisused, " ");
  const claimless = out.replace(noEvidence, " ");
  if (claimless !== out && claimless.replace(misused, " ") !== claimless)
    out = claimless.replace(misused, " ").replace(observed, " ");
  else
    out = out.replace(
      /\b(?:aucun\w*|no) (?:known |fraudulent )?(?:misuse|usage|utilisation|exploitation|use)(?: (?:frauduleu\w+|abusi\w+|malveillante?|illicite))?(?: (?:of|de|d|des|du))?\b/g,
      " ",
    );
  return out === s ? s : out.replace(/ +/g, " ").trim();
}
type Verdict = [Status, string];
function classify(
  input: string,
  question: boolean,
  inBreach: boolean,
): Verdict {
  input = withoutAside(input);
  const rest = withoutMisuse(input);
  if (rest === input) return judge(input, question, inBreach);
  const verdict = judge(rest, question, inBreach);
  return /^(?:context|scope-list|mention|protected)/.test(verdict[1])
    ? [unknown, "misuse-only"]
    : verdict;
}
// Asides that hold a negation without clearing anything: "which was not
// encrypted", "no other data was affected", "because our server was not secured".
const aside =
  /\b(?:which|that|qui) (?:was|were|is|are|n etait|n etaient|n est|ne sont) (?:not|pas) (?:\w+ )?(?:encrypted|hashed|protected|masked|chiffre\w*|hache\w*|protege\w*|crypte\w*|masque\w*)\b|\b(?:ce n est pas|this is not|it is not) (?:une?|an?) (?:erreur|blague|arnaque|exercice|mistake|joke|scam|drill)\b|\b(?:and |et |but |mais )?(?:no other|aucune? autre) (?:\w+ ){1,8}?(?:was|were|has|have|n a|n ont|n est) .{0,60}$|\b(?:because|since|as|car|parce qu\w*|puisqu\w*) (?:our|the|its|notre|nos|le|la|les|un|une) .{1,60}?\b(?:not|pas) .{0,30}?\b(?:secured?|protected|patched|updated|configured|securise\w*|protege\w*|configure\w*|a jour)\b/g;
function withoutAside(s: string) {
  const rest = s.replace(aside, " ").replace(/ +/g, " ").trim();
  return rest !== s && affirmative.test(rest) && !denies(rest) ? rest : s;
}
// "Unauthorized", "without consent" contain a negation but deny nothing.
const denies = (s: string) =>
  denial.test(
    s
      .replace(
        /\bsans (?:les? |nos |vos )?autres? (?:champs?|donnees?|informations?)\b/g,
        "",
      )
      .replace(
        /\b(?:sans (?:accord|autorisation|consentement|authentification|controle|protection|permission|connexion|certitude|identification)|non autorise\w*|non securise\w*|not only|non seulement)\b/g,
        "",
      ),
  );
function judge(input: string, question: boolean, inBreach: boolean): Verdict {
  // Negating a safeguard does not negate a later theft.
  let s = input
    .replace(
      /\b(?:as a precaution|par (?:mesure de )?precaution) (?=we|nous|je|i )/g,
      "",
    )
    .replace(safeguard, " ")
    .replace(emphasis, " ")
    .replace(
      /^.{0,80}?\b(?:ce n (?:est|etait) pas (?:exact|vrai|correct)|(?:this|that|it) (?:is|was) (?:not (?:accurate|true|correct)|wrong|incorrect)) (?=(?:votre|vos|your|the|les?|la) )/,
      "",
    )
    .replace(
      /\b(?:an? |un |une )?(?:unknown|inconnue?) (?:person|party|third|individual|actor|user|personne|tiers)\b/g,
      " intruder ",
    )
    .replace(/\bpar (?:un |des )inconnus?\b/g, " par intrus ")
    .replace(wrongPerson, " sans autorisation ")
    .replace(
      /^ *(?:but|mais|and|et|however|cependant|toutefois|en revanche|par contre|though) /,
      "",
    )
    .trim();
  if (!s || question) return [unknown, "question"];
  if (solicitation.test(s) && !/\b(?:never|jamais)\b/.test(s))
    return [unknown, "requested"];
  if (
    onlyThese.test(s) &&
    !/\bni\b/.test(s) &&
    (affirmative.test(s) || membership.test(s))
  )
    return [confirmed, "only"];
  const frame = falseClaim.exec(s);
  if (frame) {
    const rest = s.slice(frame.index + frame[0].length);
    // "It is wrong to say that nothing leaked: your email did."
    if (/^ ?(?:rien|nothing|aucune donnee|no data)\b/.test(rest))
      return denial.test(frame[0]) ||
        /isn t|wasn t/.test(frame[0]) ||
        /inexact|faux|errone|wrong|untrue|false/.test(frame[0])
        ? [confirmed, "double-negation"]
        : [excluded, "denied-claim"];
    if (/^ ?(?:there (?:is|was) )?no (?:chance|risk|possibility)\b/.test(rest))
      return [possible, "not-impossible"];
    const inner = classify(rest, false, inBreach)[0];
    if (
      /\b(?:serait|n est pas|n etait pas) (?:inexact|faux|errone)\b/.test(
        frame[0],
      )
    ) {
      if (!/^serait/.test(frame[0])) return [inner, "double-negation"];
    }
    if (inner === excluded) return [confirmed, "double-negation"];
    if (inner === confirmed) return [excluded, "denied-claim"];
    return [inner, "claim"];
  }
  if (notImpossible.test(s)) return [possible, "not-impossible"];
  const doubt = cannotGuarantee.exec(s);
  if (doubt && denial.test(s.slice(doubt.index + doubt[0].length)))
    return [possible, "not-guaranteed"];
  if (cannotGuarantee.test(s) && protectedTerms.test(s))
    return [possible, "not-guaranteed"];
  if (/\bsi .{1,80}\b(?:a|ont) pu etre\b/.test(s))
    return [possible, "uncertainty"];
  if (unconfirmed.test(s) && likely.test(s)) return [possible, "uncertainty"];
  if (unconfirmed.test(s)) return [unknown, "unconfirmed"];
  if (/^not all\b/.test(s)) return [unknown, "partial-scope"];
  if (
    possibilityOfExposure.test(s) ||
    /\b(?:unable to|not able to|could not|cannot|can t) (?:yet )?rule out\b/.test(
      s,
    )
  )
    return [possible, "not-ruled-out"];
  // "Apart from your email, nothing was taken": the exception was taken.
  if (
    /^(?:sauf|hormis|excepte|a l exception d\w*|en dehors d\w*|a part|mis a part|except(?: for)?|apart from|other than|aside from|with the exception of)\b.{1,120}?\b(?:aucun\w*|rien|no (?:other )?(?:data|information|details|personal)|nothing|none)\b/.test(
      s,
    ) &&
    affirmative.test(s)
  )
    return [confirmed, "exception"];
  if (cleft.test(s) && !affirmative.test(s)) return [excluded, "contrast"];
  if (explicitScopeDenial.test(s) && !uncertainty.test(s))
    return [excluded, "scope-denial"];
  if (s.split(" ").length < 9 && (inBreach || !guidance.test(s))) {
    // Two-column tables flattened to "Password: no".
    if (/ (?:yes|oui)$/.test(s)) return [confirmed, "table"];
    if (/ (?:no|non)$/.test(s)) return [excluded, "table"];
  }
  if (ellipticPossibility.test(s)) return [possible, "uncertainty"];
  const event =
    affirmative.test(s) ||
    leftOpen.test(s) ||
    disclosure.test(s) ||
    misdirected.test(s) ||
    (visibility.test(s) &&
      (disclosureContext.test(s) ||
        uncertainty.test(s) ||
        /\brendu\w*\b/.test(s)));
  if (notExcluded.test(s)) return [possible, "not-ruled-out"];
  if (inBreach && ellipticDenial.test(s)) return [excluded, "contrast"];
  if (
    inBreach &&
    /^(?:aucun\w*|no|none of) /.test(s) &&
    !uncertainty.test(s) &&
    !advice.test(s)
  )
    return [excluded, "denial"];
  if (
    inScope.test(s) &&
    (inBreach || affectedFile.test(s) || uncertainty.test(s)) &&
    !advice.test(s)
  ) {
    if (denies(s)) return [excluded, "out-of-scope"];
    return uncertainty.test(s)
      ? [possible, "in-scope"]
      : [confirmed, "in-scope"];
  }
  if (advice.test(s) && !event) return [unknown, "advice"];
  if (/\bni [a-z0-9 ]{1,100} ni\b/.test(s) && event)
    return [excluded, "neither-nor"];
  if (
    /\bnot (?:protected|safe|secure)|pas (?:ete )?(?:protege|securise)\w*\b/.test(
      s,
    ) &&
    !event
  )
    return [unknown, "missing-safeguard"];
  if (protectedTerms.test(s) && !uncertainty.test(s) && !denial.test(s))
    return [excluded, "protected"];
  if (
    /^(?:sauf|a l exception|a l exclusion|except|excluding|hormis|excepte\w*|hors perimetre|non concerne\w*|pas les|pas de|not |no |excluded )\b/.test(
      s,
    ) &&
    !advice.test(s)
  )
    return [excluded, "exception"];
  if (denies(s) && (event || membership.test(s))) return [excluded, "denial"];
  if (advice.test(s) && !/(?:were|been|ete|ont|sont|was|are|avons) /.test(s))
    return [unknown, "advice"];
  if (/\bcould (?:see|view|access)\b/.test(s) && disclosureContext.test(s))
    return [confirmed, "access"];
  if (
    uncertainty.test(s) &&
    (event ||
      /\b(?:include\w*|contenir|comprendre|breach|implique\w*)\b/.test(s))
  )
    return [possible, "uncertainty"];
  if (event) return [confirmed, "event"];
  if (inBreach && actor.test(s) && !denial.test(s))
    return [uncertainty.test(s) ? possible : confirmed, "actor"];
  if (inBreach && ellipsis.test(s)) return [possible, "uncertainty"];
  if (
    inBreach &&
    container.test(s) &&
    !strongDenial.test(s) &&
    !denial.test(s) &&
    !guidance.test(s)
  )
    return uncertainty.test(s)
      ? [possible, "scope-list"]
      : [confirmed, "scope-list"];
  if (/ si$/.test(s) && inBreach) return [confirmed, "contrast"];
  // Final resort inside a notice that does report a breach. The reader is asked
  // to check these: the notice lists the data without saying what happened to it.
  if (inBreach && !background.test(s) && !guidance.test(s)) {
    if (strongDenial.test(s)) return [excluded, "context-denial"];
    if (uncertainty.test(s)) return [possible, "context"];
    return [confirmed, "context"];
  }
  return [unknown, "mention"];
}

function explanation(status: Status, s: string) {
  const [fr, en] = explanations[status];
  if (status !== confirmed && status !== possible) return [fr, en];
  if (/\b(?:exfiltr\w*|derobe\w*|stolen|vole\w*)\b/.test(s))
    return [
      fr + " Mention de vol ou d’exfiltration.",
      en + " Theft or exfiltration mentioned.",
    ];
  if (/\b(?:consulte\w*|viewed|acces|accessed)\b/.test(s))
    return [
      fr + " Une consultation ne prouve pas une extraction.",
      en + " Access alone does not establish extraction.",
    ];
  return [fr, en];
}

// Do not split lists joined by commas or “and” unless there are separate statements.
function split(raw: string): string[] {
  const parts = raw.split(
    /(?:[,;]\s*|\s+)(?=(?:mais|sauf|hormis|except(?:e|é|ing)?|excluding|whereas|while|however|but|pourtant|cependant|en revanche|contrairement|bien que|although|though|quoique|à l.exception|à l.exclusion|tandis que)\b)/iu,
  );
  return parts.flatMap((part) => {
    if (/;/.test(part)) {
      // Keep "A; B" lists whole, but isolate a clause that denies or exonerates.
      const clauses = part.split(/;\s*/u);
      const flags = clauses.map((c) => {
        const n = normalize(c);
        return denial.test(n) || protectedTerms.test(n) || background.test(n);
      });
      if (
        clauses.length < 6 &&
        clauses.every((c) => mentions(normalize(c)).length) &&
        flags.includes(true) &&
        flags.includes(false)
      )
        return clauses.flatMap((c) => split(c));
    }
    const pieces = part.split(/(?:[,;]\s*|\s+(?:and|et)\s+)/iu);
    const groups: string[] = [];
    let last = 0,
      start = 0,
      predicate = false;
    for (const piece of pieces) {
      const at = part.indexOf(piece, last);
      const clean = normalize(piece).replace(
        /^(?:as a precaution|par (?:mesure de )?precaution) (?:we|nous)\b/,
        "",
      );
      if (
        affirmative.test(clean) ||
        / (?:non|not)$/.test(clean) ||
        / only$/.test(clean) ||
        disclosure.test(clean) ||
        explicitScopeDenial.test(clean) ||
        protectedTerms.test(clean) ||
        advice.test(clean) ||
        denial.test(clean)
      ) {
        // "Il n'est pas exclu que A et B aient été consultés" is one claim.
        const governed =
          notExcluded.test(normalize(part.slice(start, at))) &&
          /\b(?:aient|ait|soient|soit)\b/.test(clean) &&
          !denial.test(clean);
        if (predicate && !governed && mentions(clean).length) {
          groups.push(part.slice(start, at));
          start = at;
        }
        predicate = true;
      }
      last = at + piece.length;
    }
    groups.push(part.slice(start));
    return groups;
  });
}
// Map the folded tokens back to UTF-16 offsets when long passages need cropping.
function originalOffsets(raw: string) {
  const positions: number[] = [];
  let pos = 0,
    space = false;
  for (const char of raw) {
    for (const out of char
      .normalize("NFKD")
      .toLowerCase()
      .replace(/\p{M}/gu, "")
      .replace(/œ/g, "oe")) {
      if (!/[a-z0-9]/.test(out)) {
        space = true;
        continue;
      }
      if (space && positions.length) positions.push(pos);
      space = false;
      positions.push(pos);
    }
    pos += char.length;
  }
  return positions;
}
const max = 30000;
// Text extracted from PDFs and e-mails is often hard wrapped. Rejoin a line only
// when the next one clearly continues it, so that real lists stay separate.
function unwrap(text: string) {
  // Dotted leaders: "SSN.......NO" several times on one line.
  text = text.replace(
    /([\p{L})])\s*\.{3,}\s*(yes|no|oui|non)\b[ \t]*/giu,
    "$1: $2\n",
  );
  // Delimited tables keep one record per line.
  if ((text.match(/^[^\n;\t]{2,40}[;\t][^\n;\t]{1,30}$/gm) ?? []).length > 2)
    return text;
  return text
    .replace(/\u00ad/g, "")
    .replace(
      /(?<!\p{L})(\p{L}{1,40})-[ \t]*\r?\n[ \t]*(?=\p{Ll})/gu,
      (_, left: string) =>
        /^(?:e|peut|vous|nous|celui|celle|ceux|celles|mot|porte|sous|non)$/iu.test(
          left,
        )
          ? left + "-"
          : left,
    )
    .replace(
      /([\p{L}\p{N},’'()])[ \t]*\r?\n[ \t]*(?=\p{Ll}[\p{L}’']*(?:[ \t]|[.:,;]|\r?\n))/gu,
      "$1 ",
    );
}
// An event in the notice gives meaning to a later "the files contained…".
const breachEvent =
  /\b(?:(?:acces|access|accede\w*|accessed|intrusion|exfiltr\w*|derobe\w*|vol|vole\w*|stolen|theft|breach\w*|leak\w*|fuite|violation|cyberattaque|cyberattack|ransomware|rancongiciel|attaque|attack\w*|pirat\w*|hack\w*|compromi\w*|expos\w*|divulg\w*|incident|unauthori[sz]ed|malveillant\w*|copied|copie\w*|downloaded))\b/;
const reported =
  /\b(?:librement (?:consultable|accessible)\w*|(?:mauvaise|wrong) (?:liste|adresse|property|list|household|patient)|(?:another|autre) (?:patient|customer|client|household|salarie|employee|assure)|mistakenly (?:shared|sent|posted)|surfaced online|bad actor|aspire\w* par|permis a (?:un|d|des)|defaut de cloisonnement|proposes a la vente|pirate|perdue?s?|data (?:breach|leak|incident)|violation de donnees|fuite de donnees|(?:security|privacy|cyber) ?incident|incident de (?:securite|livraison)|breach of security|cyberattaque|cyberattack|rancongiciel|ransomware|exfiltr\w*|derobe\w*|(?:ete|a|ont) vole\w*|stolen|vol d|leaked|fuite|hacked|pirate\w*|intru(?:s|der|sion)\w*|attaque|attack\w*|skimm(?:er|ed)|mis\w* en vente|for sale|script malveillant|unauthori[sz]ed|non autorise\w*|sans motif|sans autorisation|consulte\w* sans|acces (?:illegitime|illicite)|by mistake|par erreur|mauvais destinataire|wrong (?:company|person|recipient|address)|misconfigured|made public|went missing|perte d|lost|dumped|(?:indexed|opened) by|extrait\w*|(?:was|were|been) (?:accessed|copied|taken|exposed|published|disclosed|downloaded))\b/;
const restated =
  /\b(?:(?:our|the) (?:\w+ )?(?:notice|letter|message|email|statement) (?:of|dated|sent) .{1,30}(?:stated|said|told|indicated|reported)|(?:nous|on) (?:vous )?(?:avions|disait|disions|annoncait|annoncions|indiquions) .{0,20}(?:indique\w*|alerte\w*|que|qu|sur|informe\w*))\b/;
const prior =
  /\b(?:initialement|au depart|premiere (?:analyse|estimation|evaluation)|(?:initial|first|preliminary) (?:analysis|assessment|review|findings)|dans un premier temps|(?:dans )?(?:notre|un) (?:premier|precedent) (?:message|courrier|communique|avis)|pensions|avions (?:indique|annonce|pense|cru|informe)|avait ete (?:annonce|indique)|initially|at first|originally|we first|(?:our|an) (?:first|earlier|previous|initial|original) (?:notice|message|letter|statement|email|assessment)|had (?:believed|thought|said|told|reported)|previously (?:said|told|reported|stated|believed|indicated))\b/;
const update =
  /\b(?:etabli\w* le contraire|annule et remplace|finalement|(?:final|completed) (?:review|report|analysis)|apres (?:verification|enquete|analyse|investigation|examen)|(?:l |notre |cette )?(?:enquete|investigation|analyse|expertise)\w* (?:a|ont|est|sont|has|have|now|montre|confirme|etabli)\w*|depuis (?:etabli|confirme|montre)|il s avere|desormais (?:etabli|confirme|en mesure)|en realite|rectificatif|correctif|correction|mise a jour|contrairement a ce que|(?:we|investigators) (?:have )?(?:now|since) \w+|has (?:now|since) \w+|(?:further|subsequent|forensic|completed) (?:review|analysis|investigation)|turns out|in fact|contrary to|correcting|update|updated|(?:nous )?savons (?:aujourd hui|maintenant|desormais)|(?:aujourd hui|now) (?:confirm\w*|know\w*))\b/;
const pronoun =
  /\b(?:ils|elles|celui ci|celle ci|ceux ci|celles ci|ces dernier\w*|(?:le|la|les) votres?|ces (?:donnees|informations|elements)|(?:they|these|it|this (?:data|information)|the latter) (?:were|was|are|is|have|has|had|did|do|could|may|might|remain\w*))\b/;
const incidentMarker =
  /(?:^([1-9]) (?:incident|violation|breach|event|evenement|fuite)\b)|\b(?:(?:incident|violation|breach|event|evenement) (?:n |no |numero |number )?([1-9]|[a-c]\b|un|deux|trois|one|two|three)\b|(premier|premiere|first|1er) (?:incident|violation|breach|event|evenement|attaque|attack)|((?:second|seconde|deuxieme|troisieme|third|autre|nouvel|nouvelle|separate|another|later|distinct|distincte|unrelated)) (?:\w+ )?(?:incident|violation|breach|event|evenement|attaque|attack|fuite)|(?:incident|violation|fuite) (distinct|distincte|separe|separee))/;
const month =
  "(?:janvier|février|fevrier|mars|avril|mai|juin|juillet|août|aout|septembre|octobre|novembre|décembre|decembre|january|february|march|april|may|june|july|august|september|october|november|december)";
const datePattern = new RegExp(
  "\\b(?:(?:\\d{1,2}(?:er|st|nd|rd|th)?\\s+)?" +
    month +
    "(?:\\s+\\d{1,2}(?:st|nd|rd|th)?)?,?\\s+20\\d{2}|\\d{1,2}(?:er)?\\s+" +
    month +
    "|" +
    month +
    "\\s+\\d{1,2}(?:st|nd|rd|th)?\\b|20\\d{2}-\\d{2}-\\d{2}|\\d{1,2}[/.]\\d{1,2}[/.]20\\d{2})",
  "iu",
);
type Claim = {
  id: string;
  group: number;
  status: Status;
  rule: string;
  evidence: string;
  reason: string;
  reasonEn: string;
  incident: string;
  epoch: "prior" | "plain" | "update";
  date?: string;
};
// Telling someone that exposed data is safe is the worst possible mistake. An
// exclusion therefore needs one plain denial; anything twisted is left open.
const twisted =
  /\b(?:possib\w*|pourrai\w*|aurai\w*|may|might|could|pas sur\w*|not sure|sans que|certitude|nul ne|(?:wrong|incorrect|untrue|false|faux|inexact|errone) (?:to|de|that|que)|pretendre|semble\w*|a priori|en principe|should|devrai\w*|normalement|(?:not|pas|jamais|never|aucun\w*|no) .{0,60}\b(?:not|jamais|never|sans|without|un(?:affected|touched|copied)|rien|nothing))\b/;
function cautious(verdict: Verdict, s: string): Verdict {
  const [status, rule] = verdict;
  if (status !== excluded) return verdict;
  const plain = s.replace(
    /\bsans autorisation\b|\b(?:car|parce que|puisque|because|since|as) (?:nous|we|it|they|elles?|ils?|les?|la) .*|\b(?:n est pas|ne sont pas|is not|are not) (?:stock|conserv|stored|kept)\w*\b|\b(?:qui )?(?:never had|do not store|don t (?:store|hold|have)|ne (?:les |la |le )?(?:stockons|conservons|collectons|detenons) (?:pas|jamais))\b/g,
    " ",
  );
  return rule === "context-denial" ||
    ((rule === "denial" || rule === "contrast" || rule === "out-of-scope") &&
      twisted.test(plain) &&
      !/\b(?:ni|neither|nor)\b/.test(plain))
    ? [unknown, "unsure-denial"]
    : verdict;
}
/** Resolve all claims about one category in one incident. */
function resolve(claims: Claim[]): Claim {
  const asserted = claims.filter((c) => c.status !== unknown);
  if (!asserted.length) return claims[0];
  // A stated correction prevails over what it corrects.
  const last = asserted.map((c) => c.epoch).lastIndexOf("update");
  let live =
    last > 0 &&
    asserted.slice(0, last).some((c) => c.status !== asserted[last].status)
      ? asserted.slice(last)
      : asserted;
  const settled = live.filter((c) => c.epoch !== "prior");
  if (settled.length) live = settled;
  const no = live.find((c) => c.status === excluded);
  const yes = live.find((c) => c.status !== excluded);
  if (no && yes) {
    const [a, b] = live.indexOf(no) < live.indexOf(yes) ? [no, yes] : [yes, no];
    return {
      ...a,
      status: conflict,
      rule: "contradiction",
      evidence: a.evidence + " […] " + b.evidence,
      reason: explanations[conflict][0],
      reasonEn: explanations[conflict][1],
    };
  }
  const winner =
    live.find((c) => c.status === confirmed) ?? live[live.length - 1];
  // An early all-clear, in a notice written to correct it, proves nothing.
  if (winner.status === excluded && live.every((c) => c.epoch === "prior"))
    return {
      ...winner,
      status: unknown,
      rule: "outdated-denial",
      reason: explanations[unknown][0],
      reasonEn: explanations[unknown][1],
    };
  return live.length < asserted.length
    ? {
        ...winner,
        rule: "superseded-" + winner.rule,
        reason: winner.reason + " Une information antérieure a été corrigée.",
        reasonEn: winner.reasonEn + " An earlier statement was corrected.",
      }
    : winner;
}
const severity: Status[] = [confirmed, conflict, possible, excluded, unknown];
export function analyze(text: string): Finding[] {
  const claims: Claim[] = [];
  let heading = "",
    incident = "0",
    incidents = 0,
    incidentDate: string | undefined,
    inBreach = false,
    announced = false,
    previous: Claim[] = [];
  const lines = unwrap(
    // Long runs of blanks would make the splitting patterns quadratic.
    text.slice(0, max).replace(/[^\S\r\n]{2,}/g, " "),
  ).split(/(?<=[.!?])(?:\s+|(?=[A-Z]))|[\r\n]+/u);
  // An avowed event anywhere in the notice frames the lists around it.
  inBreach = lines.some((line) => {
    const n = normalize(line).replace(emphasis, " ");
    return (
      reported.test(n) &&
      !denies(n) &&
      !uncertainty.test(n) &&
      !unconfirmed.test(n) &&
      !guidance.test(n) &&
      !advice.test(n)
    );
  });
  // The input field enforces the same upper bound. Only short evidence is kept.
  for (const line of lines) {
    const raw = line.trim();
    if (!raw) continue;
    const whole = normalize(raw);
    const marker = incidentMarker.exec(whole);
    // "L'incident a touché…" is a verb; "Incident A" is a label.
    if (
      marker &&
      (!/^[a-c]$/.test(marker.slice(1).find(Boolean)!) ||
        (/\b(?:incident|violation|breach|event|événement)\s+(?:n°\s*)?[A-C]\b/iu.test(
          raw,
        ) &&
          /\s[A-C]\b/.test(raw)))
    ) {
      const key = marker.slice(1).find(Boolean)!;
      const next =
        /^(?:autre|nouve|separate|another|later|distinct|unrelated|separe)/.test(
          key,
        )
          ? "n" + ++incidents
          : ({
              un: "1",
              one: "1",
              a: "1",
              premier: "1",
              premiere: "1",
              first: "1",
              "1er": "1",
              deux: "2",
              two: "2",
              b: "2",
              second: "2",
              seconde: "2",
              deuxieme: "2",
              trois: "3",
              three: "3",
              c: "3",
              troisieme: "3",
              third: "3",
            }[key] ?? key);
      if (next !== incident) {
        incident = next;
        incidentDate = undefined;
        previous = [];
        announced = false;
      }
    }
    const date = datePattern.exec(raw)?.[0];
    if (date && breachEvent.test(whole)) incidentDate = date;
    const listed = mentions(whole);
    if (
      (/[:：?]$/.test(raw) ||
        /^(?:(?:exposed|compromised|leaked|affected|excluded) (?:fields|information|data|details)|(?:informations|donnees|champs) (?:non )?(?:expose|concerne|affecte|exclu|compromi)\w*)$/i.test(
          whole,
        )) &&
      raw.length < 170 &&
      !listed.length
    ) {
      // A question such as "What information was involved?" is a section title.
      heading = raw.endsWith("?") && !affirmative.test(whole) ? "" : raw;
      inBreach ||= breachEvent.test(whole);
      continue;
    }
    if (
      heading &&
      /[.!?]$/.test(raw) &&
      !/^[-•*]/.test(raw) &&
      raw.split(/\s+/).length > 5
    ) {
      if (heading.endsWith("?")) inBreach = true;
      heading = "";
    }
    // "After review." may announce the correction made by the next sentence.
    const epoch: Claim["epoch"] = restated.test(whole)
      ? "prior"
      : update.test(whole)
        ? "update"
        : prior.test(whole)
          ? "prior"
          : announced
            ? "update"
            : "plain";
    announced = !listed.length && epoch === "update" && /[.:]$/.test(raw);
    if (!listed.length) {
      // "The investigation established that they were not affected."
      if (previous.length && pronoun.test(whole)) {
        const [status, rule]: Verdict = ellipticDenial.test(whole)
          ? [excluded, "contrast"]
          : classify(whole, raw.endsWith("?"), false);
        if (status !== unknown) {
          const [reason, reasonEn] = explanation(status, whole);
          for (const c of previous)
            claims.push({
              ...c,
              status,
              epoch,
              rule: "reference-" + rule,
              reason,
              reasonEn,
              evidence: raw.slice(0, 200),
            });
        }
      }
      inBreach ||= breachEvent.test(whole) && !denies(whole);
      continue;
    }
    // "2021 breach: email address, date of birth."
    inBreach ||=
      /[:：]/.test(raw) &&
      /\b(?:data |security )?(?:breach|leak|fuite|violation|piratage)\b/.test(
        normalize(raw.split(/[:：]/)[0]),
      );
    const current: Claim[] = [];
    let previousStatus: string = unknown;
    for (const part of split(raw)) {
      const clean = normalize(part);
      if (clean.length < 2) continue;
      if (
        /^(?:rien|nothing|no (?:other )?(?:data|information)|aucune (?:autre )?(?:donnee|information))(?: (?:n|was|has|a|ete|been|other|taken|leaked|stolen))*$/.test(
          clean,
        )
      ) {
        previousStatus = excluded;
        continue;
      }
      const context = heading ? normalize(heading) + " " + clean : clean;
      const exception =
        /^(?:sauf|hormis|except|excluding|excepte|a l (?:exception|exclusion))\b/.test(
          clean,
        );
      const [status, rule]: Verdict =
        exception && previousStatus === excluded
          ? [confirmed, "exception"]
          : exception && previousStatus === confirmed
            ? [excluded, "exception"]
            : cautious(
                classify(
                  context,
                  part.trim().endsWith("?"),
                  inBreach ||
                    current.some(
                      (c) => c.status === confirmed || c.status === possible,
                    ),
                ),
                context,
              );
      previousStatus = status;
      const [reason, reasonEn] = explanation(status, context);
      let offsets: number[] = [];
      const hits = mentions(clean);
      if (hits.length && part.length > 200) offsets = originalOffsets(part);
      for (const hit of hits) {
        const { id, group } = taxonomy[hit.index];
        const start =
          part.length <= 200 ? 0 : Math.max(0, (offsets[hit.start] ?? 0) - 70);
        current.push({
          id,
          group,
          status,
          rule,
          reason,
          reasonEn,
          incident,
          epoch,
          date: date ?? incidentDate,
          evidence:
            (heading ? heading.slice(0, 100) + "\n" : "") +
            part.slice(start, start + 200).trim(),
        });
      }
    }
    // A contrast settles each side at once: "your IBAN, but not your password".
    if (
      current.length &&
      !raw.endsWith("?") &&
      (inBreach || affirmative.test(whole) || disclosure.test(whole)) &&
      !solicitation.test(whole) &&
      !unconfirmed.test(whole) &&
      !noEvidence.test(whole)
    )
      for (const { id, side } of scope(raw)) {
        const status =
          side === "against"
            ? excluded
            : uncertainty.test(whole)
              ? possible
              : confirmed;
        const [reason, reasonEn] = explanation(status, whole);
        for (const c of current)
          if (c.id === id && c.status !== status)
            Object.assign(c, {
              status,
              rule: "contrast-scope",
              reason,
              reasonEn,
            });
      }
    // Denials and claims that only the whole sentence reveals.
    const turned = current.length ? stance(raw) : null;
    if (turned && !solicitation.test(whole) && !raw.endsWith("?")) {
      const status =
        turned === "against"
          ? excluded
          : turned === "unsure"
            ? unknown
            : confirmed;
      const from = turned === "with" ? excluded : confirmed;
      const [reason, reasonEn] = explanation(status, whole);
      for (const c of current)
        if (
          c.rule !== "contrast-scope" &&
          (c.status === from ||
            (turned === "with" && c.status === unknown) ||
            (turned === "against" && c.status === possible) ||
            (turned === "unsure" && c.status === excluded))
        )
          Object.assign(c, {
            status,
            rule: turned === "against" ? "denial" : "stance-" + turned,
            reason,
            reasonEn,
          });
    }
    // "…encrypted and not readable, but the file was taken": the theft wins.
    if (current.some((c) => c.rule === "misuse-only")) {
      const rest = withoutMisuse(whole);
      if (
        affirmative.test(rest) &&
        !denial.test(rest) &&
        !uncertainty.test(rest) &&
        !unconfirmed.test(rest) &&
        !advice.test(rest)
      ) {
        const [reason, reasonEn] = explanation(confirmed, rest);
        for (const c of current)
          if (c.rule === "misuse-only")
            Object.assign(c, {
              status: confirmed,
              rule: "event",
              reason,
              reasonEn,
              evidence: raw.slice(0, 200),
            });
      }
    }
    claims.push(...current);
    previous = current;
    inBreach ||= current.some(
      (c) => c.status === confirmed || c.status === possible,
    );
    inBreach ||= breachEvent.test(whole) && !denies(whole);
  }
  forget();
  // Exposure in any one incident matters, whatever another incident excluded.
  return [...new Set(claims.map((c) => c.id))].map((id) => {
    const own = claims.filter((c) => c.id === id);
    const {
      rule,
      incident: _,
      epoch: __,
      date,
      ...best
    } = [...new Set(own.map((c) => c.incident))]
      .map((key) => resolve(own.filter((c) => c.incident === key)))
      .sort(
        (a, b) => severity.indexOf(a.status) - severity.indexOf(b.status),
      )[0];
    const indirect = /^(?:reference|scope-list|superseded|actor)/.test(rule);
    return {
      ...best,
      confidence:
        best.status === unknown ||
        best.status === conflict ||
        rule.startsWith("context")
          ? "low"
          : best.status === possible || indirect
            ? "medium"
            : "high",
      ruleId: "AL3-" + rule + "-" + id,
      ...(date && best.status !== unknown ? { date } : {}),
    };
  });
}

/** First passage that asks the reader to hand over data, or "" when none does. */
export function requestsData(text: string): string {
  for (const line of text.slice(0, max).split(/(?<=[.!?])\s+|[\r\n]+/u)) {
    const n = normalize(line);
    if (
      solicitation.test(n) &&
      !/\b(?:never|jamais|not|ne)\b/.test(n) &&
      mentions(n).length
    )
      return line.trim().slice(0, 120);
  }
  forget();
  return "";
}
