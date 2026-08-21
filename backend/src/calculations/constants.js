/**
 * constants.js
 * Single source of truth for the OCAT scoring model.
 *
 * Reverse-engineered from PFM_Data_Analysis_sheet_Updated_New1.xlsx:
 *  - PHEData / PHEDataE : raw KoboToolbox export (profile + 50 answers V..BS)
 *  - ActiveData         : IF(LEFT(answer,1)="A",0,IF(LEFT(answer,1)="B",1,IF(LEFT(answer,1)="C",2,0)))
 *  - OCATScore          : category sums (10 questions each), total /100,
 *                         average of the five category scores (/20), RANK descending
 *  - Chart/ChartsE      : per-category N / Sum / Average and ascending RANK
 *                         (lowest average = Priority 1)
 */

const CATEGORIES = [
  { key: 'governance', short: 'Governance', en: 'CBO Governance/Administration', om: 'Gaggeessummaa Waldaa Bulchinsa Bosona', from: 1, to: 10 },
  { key: 'finance', short: 'Finance & Assets', en: 'Finance and asset management', om: 'Bulchinsaa Mallaqaa fi Qabeenyaa', from: 11, to: 20 },
  { key: 'business', short: 'Coop Business', en: "Forest Management Cooperative's Business", om: 'Hojii Daldalaa Waldaa Bulchinsa Bosonaa', from: 21, to: 30 },
  { key: 'forestManagement', short: 'Forest Mgmt', en: 'Forest Management', om: 'Kunuunsa Bosonaa', from: 31, to: 40 },
  { key: 'womenEmpowerment', short: "Women's Empowerment", en: "Women's Empowerment", om: 'Dubartoota Gahoomsuu', from: 41, to: 50 },
];

// Category column keys used in ocat_scores table / OCATScore sheet
const CATEGORY_KEYS = CATEGORIES.map((c) => c.key);

const QUESTIONS_PER_CATEGORY = 10;
const MAX_SCORE_PER_QUESTION = 2;
const MAX_SCORE_PER_CATEGORY = QUESTIONS_PER_CATEGORY * MAX_SCORE_PER_QUESTION; // 20
const MAX_TOTAL_SCORE = CATEGORIES.length * MAX_SCORE_PER_CATEGORY; // 100

/**
 * The 50 OCAT questions exactly as they appear in the workbook headers.
 * `en`  -> PHEDataE!V1:BS1   (English form)
 * `om`  -> PHEData!V1:BS1    (Afaan Oromo form)
 */
