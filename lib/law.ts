import type { Country } from "../remediation.ts";
/**
 * Versioned legal reference for the letters. Nothing here is deduced from the
 * interface language or from where the person lives: the person chooses the law
 * that applies to the organization. Where no rule was found, the letter makes
 * an ordinary request and claims no right.
 *
 * `seen` says how the official text was checked: "page" when the official page
 * was read, "extract" when only an official extract could be read.
 */
export const lawVersion = "1.0.1";
type Pair = readonly [fr: string, en: string];
export type Reference = { text: Pair; url: string; seen: "page" | "extract" };
export type Law = {
  name: Pair;
  /** When this law may apply. Shown next to the choice. */
  applies: Pair;
  /** Undefined: no general right was found. */
  access?: { basis: Pair; deadline?: Pair };
  erasure?: { basis: Pair; deadline?: Pair };
  authority?: { name: Pair; before: Pair; url: string };
  /** Undefined: no uniform statutory rule was found. */
  payment?: { basis: Pair; note: Pair };
  paymentNote?: Pair;
  references: Reference[];
};
export const checked = "2026-12-23";
const gdpr: Reference = {
  text: ["RGPD, articles 12, 15 et 17", "GDPR, Articles 12, 15 and 17"],
  url: "https://www.cnil.fr/fr/reglement-europeen-protection-donnees/chapitre3",
  seen: "page",
};
const month: Pair = [
  "dans les meilleurs délais et au plus tard un mois après réception (article 12.3, délai qui peut être prolongé de deux mois si vous m’en expliquez les raisons)",
  "without undue delay and within one month of receipt (Article 12(3), which you may extend by two months if you tell me why)",
];
export const laws: Record<Country, Law> = {
  XX: {
    name: [
      "Je ne sais pas, ou autre pays",
      "I do not know, or another country",
    ],
    applies: [
      "Le courrier fait une demande simple, sans citer de loi. Il convient partout.",
      "The letter makes a plain request and cites no law. It can be used anywhere.",
    ],
    references: [],
  },
  FR: {
    name: ["France (RGPD)", "France (GDPR)"],
    applies: [
      "Organisme établi en France, ou qui s’adresse à des personnes en France.",
      "Organization established in France, or that targets people in France.",
    ],
    access: {
      basis: [
        "l’article 15 du règlement (UE) 2016/679 (RGPD)",
        "Article 15 of Regulation (EU) 2016/679 (GDPR)",
      ],
      deadline: month,
    },
    erasure: {
      basis: [
        "l’article 17 du règlement (UE) 2016/679 (RGPD)",
        "Article 17 of Regulation (EU) 2016/679 (GDPR)",
      ],
      deadline: month,
    },
    authority: {
      name: ["CNIL", "CNIL"],
      before: [
        "Pour une demande d’accès ou d’effacement, écrivez d’abord à l’organisme. La CNIL peut être saisie sans réponse après un mois, ou si la réponse ne vous satisfait pas.",
        "For an access or erasure request, write to the organization first. You can turn to the CNIL if there is no reply after one month, or if the reply is unsatisfactory.",
      ],
      url: "https://www.cnil.fr/fr/plaintes",
    },
    payment: {
      basis: [
        "les articles L. 133-18 et L. 133-24 du code monétaire et financier",
        "Articles L. 133-18 and L. 133-24 of the French Monetary and Financial Code",
      ],
      note: [
        "Signalez sans tarder, au plus tard 13 mois après le débit. Pour une carte, si le commerçant est hors de l’Espace économique européen, le délai est de 70 jours, sauf contrat plus favorable.",
        "Report it without delay, at the latest 13 months after the debit. For a card, if the merchant is outside the European Economic Area, the limit is 70 days unless your contract says more.",
      ],
    },
    references: [
      gdpr,
      {
        text: ["CNIL : adresser une plainte", "CNIL: file a complaint"],
        url: "https://www.cnil.fr/fr/adresser-une-plainte",
        seen: "page",
      },
      {
        text: [
          "Code monétaire et financier, article L. 133-18",
          "Monetary and Financial Code, Article L. 133-18",
        ],
        url: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000046194314",
        seen: "extract",
      },
      {
        text: [
          "Code monétaire et financier, article L. 133-24",
          "Monetary and Financial Code, Article L. 133-24",
        ],
        url: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000035430562",
        seen: "extract",
      },
    ],
  },
  EU: {
    name: ["Union européenne (RGPD)", "European Union (GDPR)"],
    applies: [
      "Organisme établi dans l’Union, ou qui s’adresse à des personnes qui s’y trouvent.",
      "Organization established in the Union, or that targets people who are there.",
    ],
    access: {
      basis: [
        "l’article 15 du règlement (UE) 2016/679 (RGPD)",
        "Article 15 of Regulation (EU) 2016/679 (GDPR)",
      ],
      deadline: month,
    },
    erasure: {
      basis: [
        "l’article 17 du règlement (UE) 2016/679 (RGPD)",
        "Article 17 of Regulation (EU) 2016/679 (GDPR)",
      ],
      deadline: month,
    },
    authority: {
      name: [
        "l’autorité de protection des données de votre pays",
        "your country’s data protection authority",
      ],
      before: [
        "Vous pouvez saisir l’autorité du pays où vous vivez ou travaillez, ou de celui où le problème a eu lieu. Beaucoup demandent que vous ayez d’abord écrit à l’organisme.",
        "You can turn to the authority where you live or work, or where the problem occurred. Many expect you to have written to the organization first.",
      ],
      url: "https://www.edpb.europa.eu/about-edpb/about-edpb/members_en",
    },
    payment: {
      basis: [
        "les règles nationales qui transposent les articles 71 et 73 de la directive (UE) 2015/2366",
        "the national rules implementing Articles 71 and 73 of Directive (EU) 2015/2366",
      ],
      note: [
        "Signalez sans tarder, au plus tard 13 mois après le débit. La loi de votre pays fixe les détails.",
        "Report it without delay, at the latest 13 months after the debit. Your national law sets the details.",
      ],
    },
    references: [
      gdpr,
      {
        text: ["RGPD, article 77 (plainte)", "GDPR, Article 77 (complaint)"],
        url: "https://www.cnil.fr/fr/reglement-europeen-protection-donnees/chapitre8",
        seen: "page",
      },
      {
        text: ["Directive (UE) 2015/2366", "Directive (EU) 2015/2366"],
        url: "https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX%3A32015L2366",
        seen: "extract",
      },
    ],
  },
  UK: {
    name: ["Royaume-Uni (UK GDPR)", "United Kingdom (UK GDPR)"],
    applies: [
      "Organisme établi au Royaume-Uni, ou qui s’adresse à des personnes qui s’y trouvent.",
      "Organization established in the UK, or that targets people who are there.",
    ],
    access: {
      basis: ["l’article 15 du UK GDPR", "Article 15 of the UK GDPR"],
      deadline: [
        "dans les meilleurs délais et sous un mois, délai que vous pouvez prolonger de deux mois en m’expliquant pourquoi",
        "without undue delay and within one month, which you may extend by two months if you tell me why",
      ],
    },
    erasure: {
      basis: ["l’article 17 du UK GDPR", "Article 17 of the UK GDPR"],
      deadline: [
        "sous un mois, délai que vous pouvez prolonger de deux mois en m’expliquant pourquoi",
        "within one month, which you may extend by two months if you tell me why",
      ],
    },
    authority: {
      name: [
        "l’Information Commission (ICO)",
        "the Information Commission (ICO)",
      ],
      before: [
        "Adressez d’abord votre réclamation à l’organisme : il doit en accuser réception sous 30 jours.",
        "Complain to the organization first: it must acknowledge your complaint within 30 days.",
      ],
      url: "https://ico.org.uk/make-a-complaint/",
    },
    payment: {
      basis: [
        "les articles 74 et 76 des Payment Services Regulations 2017",
        "regulations 74 and 76 of the Payment Services Regulations 2017",
      ],
      note: [
        "Signalez sans tarder, au plus tard 13 mois après le débit. Une carte de crédit suit d’autres règles (Consumer Credit Act 1974) : retirez alors cette référence.",
        "Report it without delay, at the latest 13 months after the debit. Credit cards follow other rules (Consumer Credit Act 1974): remove this reference in that case.",
      ],
    },
    references: [
      {
        text: [
          "Data (Use and Access) Act 2025, article 76",
          "Data (Use and Access) Act 2025, section 76",
        ],
        url: "https://www.legislation.gov.uk/ukpga/2025/18/section/76",
        seen: "extract",
      },
      {
        text: ["ICO : faire effacer ses données", "ICO: get your data deleted"],
        url: "https://ico.org.uk/for-the-public/your-right-to-get-your-data-deleted/",
        seen: "extract",
      },
      {
        text: [
          "Payment Services Regulations 2017, article 76",
          "Payment Services Regulations 2017, regulation 76",
        ],
        url: "https://www.legislation.gov.uk/uksi/2017/752/regulation/76",
        seen: "extract",
      },
    ],
  },
  US: {
    name: ["États-Unis", "United States"],
    applies: [
      "Aucune loi fédérale générale ne donne un droit d’accès ou d’effacement. Le courrier fait donc une demande simple. Votre État peut offrir plus de droits, par exemple la Californie (CCPA).",
      "No general federal law gives a right of access or deletion, so the letter makes a plain request. Your state may give you more rights, for example California (CCPA).",
    ],
    authority: {
      name: [
        "la Federal Trade Commission et le procureur général de votre État",
        "the Federal Trade Commission and your state attorney general",
      ],
      before: [
        "Il n’existe pas d’autorité générale de protection des données. La FTC enregistre les signalements mais ne règle pas les cas individuels.",
        "There is no general data protection authority. The FTC records reports but does not resolve individual cases.",
      ],
      url: "https://reportfraud.ftc.gov/",
    },
    paymentNote: [
      "Carte de débit ou compte : prévenez la banque aussitôt, et au plus tard 60 jours après l’envoi du relevé (Regulation E). Carte de crédit : écrivez à l’adresse des réclamations dans les 60 jours qui suivent le premier relevé concerné (Regulation Z).",
      "Debit card or account: tell the bank at once, and at the latest 60 days after the statement was sent (Regulation E). Credit card: write to the billing inquiries address within 60 days of the first statement showing the charge (Regulation Z).",
    ],
    references: [
      {
        text: [
          "Regulation E, 12 CFR 1005.6 et 1005.11",
          "Regulation E, 12 CFR 1005.6 and 1005.11",
        ],
        url: "https://www.ecfr.gov/current/title-12/chapter-X/part-1005/subpart-A/section-1005.11",
        seen: "extract",
      },
      {
        text: ["Regulation Z, 12 CFR 1026.13", "Regulation Z, 12 CFR 1026.13"],
        url: "https://www.consumerfinance.gov/rules-policy/regulations/1026/13/",
        seen: "extract",
      },
      {
        text: [
          "Procureur général de Californie : CCPA",
          "California Attorney General: CCPA",
        ],
        url: "https://oag.ca.gov/privacy/ccpa",
        seen: "page",
      },
    ],
  },
  CA: {
    name: ["Canada (LPRPDE)", "Canada (PIPEDA)"],
    applies: [
      "Activité commerciale liée au Canada. Le Québec, l’Alberta et la Colombie-Britannique ont leur propre loi : retirez alors la référence.",
      "Commercial activity linked to Canada. Quebec, Alberta and British Columbia have their own laws: remove the reference in that case.",
    ],
    access: {
      basis: [
        "l’article 8 et le principe 4.9 de la Loi sur la protection des renseignements personnels et les documents électroniques (LPRPDE)",
        "section 8 and clause 4.9 of the Personal Information Protection and Electronic Documents Act (PIPEDA)",
      ],
      deadline: [
        "dans les 30 jours suivant la réception de cette demande écrite",
        "within 30 days of receiving this written request",
      ],
    },
    authority: {
      name: [
        "le Commissariat à la protection de la vie privée du Canada",
        "the Office of the Privacy Commissioner of Canada",
      ],
      before: [
        "Écrivez d’abord au responsable de la vie privée de l’organisme. Au Québec, l’autorité est la Commission d’accès à l’information et ses délais sont plus courts.",
        "Write to the organization’s privacy officer first. In Quebec, the authority is the Commission d’accès à l’information and its deadlines are shorter.",
      ],
      url: "https://www.priv.gc.ca/en/report-a-concern/file-a-formal-privacy-complaint/file-a-complaint-about-a-business/",
    },
    paymentNote: [
      "Prévenez la banque aussitôt et relisez votre contrat de carte : aucun délai légal de remboursement n’a été trouvé.",
      "Tell the bank at once and read your cardholder agreement: no statutory refund deadline was found.",
    ],
    references: [
      {
        text: ["LPRPDE, article 8", "PIPEDA, section 8"],
        url: "https://laws-lois.justice.gc.ca/eng/acts/P-8.6/section-8.html",
        seen: "extract",
      },
      {
        text: [
          "Agence de la consommation en matière financière : opérations non autorisées",
          "Financial Consumer Agency: unauthorized transactions",
        ],
        url: "https://www.canada.ca/en/financial-consumer-agency/services/rights-responsibilities/protection-unauthorized-transactions.html",
        seen: "extract",
      },
    ],
  },
  CH: {
    name: ["Suisse (LPD)", "Switzerland (FADP)"],
    applies: [
      "Traitement qui produit des effets en Suisse, même s’il a lieu à l’étranger.",
      "Processing that has effects in Switzerland, even if it takes place abroad.",
    ],
    access: {
      basis: [
        "l’article 25 de la loi fédérale sur la protection des données (LPD)",
        "Article 25 of the Federal Act on Data Protection (FADP)",
      ],
      deadline: [
        "en principe dans les 30 jours suivant la réception ; si ce n’est pas possible, merci de m’indiquer quand vous répondrez",
        "as a rule within 30 days of receipt; if that is not possible, please tell me when you will reply",
      ],
    },
    erasure: {
      basis: [
        "l’article 32 de la loi fédérale sur la protection des données (LPD)",
        "Article 32 of the Federal Act on Data Protection (FADP)",
      ],
    },
    authority: {
      name: [
        "le Préposé fédéral à la protection des données et à la transparence (PFPDT)",
        "the Federal Data Protection and Information Commissioner (FDPIC)",
      ],
      before: [
        "Son formulaire demande que vous ayez d’abord écrit à l’organisme et attendu au moins un mois sans réponse, ou que vous contestiez sa réponse. Il ne tranche pas les litiges individuels.",
        "Its form requires that you wrote to the organization first and waited at least one month without a reply, or that you contest the reply. It does not settle individual disputes.",
      ],
      url: "https://www.edoeb.admin.ch/en/report-form-data-subjects",
    },
    paymentNote: [
      "Aucune règle légale uniforme n’a été trouvée : le contrat de la banque ou de la carte fixe le délai, souvent court. Contestez aussitôt par écrit.",
      "No uniform statutory rule was found: the bank or card contract sets the deadline, often a short one. Dispute in writing at once.",
    ],
    references: [
      {
        text: ["LPD, articles 25 et 32", "FADP, Articles 25 and 32"],
        url: "https://fedlex.data.admin.ch/filestore/fedlex.data.admin.ch/eli/cc/2022/491/20250707/fr/pdf-a/fedlex-data-admin-ch-eli-cc-2022-491-20250707-fr-pdf-a.pdf",
        seen: "extract",
      },
    ],
  },
};
