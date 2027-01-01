import type { ChecklistRule } from "./types";

/**
 * Audit Assistant — Comprehensive compliance checklist
 *
 * Covers the Companies Act 2013 and its Rules (Management & Administration,
 * Accounts, Audit & Auditors, Registration of Charges, Meetings of Board),
 * SEBI LODR 2015 (for listed companies), FEMA 1999, and other common statutes
 * relevant to a statutory audit of an Indian company.
 *
 * Each rule is mapped to a primary verification source: MCA (Ministry of
 * Corporate Affairs filings / registers), NSE / BSE (listed company data) or
 * Manual (board minutes, registers, internal documents).
 */

export const CHECKLIST_CATEGORIES: { name: string; description: string }[] = [
  { name: "Company Identification & RoC Filings", description: "Basic identity, active status and Registrar of Companies filings" },
  { name: "Annual Statutory Filings", description: "Periodic forms filed with the RoC every financial year" },
  { name: "Board Meetings & Governance", description: "Board meetings, composition, resolutions and committees" },
  { name: "General Meetings & Members", description: "AGM/EGM, notices, e-voting, register of members" },
  { name: "Accounts, Audit & Financial Statements", description: "Books of account, financials, auditor appointment and reports" },
  { name: "Registers, Records & Minutes", description: "Statutory registers and books kept at the registered office" },
  { name: "Dividend & Distributions", description: "Declaration and payment of dividends" },
  { name: "Related Party Transactions & Loans", description: "Loans to directors, related party contracts and register" },
  { name: "Secretarial Standards & Internal Control", description: "Secretarial Standards, internal audit and internal controls" },
  { name: "SEBI & Listing Compliance (Listed Companies)", description: "Applicable only where the company is listed on NSE/BSE" },
  { name: "FEMA & Foreign Investment", description: "Foreign exchange compliance for companies with foreign investment" },
  { name: "Tax & Other Statutes", description: "GST, TDS, professional tax, labour and other statutory compliances" },
];