const QUESTIONS = [
  { id: 1, en: "1.How many times did the CBO present annual overall progress report (forest management and financial) to General Assembly?", om: "1. Waldaa Bulchinsa Bosona waggaa keessatti yeeroo meeqa gabaasa haala jijjirama kununsa bosonaa fi faayinaansii yaa'ii waliigalaa tiif dhiyeesse?" },
  { id: 2, en: "2.How much percentage of CBO's committees members are on their positions?", om: "2. Koree Walda bulchinsa bosona keessaa, meeqatu hojii ittigaafatamummaa isaanii irra jiruu." },
  { id: 3, en: "3.Does the CBO record members' participation in different activities?", om: "3. Walda Bulchinsa bosona hirmaanna miseensonnii hojii adda addaa keessatti hirmaatan galmeessee qabaa." },
  { id: 4, en: "4.Are CBO's executive committee members capable of organizational leadership?", om: "4. Koreen Hojii – raawwachiiftuun Walda bulchinsa bosona gaggeessummaa waldaa irratti gahumsa (danddeetti) qabuu." },
  { id: 5, en: "5.Are CBO's executive committee members capable of financial management?", om: "5. Koreen Hojii – raawwachiiftuun Waldaan Bulchinsa Bosona Bulchiinsa Maallaqaa (faayinaansii) waldaa irratti gahumsa (danddeetti) qabuu" },
  { id: 6, en: "6. Are CBO's executive committee members capable of asset management?", om: "6. Koreen Hojii – raawwachiiftuun Waldaa Bulchinsa Bosona(WBB) Bulchiinsa Qabeenyaa waldaa irratti gahumsa (danddeett i)qaabuu" },
  { id: 7, en: "7.What percentage of regular meeting plan conducted by executive committee in a year?", om: "7. Karoora walgahii idilee koree hojji-raawwachiftuu waldaa keessa waggaatti dhibbantaa/ % / meeqatuu raawwatamee" },
  { id: 8, en: "8.How proper does the CBO handle grievance/compliance?", om: "8. Walda Bulchinsa Bosona haala kamiin sirnna walitti bu'insaa fi Komii Uumamuu hiikaa." },
  { id: 9, en: "9. Do other than executive committees of the CBO exercise their role and responsibilities?", om: "9. Koree hojii raawwachiifun ala, korewwan hafan itti-gaafatamuumaa isaanii bahaa jiruu." },
  { id: 10, en: "10. Does the CBO collaboratively work with concerned government sectors?", om: "10. WBB walta'insaan Seektaroota Mootummaa dhimmi isaan ilaallatu wajjin hojjachaa jiraa." },
  { id: 11, en: "1. Does the executive committee cascaded awareness on financial and asset management for its members?", om: "1. Koree Hojii-raawwachiiftuu WBB hubannoo bulchinsa mallaqaa (fayinaansi) fi qabeenya hanga miseensotaa gadi busanii jiruu?" },
  { id: 12, en: "2.Does the CBO have all the necessary books of accounts and vouchers?", om: "2. WBB Nagayeewwan fi Harshameewwan barbaachisaa hunda ni qabuu?" },
  { id: 13, en: "3. How often monthly financial reports were submitted to woreda cooperative promotion office in a year?", om: "3. Gabaasni maallaqa fi qabeenyaa kan ji'aa, waggaa keessatti yeroo meeqa Waajjira BWHG Aanaa tiif gabafamee?" },
  { id: 14, en: "4. Was an internal financial and asset inspections conducted by inspection", om: "4. Koreen to'awanno WBB, to'annoo maallaqa fi qabeenya ni gaggeessaa ?" },
  { id: 15, en: "5. What percentage of CBO's members do have individual passbook?", om: "5. Miseensota WBB keessaa % (harka) meeqatuu herrega baankii Maqaa Waldaatiin baafamee (pass Book) dhunfaadhan qabaa." },
  { id: 16, en: "6. Is there any incidence of misuse (corruption) of CBO's property?", om: "6. Qabeenyi WBB karaa sirrii hintaaneen ykn malaamaltumaatiin qisaasameera?" },
  { id: 17, en: "7. Was CBO's assets inventory conducted in a year?", om: "7. Lakkofsii (inventory) Qabeenyaa WBB waggaan gaggeefameeraa?" },
  { id: 18, en: "8. Are the CBO's assets properly handled (by the concerned person at the right", om: "8. Qabeenya WBB haala garii ta'ee fi iddo sirri ta'etti qaama dhimmi ilaallatuun qabamee ykn kuufameeraa?" },
  { id: 19, en: "9.Does the CBO maintain or avoid damaged assets?", om: "9. WBB qabeenya midhamaa suphee ykn maqsee jiraa?" },
  { id: 20, en: "10. Does the CBO store properly functioning, CBOs store management situation?", om: "10. Mani-kuusa WBB haala gariin hojii keessa jiraa? Haala gaaritinis kununfamee jiraa?" },
  { id: 21, en: "1. Has CBO produced annual business plan and implemented?", om: "1. WBB karoora hojii daldalaa kan waggaa qophessee hojii irra Oolchee jiraa?" },
  { id: 22, en: "2. What proportion of CBOs budget allocated for business used?", om: "2. Baajata WBB keessa parsantii meeqatuu hojii dadalaa babaldhisuuf ramadamee?" },
  { id: 23, en: "3. Does the CBO run profitable business and practically benefited?", om: "3. WBB daldala bu'a qabeessa fayidaa irra argatuu sochoosaa jiraa?" },
  { id: 24, en: "4. Does the CBO share dividend to its members this year?", om: "4. WBB bu'aa qulqulluu miseensota isaatiif qoodee jiraa?" },
  { id: 25, en: "5. Number of businesses owned by individuals or groups with the support of CBO?", om: "5. Deeggarsaa Madda galii adda addaa WBBtiin Uumamee namoonni dhuunfaa ykn gareedhan galii adda addaa argatan meeqatu jira?" },
  { id: 26, en: "6. Is there any new fixed asset avail by the CBO (by its own) for further business development?", om: "6. Hojii dadalaa WBB guddisuuf jeeha qabeenyi dhaabbataan waldichi horatee jiraa?" },
  { id: 27, en: "7.How many people do get employment/job opportunity by CBO?", om: "7. WBB yoo xiqqaatee carra hojii hanga ji'a sadiif ta'u qaxarrii Uumeeraa?" },
  { id: 28, en: "8.Did the CBO develop diversified business strategies?", om: "8. WBB hojii tarsiimo madda galii gara garaa Uummatanii hojii irra Oolchanii jiru?" },
  { id: 29, en: "9.How many members of the CBO do get access to technologies provided by CBO?", om: "9. Miseensota waldaa keessaa meeqatu meeshaa teeknoloojii waldaan dhiyeessu fudhatee itti fayyadamuuf carraa argatee?*" },
  { id: 30, en: "10. What special treatment strategy does the CBO effected on the destitute", om: "10. WBB miseensota isa harka qal'eeyyii ta'aniif deegarsa goodhuf tarsimoon addaa isaan itti fayyadamaan maali?*" },
  { id: 31, en: "1.Does the CBO produce annual forest management plan?", om: "1. WBB karoora bulchinsa bosona kan waggaa ni qopheessa ykn ni baafataa?" },
  { id: 32, en: "2.By whom was annual forest management plan approved?", om: "2. Karoora Kunuunsa Bosonaa Waggaa Waldaan qopheessu Eenuytu mirkaneessa?" },
  { id: 33, en: "3. How many hectares of seedlings was planted by forest management cooperative within the last one year (within JFM area)?", om: "3. Wagga darbee keessatti waldaan Biqiltuu heektaara meeqqa daangaa Bosona Waldaa keessatti dhaabee?" },
  { id: 34, en: "4. How many percent of the CBO members have established woodlot (minimum wood lot size 0.125 ha/person)?", om: "4. Meseesota waldaa keessa %taa /dhibbantaa meeqatuu biqiltuu dhuunfaa isaatin dawoo isaatitti dhaabbe (yooxiqaatee heek 0.125 kan ta'u)" },
  { id: 35, en: "5. Does compartment committee keep records of people who participated in forest management activities and report to CBO's executive Committee?", om: "5. Koreen Daree/Tarree hojii hirmaanna miseensonni misooma bosonaa irratti taasisan koree hojii raawwachiftuu waldaatiif gabaasu?" },
  { id: 36, en: "6. What percentage of CBO's members was provided awareness about forest fire protection during dry seasons?", om: "6. Miseensota Waldaa keessa parsantaa/ dhibbantaa meeqaaf hubbanno haala ittisa balaa ibidda bosonaa yeroo bonaa argatee/ kennameefi" },
  { id: 37, en: "7. What percentage of overall forest monitoring plan was conducted and reported by executive committee to concerned woreda government office?", om: "7. Karoora To'annoo bosona kan waliigalaa keessa %taa/ dhibbantaa meeqatu raawwatamee gabaasni koree hojii raawwachiiftuu waldaatiin qaamma Aanaa dhimmi ilaallatuuf gaabaafamee?" },
  { id: 38, en: "8. How is the overall trend of causes of deforestation?", om: "8. Muuxannoon haala macaatii Bosonaa maal fakaataa?" },
  { id: 39, en: "9. Does the CBO implement forest management plan according to the guideline?", om: "9. WBB karoora Misooma Bosonaa Haalaa qajeelchaa/guideline/ Misooma Bosnonaatiin Hojii irra Oolchaa?" },
  { id: 40, en: "10. Does the CBO has functional tree seedling nursery?", om: "10. Buufanni Biqiltuu WBB Hojii bu'aa qabu Eegalee jiraa?" },
  { id: 41, en: "1.The proportion of women to men in getting opportunity of any quota based capacity building activities (women: men)?", om: "1. Baayyinna Dubartoota leenjii humnna dadeetti cimsuu kennamuu kamuu keessatti hirmaatan keessa dhiiran walbira qabamanii yoo ilaalaman dubarti/dhiraa hagam." },
  { id: 42, en: "2.What is the ratio of CBO's women from the seven members of executive committee (women: men)?", om: "2. Koree Hojii raawwachiftuu waldaa 7(torbban) keessa madaalliin dubartii : dhiira Meeqaa" },
  { id: 43, en: "3. What is the total proportion of women representation in different committees of forest CBO's?", om: "3. Koree Waliigalaa waldaa keessa dubartoonni parsantaa/dhibbantaa meeqaa?" },
  { id: 44, en: "4. What is the proportion of women from total Village Saving and Lending Association (VSLA) members have got credit access this year?", om: "4. Dubartoota Miseenssa Waldaa Qusannaa fi Liqii gandaa (VSLA) keessa madalliin dubartoota bara kanatti liqii argataan meeqaa?" },
  { id: 45, en: "5. What is the proportion of women that organized as VSLA group against the total women members in the CBO?", om: "5. Dubartoota Meseensa WBB ta'an keessaa % meeqatuu waldaa kununsaa fi liqii gandaatti (VSLA) gurmaayee?" },
  { id: 46, en: "6. What is the level of women participation in decision making process during meetings (quality)?", om: "6. Hirmaanna dubartoota murtii walgayii WBB murtawu keessatti qaban sadarkaa maal irra jiraa?" },
  { id: 47, en: "7.Number of women received technologies from CBO with fair price to decrease burden?", om: "7. Laakkofsa dubartoota teeknoolojii haarawa waldaa irra gatii gaariidhaan fudhatanii dhibbaa hojii isaan irra jiruu hirdhisan meeqaa?" },
  { id: 48, en: "8.What percentage of women participated in forest management activities from the total women members in CBO?", om: "8. Dubartoota miseensa WBB ta'e keessa parsantaa meeqaatu hojii kunuunssa bosonaa keessatti hirmaatee?" },
  { id: 49, en: "9. What is the percent of women from total CBO's members?", om: "9. Miseenssa waliigalaa WBB keessaa baayinni dubartootaa Parsantaa/Dhibbantaa meeqaa?" },
  { id: 50, en: "10. Does the CBO hold meetings and forest conservation on a day and place suitable for women?", om: "10. WBB walgahii fi kununsa bosonaa guyyaa fi iddo dubartootaf mijaayaa ta'etti gaggeessaa?" },
];

// Question field names on phe_data table / API payloads
const QUESTION_FIELDS = QUESTIONS.map((q) => `q${q.id}`);

module.exports = {
  CATEGORIES,
  CATEGORY_KEYS,
  QUESTIONS,
  QUESTION_FIELDS,
  QUESTIONS_PER_CATEGORY,
  MAX_SCORE_PER_QUESTION,
  MAX_SCORE_PER_CATEGORY,
  MAX_TOTAL_SCORE,
};