export const CHECKLIST_RULES: ChecklistRule[] = [
  // ------------------------------------------------------------------
  // 1. Company Identification & RoC Filings
  // ------------------------------------------------------------------
  {
    id: "ident-cin-active-tag",
    category: "Company Identification & RoC Filings",
    title: "Active Company Tagging (INC-22A) filed with the RoC",
    description:
      "The company must have filed e-form INC-22A declaring that it is carrying on business / has commenced business, and hold a valid Active tag on MCA. A company without the Active tag is liable for action under the Companies Act.",
    legalRef: "Sec 2(7), 10A; Companies (Management & Administration) Rules 2014, Rule 6",
    source: "MCA",
    frequency: "Once (and after every change in particulars)",
    severity: "high",
    verification: "Check MCA company master / CIN view for the 'Active Company' tag and the last INC-22A filing date.",
    risk: "RoC can strike off the name; penalties under Sec 12(6) and Sec 2(7) read with the Companies Act.",
  },
  {
    id: "ident-registered-office",
    category: "Company Identification & RoC Filings",
    title: "Registered office maintained & changes intimated (INC-22)",
    description:
      "The company must have a registered office in India where all registers and books are kept, and any change of address must be filed with the RoC in e-form INC-22 within the prescribed time.",
    legalRef: "Sec 12; Companies (Management & Administration) Rules 2014, Rule 5",
    source: "MCA",
    frequency: "On change / periodic verification",
    severity: "high",
    verification: "Check registered office on MCA; compare with the physical office and the latest INC-22 filing.",
    risk: "Notices and communications are deemed undelivered; RoC can initiate action for failure to maintain the office.",
  },
  {
    id: "ident-commencement-business",
    category: "Company Identification & RoC Filings",
    title: "Declaration of commencement of business (INC-20A) — companies incorporated after 2019",
    description:
      "Companies incorporated after 01 Nov 2019 must file INC-20A (declaration of commencement) within 180 days of incorporation, declaring that the business has commenced or will commence within 180 days.",
    legalRef: "Sec 10A; Companies (Management & Administration) Rules 2014, Rule 6",
    source: "MCA",
    frequency: "Once, within 180 days of incorporation",
    severity: "high",
    verification: "Check MCA filing history for INC-20A and the date of filing vs incorporation date.",
    risk: "If not filed within 180 days, the company cannot borrow or raise funds and the RoC may initiate strike-off.",
  },
  {
    id: "ident-roc-particulars",
    category: "Company Identification & RoC Filings",
    title: "RoC jurisdiction, CIN and company particulars are correct",
    description:
      "Verify the CIN, name, RoC code, company type, authorized/paid-up capital and incorporation date recorded with the RoC are accurate and up to date.",
    legalRef: "Sec 7, 12, 3(4); Companies Act 2013",
    source: "MCA",
    frequency: "Annual verification",
    severity: "medium",
    verification: "Compare the company master on MCA with the certificate of incorporation and MOA/AOA.",
    risk: "Incorrect particulars can invalidate filings and attract penalties for incorrect/false statements to the RoC.",
  },
  {
    id: "ident-charges",
    category: "Company Identification & RoC Filings",
    title: "Particulars of charges (Form 8 / Form 31) filed and register of charges maintained",
    description:
      "Every charge created by the company must be registered with the RoC within 30 days (Form 8 for creation, Form 31 for modifications) and a register of charges must be kept at the registered office.",
    legalRef: "Sec 79, 81, 82, 85; Companies (Registration of Charges) Rules 2014",
    source: "MCA",
    frequency: "On creation/modification of any charge",
    severity: "high",
    verification: "Check MCA charges tab, Form 8/31 filings, and the register of charges at the office.",
    risk: "Unregistered charges are void against the liquidator and creditors; penalty under Sec 86 and Sec 147.",
  },
  {
    id: "ident-status",
    category: "Company Identification & RoC Filings",
    title: "Company status is active (not dormant, struck-off or under action)",
    description:
      "Confirm the company is in 'Active' status and not under RoC action, restructuring (under IBC), or strike-off proceedings.",
    legalRef: "Sec 2(14), 2(45); Sec 248, 249",
    source: "MCA",
    frequency: "Annual verification",
    severity: "high",
    verification: "Check the 'Status' field on the MCA company master.",
    risk: "A struck-off or defaulting company cannot legally carry on business; audit scope may be limited.",
  },

  // ------------------------------------------------------------------
  // 2. Annual Statutory Filings
  // ------------------------------------------------------------------
  {
    id: "annual-mgt7",
    category: "Annual Statutory Filings",
    title: "Annual Return (MGT-7) filed with the RoC",
    description:
      "The company must file e-form MGT-7 containing the annual return, certified by a practising company secretary or chartered accountant, within 60 days of the AGM (for companies whose financial year ends on 31 March, within 60 days of the AGM held by 30 September).",
    legalRef: "Sec 134(3)(a); Companies (Management & Administration) Rules 2014, Rule 11",
    source: "MCA",
    frequency: "Annual",
    severity: "high",
    verification: "Check MCA filing history for MGT-7 and the filing date vs the due date.",
    risk: "Penalty: ₹50 per day up to ₹15,000 (Sec 147); also attracts additional fees and can show as default.",
  },
  {
    id: "annual-aoc4",
    category: "Annual Statutory Filings",
    title: "Financial Statements (AOC-4) filed with the RoC",
    description:
      "The balance sheet, profit & loss account and other statements must be filed in e-form AOC-4 within 30 days of the AGM (companies whose FY ends 31 March — due by 30 October if AGM held by 30 September).",
    legalRef: "Sec 128, 129; Companies (Accounts) Rules 2014, Rule 12",
    source: "MCA",
    frequency: "Annual",
    severity: "high",
    verification: "Check MCA filing history for AOC-4 and the filing date vs the due date.",
    risk: "Penalty of up to ₹10,000 plus ₹1,000 per day of default (Sec 147); delayed filing affects creditworthiness and statutory audit.",
  },
  {
    id: "annual-mgt14",
    category: "Annual Statutory Filings",
    title: "Filing of Board/member resolutions (MGT-14)",
    description:
      "Board resolutions passed on matters specified in Sec 117(3) and all special resolutions must be filed with the RoC in e-form MGT-14 within 30 days of passing.",
    legalRef: "Sec 117(3); Companies (Management & Administration) Rules 2014, Rule 11(2)",
    source: "MCA",
    frequency: "On passing of relevant resolutions",
    severity: "medium",
    verification: "Check MGT-14 filings on MCA against the board minutes and special resolutions.",
    risk: "Failure to file makes the resolution voidable and attracts penalties under Sec 117 and Sec 147.",
  },
  {
    id: "annual-sh7",
    category: "Annual Statutory Filings",
    title: "Alteration of capital / MOA (SH-7) filed",
    description:
      "Any alteration of the capital clause, share capital or memorandum (other than name/office/object changes covered elsewhere) must be filed in e-form SH-7 within 30 days of passing the resolution.",
    legalRef: "Sec 61, 64, 13; Companies (Management & Administration) Rules 2014, Rule 21",
    source: "MCA",
    frequency: "On alteration of capital",
    severity: "medium",
    verification: "Check SH-7 filings on MCA against board minutes and share registers.",
    risk: "Unfiled alterations are not effective against the company/members; penalty under Sec 147.",
  },
  {
    id: "annual-dir12",
    category: "Annual Statutory Filings",
    title: "Director & KMP changes intimated (DIR-12)",
    description:
      "Appointment, resignation, removal and changes in the particulars of directors and key managerial personnel must be filed in e-form DIR-12 within 30 days of the change.",
    legalRef: "Sec 152(6), 156, 168; Companies (Management & Administration) Rules 2014, Rule 15",
    source: "MCA",
    frequency: "On any change in directors/KMP",
    severity: "medium",
    verification: "Compare DIR-12 filings on MCA with the register of directors and board minutes.",
    risk: "Penalty for default in intimating changes; directors may also face disqualification (Sec 167).",
  },
  {
    id: "annual-mgt1",
    category: "Annual Statutory Filings",
    title: "Copy of Register of Members (MGT-1) filed after AGM",
    description:
      "A copy of the register of members and index of members, as on the date of the AGM, must be filed with the RoC in e-form MGT-1 within 30 days of the AGM.",
    legalRef: "Sec 88, 94(1); Companies (Management & Administration) Rules 2014, Rule 11",
    source: "MCA",
    frequency: "Annual, within 30 days of AGM",
    severity: "medium",
    verification: "Check MGT-1 filing on MCA and compare the shareholding with the register.",
    risk: "Penalty for non-filing; discrepancies in shareholding can trigger deeper audit scrutiny.",
  },
  {
    id: "annual-form8",
    category: "Annual Statutory Filings",
    title: "Annual return of charges / verification of charge filings",
    description:
      "Ensure all charge-related filings (Form 8, Form 31, Form 7) are current and there are no unregistered or expired charges, including annual verification of charge particulars.",
    legalRef: "Sec 79-82, 85; Companies (Registration of Charges) Rules 2014",
    source: "MCA",
    frequency: "Annual / on any charge event",
    severity: "medium",
    verification: "Review the MCA charges list and register of charges for completeness and accuracy.",
    risk: "Unregistered charges are void against liquidator/creditors; penalties under Sec 86.",
  },
  {
    id: "annual-hybrid-filings",
    category: "Annual Statutory Filings",
    title: "Periodic / event-based RoC filings are current (INC-22, INC-22A, Form 24, etc.)",
    description:
      "All event-based filings (change of office, active tag updates, related party register updates, allotment of shares Form SH-7/PAS-3 etc.) are made within their prescribed due dates.",
    legalRef: "Sec 12, 39, 40, 117; Companies (Management & Administration) Rules 2014",
    source: "MCA",
    frequency: "Event-based",
    severity: "medium",
    verification: "Review the MCA filing history tab against the company's event calendar.",
    risk: "Late/event-based filings attract additional fees and defaulter identification by the RoC.",
  },

  // ------------------------------------------------------------------
  // 3. Board Meetings & Governance
  // ------------------------------------------------------------------
  {
    id: "board-meetings-frequency",
    category: "Board Meetings & Governance",
    title: "Board meetings held within the prescribed gaps (min 4 per year)",
    description:
      "The Board must meet at least four times a year, with a maximum gap of 12 months between two meetings (in no case exceeding 15 months).",
    legalRef: "Sec 174; Companies (Meetings of Board & Who Attend) Rules 2014, Rule 7",
    source: "Manual",
    frequency: "Minimum 4 meetings per year",
    severity: "high",
    verification: "Check board minutes for the dates of meetings held and the gaps between them.",
    risk: "Default attracts penalty up to ₹1 lakh and continuing default up to ₹5,000 per day; also a secretarial audit finding.",
  },
  {
    id: "board-quorum",
    category: "Board Meetings & Governance",
    title: "Quorum for board meetings (one-third of total strength)",
    description:
      "The quorum for a board meeting is one-third of the total strength of the board, or two directors, whichever is higher. Meetings held without quorum are not valid.",
    legalRef: "Companies (Meetings of Board & Who Attend) Rules 2014, Rule 7(4)",
    source: "Manual",
    frequency: "Every board meeting",
    severity: "medium",
    verification: "Check the attendance register and quorum declaration in each set of minutes.",
    risk: "Decisions taken without quorum are ineffective and can be challenged.",
  },
  {
    id: "board-notice",
    category: "Board Meetings & Governance",
    title: "Notice of board meetings given in time",
    description:
      "Notice of at least 7 days (clear) must be given for a board meeting, unless the meeting is called at shorter notice with the consent of all directors present.",
    legalRef: "Sec 173(5); Companies (Meetings of Board & Who Attend) Rules 2014, Rule 7(2)",
    source: "Manual",
    frequency: "Every board meeting",
    severity: "medium",
    verification: "Check notice circulation records and the acknowledgment of directors in the minutes.",
    risk: "Inadequate notice makes the meeting invalid; directors can challenge resolutions passed.",
  },
  {
    id: "board-composition",
    category: "Board Meetings & Governance",
    title: "Board composition as per the Act / LODR (size, independence, categories)",
    description:
      "Verify the board has the required minimum number of directors (2 for Pvt Ltd, 3 for Public Ltd), the required number of independent directors and women director, and that all directors have a valid DIN and are not disqualified.",
    legalRef: "Sec 149, 152, 167; LODR Reg 17 (listed)",
    source: "MCA",
    frequency: "Annual / on change",
    severity: "high",
    verification: "Cross-check DIR-12/MCA with board composition and DIN status (Sec 167 disqualification check).",
    risk: "Non-compliant composition attracts penalties; listed companies face LODR violations and SEBI action.",
  },
  {
    id: "board-minutes",
    category: "Board Meetings & Governance",
    "title": "Minutes of board meetings recorded and signed",
    description:
      "Minutes of every board meeting must be recorded in a book, signed by the director present and confirmed at the next meeting; members have a right to inspect board minutes.",
    legalRef: "Sec 118, 173(5); Companies (Meetings of Board & Who Attend) Rules 2014, Rule 8",
    source: "Manual",
    frequency: "Every board meeting",
    severity: "medium",
    verification: "Inspect the minutes book: completeness, signatures, confirmation at subsequent meetings.",
    risk: "Failure to keep proper minutes is a secretarial audit finding and attracts penalties under Sec 118.",
  },
  {
    id: "board-written-resolution",
    category: "Board Meetings & Governance",
    title: "Written resolutions used correctly for board/member action",
    description:
      "Actions requiring board or member approval may be taken by written resolution (circulation) only as permitted; check the conditions, unanimity and filing requirements.",
    legalRef: "Sec 111; Companies (Meetings of Board & Who Attend) Rules 2014, Rule 9",
    source: "Manual",
    frequency: "On use of written resolutions",
    severity: "medium",
    verification: "Review the written resolutions, consent of directors, and filings (MGT-14 where applicable).",
    risk: "Invalid resolutions are ineffective; decisions may be void and require re-approval.",
  },
  {
    id: "board-committees",
    category: "Board Meetings & Governance",
    title: "Required board committees constituted and functioning",
    description:
      "For listed companies and companies meeting the turnover/net worth thresholds, the Audit Committee, Nomination & Remuneration Committee and Stakeholders' Grievance Committee must be constituted and meet as required.",
    legalRef: "Sec 177; SEBI LODR 2015, Part I, Chapter II (Listed); Rule 4 Companies (Accounts) Rules 2014",
    source: "MCA",
    frequency: "Quarterly verification",
    severity: "high",
    verification: "Check committee composition, terms of reference, and minutes of committee meetings.",
    risk: "Non-constitution or non-functioning attracts SEBI/NPRA action for listed companies and Sec 177 penalties.",
  },

  // ------------------------------------------------------------------
  // 4. General Meetings & Members
  // ------------------------------------------------------------------
  {
    id: "agm-holding",
    category: "General Meetings & Members",
    title: "AGM held within the prescribed time",
    description:
      "The first AGM must be held within 9 months of the end of the first financial year; subsequent AGMs within 6 months of the end of the financial year and within 15 months of the last AGM.",
    legalRef: "Sec 96, 97",
    source: "Manual",
    frequency: "Annual",
    severity: "high",
    verification: "Check the dates of AGMs held vs the financial year end dates and the 15-month gap rule.",
    risk: "Failure to hold AGM attracts penalty up to ₹1 lakh and continuing default up to ₹5,000 per day.",
  },
  {
    id: "agm-notice",
    category: "General Meetings & Members",
    title: "Notice of general meetings given 21 clear days",
    description:
      "Notice of at least 21 clear days must be given for a general meeting; shorter notice is allowed only where consent is obtained from the required majority of members.",
    legalRef: "Sec 101, 101(2)",
    source: "Manual",
    frequency: "Every general meeting",
    severity: "medium",
    verification: "Check the notice date, posting date and the written consent for any short notice.",
    risk: "Meetings called without proper notice are invalid; resolutions can be challenged.",
  },
  {
    id: "agm-e-voting",
    category: "General Meetings & Members",
    title: "E-voting / postal ballot provided to members where required",
    description:
      "Companies covered under Sec 108 (listed companies and companies with more than 1,000 members) must provide e-voting on all resolutions; postal ballot is mandatory in specified circumstances (Sec 110).",
    legalRef: "Sec 108, 110; Companies (Management & Administration) Rules 2014, Rule 20, 21",
    source: "Manual",
    frequency: "Every general meeting",
    severity: "medium",
    verification: "Check the e-voting notice, the voting results and the appointment of the scrutinizer.",
    risk: "Denial of e-voting rights is a serious violation attracting penalties under Sec 108(6).",
  },
  {
    id: "reg-members",
    category: "General Meetings & Members",
    title: "Register of members & index of members maintained and updated",
    description:
      "The register of members must be maintained at the registered office with full and correct particulars of all members, and the index of members maintained; transfers must be recorded within the prescribed time.",
    legalRef: "Sec 88, 94",
    source: "Manual",
    frequency: "Continuous / verified at AGM",
    severity: "high",
    verification: "Inspect the register of members and index; reconcile with MGT-1 filed and share transfer ledger.",
    risk: "Failure to maintain the register attracts penalties under Sec 88(5) and Sec 147.",
  },
  {
    id: "reg-transfers",
    category: "General Meetings & Members",
    title: "Share transfers recorded within the prescribed period",
    description:
      "Every transfer of shares must be entered in the register of members within 30 days (with the company) of the date of transfer; instruments must be lodged within the prescribed time.",
    legalRef: "Sec 58(1), 88; Companies (Share Capital & Debentures) Rules 2014, Rule 12",
    source: "Manual",
    frequency: "On every transfer",
    severity: "medium",
    verification: "Check the transfer ledger, transfer deeds and the dates of registration vs lodgement.",
    risk: "Delayed recording creates title disputes and attracts penalties; impacts audit of share capital.",
  },
  {
    id: "member-inspection",
    category: "General Meetings & Members",
    title: "Members' rights to inspect registers and minutes honoured",
    description:
      "Members must be allowed to inspect the register of members, register of directors and minutes of general/board meetings during business hours on payment of the prescribed fee.",
    legalRef: "Sec 94(2), 118(4), 128(5)",
    source: "Manual",
    frequency: "On request",
    severity: "low",
    verification: "Check the inspection register and whether any requests were denied or delayed.",
    risk: "Denial of inspection rights is a violation attracting penalties.",
  },

  // ------------------------------------------------------------------
  // 5. Accounts, Audit & Financial Statements
  // ------------------------------------------------------------------
  {
    id: "acc-books",
    category: "Accounts, Audit & Financial Statements",
    title: "Proper books of account maintained and kept at the registered office",
    description:
      "The company must keep proper books of account (cash, bank, sales, purchases, expenses, assets etc.) that give a true and fair view of the state of the business, and retain them for at least 7 years (8 years for companies governed by the older rules).",
    legalRef: "Sec 128",
    source: "Manual",
    frequency: "Continuous",
    severity: "high",
    verification: "Inspect the books of account, vouchers and supporting documents at the registered office.",
    risk: "Failure to keep proper books attracts penalty up to ₹50,000 and continuing default up to ₹25,000 per day.",
  },
  {
    id: "acc-financials",
    category: "Accounts, Audit & Financial Statements",
    title: "Financial statements give a true and fair view",
    description:
      "The balance sheet and profit & loss account (or statement of comprehensive income) must give a true and fair view of the state of affairs, comply with the accounting standards notified under Sec 133, and include the required notes.",
    legalRef: "Sec 129, 133; Companies (Accounts) Rules 2014, Rule 2, 3, 5",
    source: "Manual",
    frequency: "Annual",
    severity: "high",
    verification: "Review the financial statements, accounting policies, and compliance with Ind AS/AS notified standards.",
    risk: "Non-compliant financials attract penalties and can lead to restatement and auditor qualification.",
  },
  {
    id: "acc-signing",
    category: "Accounts, Audit & Financial Statements",
    title: "Financial statements signed by the required persons",
    description:
      "The financial statements must be signed on behalf of the company by a director, the company secretary (where appointed), the KMP in charge of finance, and the auditor.",
    legalRef: "Sec 129(1); Companies (Accounts) Rules 2014, Rule 3(2)",
    source: "Manual",
    frequency: "Annual",
    severity: "medium",
    verification: "Check the signatures and dates on the financial statements.",
    risk: "Unsigned/defective financials are not valid filings; attracts penalties and audit findings.",
  },
  {
    id: "audit-appointment",
    category: "Accounts, Audit & Financial Statements",
    title: "Statutory auditor appointed in accordance with the Act",
    description:
      "A statutory auditor must be appointed at the AGM for the period and terms specified, with the auditor's consent and, where applicable, the recommendation of the audit committee. Rotation and reappointment rules must be followed.",
    legalRef: "Sec 139, 141; Companies (Audit & Auditors) Rules 2014, Rule 5, 6, 6A",
    source: "MCA",
    frequency: "Annual (at AGM)",
    severity: "high",
    verification: "Check the auditor appointment resolution, audit committee recommendation, and the AGM minutes.",
    risk: "Appointment of an ineligible auditor or without compliance attracts penalties and invalidates the audit.",
  },
  {
    id: "audit-report",
    category: "Accounts, Audit & Financial Statements",
    title: "Auditor's report obtained and qualified/observations addressed",
    description:
      "The statutory auditor's report (including the Companies (Auditor's Report) Order 2020 — CoARO 2020) must be obtained, and all qualifications, emphasis of matter and adverse/disclaimer observations must be understood, communicated and addressed by the management.",
    legalRef: "Sec 143; Companies (Auditor's Report) Order 2020",
    source: "Manual",
    frequency: "Annual",
    severity: "high",
    verification: "Review the auditor's report, the observations and the management's replies/action taken.",
    risk: "Qualified reports must be disclosed in the AGM and financials; unaddressed observations are a serious red flag.",
  },
  {
    id: "audit-secretarial",
    category: "Accounts, Audit & Financial Statements",
    title: "Secretarial audit report obtained (where applicable)",
    description:
      "Companies covered under CoARO 2020 (listed companies, companies with paid-up capital ≥ ₹10 crore or turnover ≥ ₹50 crore, etc.) must obtain a secretarial audit report from a practising company secretary for each financial year and file it with the RoC.",
    legalRef: "Companies (Auditor's Report) Order 2020, Para 3(p); Sec 143(2)",
    source: "MCA",
    frequency: "Annual",
    severity: "high",
    verification: "Check the secretarial audit report and its filing status (AOC-4) for companies within the scope.",
    risk: "Failure to obtain/file the secretarial audit report attracts penalties and is a mandatory audit finding.",
  },
  {
    id: "audit-cost",
    category: "Accounts, Audit & Financial Statements",
    title: "Cost audit conducted (where applicable)",
    description:
      "Companies in prescribed industries (and meeting the turnover threshold of ₹100 crore or more) must appoint a cost auditor and conduct a cost audit, with the cost audit report filed.",
    legalRef: "Sec 148; Companies (Cost Audit) Rules 2014",
    source: "MCA",
    frequency: "Annual",
    severity: "high",
    verification: "Check the cost auditor appointment and the cost audit report filing (Form CRA-2) for companies within the scope.",
    risk: "Failure to conduct cost audit attracts penalties under Sec 148(8).",
  },
  {
    id: "audit-internal-control",
    category: "Accounts, Audit & Financial Statements",
    title: "Internal financial controls and internal audit adequate",
    description:
      "The board must ensure that adequate internal financial controls and an internal audit system are in place, and the auditor must report on the adequacy of internal controls (CoARO 2020 para 3(i) / 3(xvii)).",
    legalRef: "Sec 143(2); CoARO 2020; Sec 134(3)(p)",
    source: "Manual",
    frequency: "Annual / continuous",
    severity: "medium",
    verification: "Review the internal audit reports, control deficiency notes and the auditor's observations.",
    risk: "Weak internal controls lead to qualified audit findings and increase the risk of fraud/errors.",
  },

  // ------------------------------------------------------------------
  // 6. Registers, Records & Minutes
  // ------------------------------------------------------------------
  {
    id: "reg-directors",
    category: "Registers, Records & Minutes",
    title: "Register of directors & KMP (and their shareholding) maintained",
    description:
      "A register of directors and KMP, containing their particulars, appointments and shareholding, must be maintained at the registered office and kept up to date (Sec 170).",
    legalRef: "Sec 170, 170(1A)",
    source: "Manual",
    frequency: "Continuous / verified annually",
    severity: "medium",
    verification: "Inspect the register of directors and compare with DIR-12 filings and DIN records.",
    risk: "Failure to maintain the register attracts penalties and secretarial audit findings.",
  },
  {
    id: "reg-charges",
    category: "Registers, Records & Minutes",
    title: "Register of charges maintained and open to inspection",
    description:
      "The register of charges must contain all charges requiring registration, particulars of the instruments, and be open to inspection by members/creditors without charge.",
    legalRef: "Sec 79, 81, 82, 85",
    source: "Manual",
    frequency: "Continuous / on inspection",
    severity: "medium",
    verification: "Inspect the register of charges at the registered office and reconcile with MCA charge filings.",
    risk: "Defects in the register can render charges unenforceable and attract penalties.",
  },
  {
    id: "reg-debenture",
    category: "Registers, Records & Minutes",
    title: "Register of debenture holders maintained (where debentures issued)",
    description:
      "Where the company has issued debentures, a register of debenture holders must be maintained at the registered office with the prescribed particulars.",
    legalRef: "Sec 85",
    source: "Manual",
    frequency: "Continuous",
    severity: "medium",
    verification: "Inspect the register of debenture holders where applicable.",
    risk: "Failure to maintain the register attracts penalties; affects debentureholder protections.",
  },
  {
    id: "reg-rpts",
    category: "Registers, Records & Minutes",
    title: "Register of related party contracts maintained",
    description:
      "A register of all related party contracts (with the prescribed particulars) must be kept at the registered office and placed before the board for approval.",
    legalRef: "Sec 188(2); Companies (Accounts) Rules 2014, Rule 15",
    source: "Manual",
    frequency: "Continuous / on every transaction",
    severity: "high",
    verification: "Inspect the register of related party contracts and reconcile with the financials and board minutes.",
    risk: "Unrecorded related party transactions attract penalties under Sec 188 and audit qualification.",
  },
  {
    id: "reg-minutes-books",
    category: "Registers, Records & Minutes",
    title: "Minutes books of board and general meetings properly kept",
    description:
      "Minutes of every board and general meeting must be recorded in bound books, signed and confirmed, and kept at the registered office for the prescribed period.",
    legalRef: "Sec 118, 173(5), 174",
    source: "Manual",
    frequency: "Continuous",
    severity: "medium",
    verification: "Inspect the minutes books for completeness, sequential numbering, signatures and confirmations.",
    risk: "Improper minutes are invalid and attract penalties under Sec 118.",
  },

  // ------------------------------------------------------------------
  // 7. Dividend & Distributions
  // ------------------------------------------------------------------
  {
    id: "div-declaration",
    category: "Dividend & Distributions",
    title: "Dividend declared only out of available profits",
    description:
      "Dividend must be declared and paid only out of the profits of the company for the financial year or out of the profits of any previous financial year/reserves, and not out of capital.",
    legalRef: "Sec 123",
    source: "Manual",
    frequency: "On declaration of dividend",
    severity: "high",
    verification: "Check the AGM resolution, the profit position, and the source of the dividend.",
    risk: "Dividend declared out of capital is illegal; directors are personally liable to repay (Sec 123(5)).",
  },
  {
    id: "div-payment",
    category: "Dividend & Distributions",
    title: "Dividend paid / unpaid dividend handled correctly",
    description:
      "Dividend must be paid within the prescribed time; any unpaid/unclaimed dividend must be transferred to the Unpaid Dividend Fund within 30 days and disclosed to the board.",
    legalRef: "Sec 123(2), 124, 127",
    source: "Manual",
    frequency: "On dividend payment",
    severity: "medium",
    verification: "Check payment records, unpaid dividend register and transfers to the Unpaid Dividend Fund.",
    risk: "Mismanagement of unpaid dividend attracts penalties and interest (Sec 127).",
  },

  // ------------------------------------------------------------------
  // 8. Related Party Transactions & Loans
  // ------------------------------------------------------------------
  {
    id: "rpt-approval",
    category: "Related Party Transactions & Loans",
    title: "Related party contracts approved and disclosed",
    description:
      "All related party contracts must be approved by the board (or audit committee, as applicable), recorded in the register, and disclosed in the financial statements as required.",
    legalRef: "Sec 177, 188; Companies (Accounts) Rules 2014, Rule 15; LODR (listed)",
    source: "Manual",
    frequency: "On every related party transaction",
    severity: "high",
    verification: "Cross-check the register, board/audit committee minutes, and financial statement disclosures.",
    risk: "Unauthorised related party transactions are voidable and attract penalties under Sec 188.",
  },
  {
    id: "loan-directors",
    category: "Related Party Transactions & Loans",
    title: "Loans to directors / companies controlled by them — prohibition & compliance",
    description:
      "Loans to directors, their relatives or companies controlled by them are generally prohibited (except the specified exceptions under Sec 185); any such loan must comply with the conditions and be disclosed.",
    legalRef: "Sec 185, 186; Companies (Accounts) Rules 2014, Rule 15A",
    source: "Manual",
    frequency: "Continuous / on any such transaction",
    severity: "high",
    verification: "Review the loan register, board approvals and exceptions, and the financial statements.",
    risk: "Prohibited loans attract penalties under Sec 185(4); the loan is recoverable by the company.",
  },
  {
    id: "loan-register",
    category: "Related Party Transactions & Loans",
    title: "Register of loans, investments and guarantees maintained",
    description:
      "A register of loans and investments, and guarantees given, must be maintained at the registered office with the prescribed particulars (Sec 186(2)).",
    legalRef: "Sec 186(2), 186(4)",
    source: "Manual",
    frequency: "Continuous",
    severity: "medium",
    verification: "Inspect the register of loans and investments and reconcile with the balance sheet.",
    risk: "Failure to maintain the register attracts penalties; limits on loans/investments may be breached.",
  },

  // ------------------------------------------------------------------
  // 9. Secretarial Standards & Internal Control
  // ------------------------------------------------------------------
  {
    id: "sec-standards",
    category: "Secretarial Standards & Internal Control",
    title: "Secretarial Standards issued by ICSI are complied with",
    description:
      "The company must comply with the Secretarial Standards issued by the Institute of Company Secretaries of India (ICSI) on board meetings, general meetings, minutes, registers and other matters, as directed by the Central Government.",
    legalRef: "Sec 118(1), 118(2); Secretarial Standards (ICSI)",
    source: "Manual",
    frequency: "Continuous",
    severity: "medium",
    verification: "Review compliance with ICSI secretarial standards through the secretarial audit report and internal review.",
    risk: "Non-compliance with secretarial standards is a secretarial audit finding and attracts penalties.",
  },
  {
    id: "sec-internal-audit",
    category: "Secretarial Standards & Internal Control",
    title: "Internal audit / secretarial audit system in place",
    description:
      "An internal audit (financial and secretarial) system must be in place as approved by the board, with the audit committee reviewing the internal audit reports.",
    legalRef: "Sec 134(3)(p), 177; CoARO 2020",
    source: "Manual",
    frequency: "Annual / quarterly review",
    severity: "medium",
    verification: "Review the internal audit plan, reports and the audit committee's review of them.",
    risk: "Absence of an internal audit system is a control deficiency noted by auditors and the board.",
  },
  {
    id: "sec-compliance-system",
    category: "Secretarial Standards & Internal Control",
    title: "Compliance management system / legal & regulatory watch",
    description:
      "The company should maintain a compliance calendar and a system for tracking statutory deadlines, filings and regulatory changes, with designated responsibility.",
    legalRef: "Sec 134(3)(p), 165, 186; SEBI LODR (listed)",
    source: "Manual",
    frequency: "Continuous",
    severity: "low",
    verification: "Review the compliance calendar, filing tracker and the responsibility matrix.",
    risk: "Missed compliance deadlines are the most common cause of defaults and penalties.",
  },

  // ------------------------------------------------------------------
  // 10. SEBI & Listing Compliance (Listed Companies)
  // ------------------------------------------------------------------
  {
    id: "sebi-lodr-periodic",
    category: "SEBI & Listing Compliance (Listed Companies)",
    title: "Periodic disclosures filed under LODR (quarterly/half-yearly/annual)",
    description:
      "A listed company must file all periodic disclosures — quarterly/half-yearly/annual financial results, the annual report, and other forms — within the timelines prescribed under the SEBI (Listing Obligations and Disclosure Requirements) Regulations 2015.",
    legalRef: "SEBI LODR 2015, Chapter II, Part A & B (Reg 3, 52 etc.)",
    source: "NSE",
    frequency: "Quarterly / half-yearly / annual",
    severity: "high",
    verification: "Check filings on PAR/SEBI/NSE/BSE and the listed company's disclosures page.",
    risk: "Late/non-filing attracts LODR violations, monetary penalties and suspension of trading.",
  },
  {
    id: "sebi-lodr-governance",
    category: "SEBI & Listing Compliance (Listed Companies)",
    title: "LODR corporate governance requirements met",
    description:
      "Listed companies must comply with LODR governance requirements: board composition, committee constitution (audit, nomination & remuneration, risk management), related party transaction policy, code of conduct, and the whistle-blower policy.",
    legalRef: "SEBI LODR 2015, Part I Chapter II; Reg 17, 17A, 21",
    source: "NSE",
    frequency: "Continuous / annual verification",
    severity: "high",
    verification: "Check the LODR compliance certificate/annual compliance report filed and committee functioning.",
    risk: "Non-compliance with LODR attracts penalties and is a secretarial/listed-company audit finding.",
  },
  {
    id: "sebi-insider",
    category: "SEBI & Listing Compliance (Listed Companies)",
    title: "Insider trading regulations complied with",
    description:
      "The company, its promoters, directors, officers and connected persons must comply with the SEBI (Prohibition of Insider Trading) Regulations 2015 — including the trading window, code of internal control, and disclosure of trading by insiders.",
    legalRef: "SEBI (Prohibition of Insider Trading) Regulations 2015, Reg 5, 6, 19",
    source: "NSE",
    frequency: "Continuous / on trading by insiders",
    severity: "high",
    verification: "Review the trading window closure, insider list, disclosures (Forms 3A/4/5) and the internal code of control.",
    risk: "Insider trading violations attract heavy SEBI penalties and criminal liability.",
  },
  {
    id: "sebi-material-events",
    category: "SEBI & Listing Compliance (Listed Companies)",
    title: "Material events disclosed to the exchange promptly",
    description:
      "All material events (as per the LODR Regulations) must be disclosed to the stock exchanges within the prescribed time from the event.",
    legalRef: "SEBI LODR 2015, Reg 26",
    source: "NSE",
    frequency: "Event-based",
    severity: "high",
    verification: "Review the material event disclosures on NSE/BSE and compare with the internal event log.",
    risk: "Failure to disclose material events attracts LODR violations and penalties.",
  },
  {
    id: "sebi-brsr",
    category: "SEBI & Listing Compliance (Listed Companies)",
    title: "BRSR / sustainability report filed (top 1000 listed companies)",
    description:
      "The top 1,000 listed companies (by market capitalisation) must file the Business Responsibility and Sustainability Report (BRSR) core and comprehensive, as per the SEBI BRSR Regulations 2021.",
    legalRef: "SEBI (Business Responsibility & Sustainability Reporting) Regulations 2021, Reg 5, 6",
    source: "NSE",
    frequency: "Annual",
    severity: "medium",
    verification: "Check the BRSR filing on the company's website/exchange portal.",
    risk: "Non-filing attracts LODR/BRSR violations and non-compliance penalties.",
  },
  {
    id: "sebi-shareholding",
    category: "SEBI & Listing Compliance (Listed Companies)",
    title: "Shareholding pattern and public shareholding compliance",
    description:
      "Listed companies must comply with the minimum public shareholding requirement (25% for most companies) and file the shareholding pattern as per LODR.",
    legalRef: "SEBI LODR 2015, Reg 35; SEBI (Minimum Public Shareholding) Regulations",
    source: "NSE",
    frequency: "Quarterly",
    severity: "medium",
    verification: "Check the quarterly shareholding pattern filings and the public shareholding percentage.",
    risk: "Non-compliance with public shareholding norms attracts penalties and dilution obligations.",
  },

  // ------------------------------------------------------------------
  // 11. FEMA & Foreign Investment
  // ------------------------------------------------------------------
  {
    id: "fema-foreign-securities",
    category: "FEMA & Foreign Investment",
    title: "Foreign securities transactions reported (Form FC-G / FC-NRB)",
   description:
      "Any acquisition/transfer of foreign securities by an Indian company must be reported to the Reserve Bank of India on Form FC-G (by an Indian company) within the prescribed time.",
    legalRef: "FEMA 1999, Sec 5; FEMA (Acquisition & Transfer of Immovable Property in India, etc.) Regulations",
    source: "Manual",
    frequency: "On every foreign securities transaction",
    severity: "medium",
    verification: "Check the FC-G/FC-NRB filings and the foreign investment register.",
    risk: "Non-reporting attracts RBI penalties under FEMA and can block future foreign investment.",
  },
  {
    id: "fema-foreign-debt",
    category: "FEMA & Foreign Investment",
    title: "External commercial borrowings (ECB) / foreign debt reported",
    description:
      "Any ECB or other foreign debt must comply with the RBI's ECB framework and be reported on the prescribed form (FC-M/FC-G) within the prescribed time.",
    legalRef: "FEMA 1999, Sec 5, 6; RBI ECB Guidelines",
    source: "Manual",
    frequency: "On every ECB / foreign debt",
    severity: "medium",
    verification: "Check ECB approvals/reporting and compliance with the RBI's framework.",
    risk: "Non-compliance with ECB rules attracts RBI penalties and may require repatriation/penalty payments.",
  },
  {
    id: "fema-fdi",
    category: "FEMA & Foreign Investment",
    title: "FDI compliance — sector caps, automatic/approval routes, reporting",
    description:
      "Foreign investment must comply with the FDI policy (sector caps, prohibited sectors, approval route where applicable) and all post-investment reporting (GPR/ADF filings to the RBI).",
    legalRef: "FEMA 1999, Sec 6; FDI Policy / Press Notes; RBI Master Direction on FDI",
    source: "Manual",
    frequency: "On foreign investment / annually",
    severity: "high",
    verification: "Check FDI compliance, RBI filings (GPR/ADF), and the FDI register.",
    risk: "FDI policy violations attract RBI penalties, and the investment may be required to be disinvested.",
  },
  {
    id: "fema-repatriation",
    category: "FEMA & Foreign Investment",
    title: "Repatriation of funds and foreign exchange compliance",
    description:
      "All inward/outward foreign exchange transactions must comply with FEMA and the RBI regulations, with repatriation of funds (dividend, sale proceeds, etc.) done through authorised dealers.",
    legalRef: "FEMA 1999, Sec 5, 13; RBI regulations",
    source: "Manual",
    frequency: "On every FE transaction",
    severity: "medium",
    verification: "Check the bank statements, AD bank compliance and the FEMA register.",
    risk: "FEMA violations attract penalties and can block repatriation of funds.",
  },

  // ------------------------------------------------------------------
  // 12. Tax & Other Statutes
  // ------------------------------------------------------------------
  {
    id: "tax-gst",
    category: "Tax & Other Statutes",
    title: "GST registration and returns filed",
    description:
      "The company must hold a valid GST registration (where liable) and file all GST returns (GSTR-1, GSTR-3B, GSTR-4 etc.) within the due dates.",
    legalRef: "CGST Act 2017, Sec 22-25, 39",
    source: "Manual",
    frequency: "Monthly / quarterly / annual (as applicable)",
    severity: "high",
    verification: "Check the GSTIN status, the GST returns filed and any outstanding tax liability.",
    risk: "Non-filing attracts late fees, interest and penalties under the CGST Act.",
  },
  {
    id: "tax-tds",
    category: "Tax & Other Statutes",
    title: "TDS deducted and deposited, TDS returns filed",
    description:
      "Tax deducted at source on payments (salary, interest, professional fees, rent etc.) must be deducted at the correct rate, deposited with the government and reported in the TDS return (Form 26Q/27Q/24Q).",
    legalRef: "Income Tax Act 1961, Sec 194 to 194D, 204; Rule 30",
    source: "Manual",
    frequency: "Quarterly (TDS return), monthly (deposit)",
    severity: "high",
    verification: "Check TDS deductions, deposit challans and the TDS returns; reconcile with Form 26AS.",
    risk: "Short deduction/deposit attracts interest, penalty and prosecution under the Income Tax Act.",
  },
  {
    id: "tax-income",
    category: "Tax & Other Statutes",
    title: "Income tax returns filed and tax paid",
    description:
      "The company must file its income tax returns within the due dates and pay the tax liability; advance tax and self-assessment tax payments must be made.",
    legalRef: "Income Tax Act 1961, Sec 139, 207-211",
    source: "Manual",
    frequency: "Annual (plus advance tax quarterly)",
    severity: "high",
    verification: "Check the ITR filing status and tax payments vs the computation.",
    risk: "Non-filing attracts penalties, interest and prosecution under the Income Tax Act.",
  },
  {
    id: "tax-professional",
    category: "Tax & Other Statutes",
    title: "Professional tax registration and return (state)",
    description:
      "The company must hold professional tax registration in the state(s) where it operates and file the prescribed returns/payments.",
    legalRef: "State Professional Tax Act (e.g., Delhi Profession Tax Act 1939)",
    source: "Manual",
    frequency: "Annual / as per state rules",
    severity: "medium",
    verification: "Check professional tax registration and return filings for each state.",
    risk: "Non-registration/non-payment attracts penalties under the state professional tax act.",
  },
  {
    id: "labour-pf-esi",
    category: "Tax & Other Statutes",
    title: "Provident Fund, ESI and labour compliance",
    description:
      "The company must comply with the EPF & MP Act, ESI Act, minimum wages, gratuity and other labour laws applicable to its employees.",
    legalRef: "EPF & MP Act 1952; ESI Act 1948; Minimum Wages Act 1948; Payment of Gratuity Act 1972",
    source: "Manual",
    frequency: "Monthly / annual (as applicable)",
    severity: "medium",
    verification: "Check PF/ESI deposits, returns and compliance with labour statutes.",
    risk: "Labour law violations attract penalties, attachment of assets and prosecution.",
  },
  {
    id: "tax-shop",
    category: "Tax & Other Statutes",
    title: "Shop & Establishment / local statutory registrations",
    description:
      "The company must hold the required registrations under the Shop & Establishment Act, factories act (if applicable), and other local/state statutes relevant to its business.",
    legalRef: "Shop & Establishment Act (State); Factories Act 1948 (if applicable)",
    source: "Manual",
    frequency: "Annual / on change",
    severity: "low",
    verification: "Check the state/local registrations and renewals.",
    risk: "Non-registration attracts penalties under state laws.",
  },
];

export function rulesForCategory(category: string): ChecklistRule[] {
  return CHECKLIST_RULES.filter((r) => r.category === category);
}

export function findRule(id: string): ChecklistRule | undefined {
  return CHECKLIST_RULES.find((r) => r.id === id);
}

export function ruleTitle(id: string): string {
  return findRule(id)?.title ?? id;
}
