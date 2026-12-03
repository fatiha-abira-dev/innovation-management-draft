/** Canonical English source snapshot transcribed from ICESCO, Development Challenges of ICESCO Member States (2026).
 * Challenge descriptions and goal-level figures are preserved as source data; no live updates or calls are implied.
 */
export const ICESCO_SOURCE = { document: 'Development Challenges of ICESCO Member States', referenceYear: 2026 } as const;

export interface IcescoChallenge { sdg: number; number: number; title: string; description: string; sourcePage: number; countriesMentioned: string[]; sourceRef: string }
export interface IcescoGoalSnapshot { sdg: number; name: string; memberStateAverage: number; worldAggregate: number; countriesAssessed: number; ratings: { red: number; orange: number; yellow: number; green: number; grey: number }; decreasingTrendCount: number; referenceYear: number; sourcePage: number }
export interface IcescoIndicator { sdg: number; name: string; dataCount: string; red: string; orange: string; yellow: string; green: string; worsening?: string; median: string; sourcePage: number; sourceTable: number }

export const ICESCO_2026_CHALLENGES: IcescoChallenge[] = [
  {
    "sdg": 1,
    "number": 1,
    "title": "Persistent extreme poverty, concentrated in Sub-Saharan Member States",
    "description": "18 of the 45 Member States with data are rated red on the US$3.00/day poverty line (16 in Sub-Saharan Africa, plus Afghanistan and Yemen). Rates reach 59.9% in Niger, 51.8% in Chad and 50.9% in Yemen, against an SDSN green threshold of 2%. The Member State median is 8.9%.",
    "sourcePage": 4,
    "countriesMentioned": [
      "AFG",
      "NER",
      "YEM",
      "TCD"
    ]
  },
  {
    "sdg": 1,
    "number": 2,
    "title": "A large population living just above the extreme poverty line",
    "description": "At the higher US$4.20/day line, the number of Member States rated red rises from 18 to 25, adding Côte d'Ivoire, Djibouti, Guinea, Mauritania, Pakistan, Syria and Tajikistan. The median rate is 17.0%, and it exceeds 65% in Sudan, Chad and Niger. These households are highly exposed to price, climate and conflict shocks.",
    "sourcePage": 4,
    "countriesMentioned": [
      "CIV",
      "MRT",
      "TJK",
      "DJI",
      "PAK",
      "GIN",
      "NER",
      "SDN",
      "SYR",
      "TCD"
    ]
  },
  {
    "sdg": 1,
    "number": 3,
    "title": "Poverty reduction reversing in crisis-affected Member States",
    "description": "11 Member States have a decreasing SDG 1 trend: Afghanistan, Chad, Gambia, Iraq, Jordan, Lebanon, Nigeria, Sudan, Suriname, Syria and Yemen. Poverty at US$4.20/day is rising in 10 Member States, and 18 are stagnating.",
    "sourcePage": 4,
    "countriesMentioned": [
      "AFG",
      "SUR",
      "LBN",
      "NGA",
      "GMB",
      "JOR",
      "SDN",
      "SYR",
      "YEM",
      "TCD",
      "IRQ"
    ]
  },
  {
    "sdg": 1,
    "number": 4,
    "title": "No internationally comparable poverty data for seven Member States",
    "description": "Bahrain, Brunei, Guyana, Kuwait, Libya, Oman and Saudi Arabia have no SDG 1 score because recent household survey data are unavailable. This is a monitoring gap, not evidence that poverty is absent.",
    "sourcePage": 4,
    "countriesMentioned": [
      "SAU",
      "BHR",
      "GUY",
      "KWT",
      "BRN",
      "LBY",
      "OMN"
    ]
  },
  {
    "sdg": 2,
    "number": 1,
    "title": "Unsustainable and low-productivity agriculture",
    "description": "No Member State is rated green on progress towards productive and sustainable agriculture: 12 are red and 34 orange. The median score is 2.86 on a 1–5 scale, against a green threshold of 4.5, and it is worsening in 19 Member States.",
    "sourcePage": 5,
    "countriesMentioned": []
  },
  {
    "sdg": 2,
    "number": 2,
    "title": "Chronic child undernutrition (stunting)",
    "description": "Stunting among children under five is rated red (above 15%) in 29 Member States: 20 in Sub-Saharan Africa and 6 in Asia, including Bangladesh, Indonesia, Malaysia and Pakistan. The highest rates are in Yemen (48.5%), Niger (47.7%) and Afghanistan (44.6%).",
    "sourcePage": 5,
    "countriesMentioned": [
      "AFG",
      "BGD",
      "IDN",
      "MYS",
      "PAK",
      "NER",
      "YEM"
    ]
  },
  {
    "sdg": 2,
    "number": 3,
    "title": "Poor diet quality among young children",
    "description": "Minimum dietary diversity for children aged 6–23 months is below 30% (red) in 27 of the 43 Member States with data; the median is 26.5%. The lowest levels are in Guinea-Bissau (8.1%), Uganda (10.0%) and Guinea (11.1%).",
    "sourcePage": 5,
    "countriesMentioned": [
      "GNB",
      "GIN",
      "UGA"
    ]
  },
  {
    "sdg": 2,
    "number": 4,
    "title": "Acute hunger and wasting in conflict-affected and fragile Member States",
    "description": "Undernourishment is rated red in 13 Member States, reaching 53.2% in Somalia, 39.0% in Syria and 32.0% in Chad. Child wasting is red in 11, with the highest levels in Yemen (16.8%), Sudan (16.3%) and Somalia (14.3%).",
    "sourcePage": 5,
    "countriesMentioned": [
      "SOM",
      "SDN",
      "SYR",
      "YEM",
      "TCD"
    ]
  },
  {
    "sdg": 2,
    "number": 5,
    "title": "Rapidly rising adult obesity",
    "description": "Obesity is rated red (above 25% of adults) in 19 Member States, 13 of them in the Middle East and North Africa. It exceeds 40% in Egypt (44.3%), Qatar (43.1%) and Kuwait (41.4%), and the trend is worsening in 45 of 52 Member States. Syria and Libya face both high obesity and high undernourishment.",
    "sourcePage": 5,
    "countriesMentioned": [
      "KWT",
      "EGY",
      "LBY",
      "QAT",
      "SYR"
    ]
  },
  {
    "sdg": 2,
    "number": 6,
    "title": "Low cereal yields",
    "description": "Cereal yields are below 1.5 tonnes per hectare (red) in 16 Member States. The lowest are in Sudan (0.45), Niger (0.49) and Somalia (0.50), and yields are declining in 14 Member States.",
    "sourcePage": 5,
    "countriesMentioned": [
      "SOM",
      "NER",
      "SDN"
    ]
  },
  {
    "sdg": 3,
    "number": 1,
    "title": "High maternal and newborn mortality",
    "description": "Maternal mortality is rated red (above 140 per 100,000 live births) in 24 Member States, 21 of them in Sub-Saharan Africa. It reaches 993 in Nigeria, 748 in Chad and 563 in Somalia, against a green threshold of 70. Neonatal mortality is red in 23 Member States and highest in Nigeria (39.1 per 1,000), Pakistan (36.1) and Somalia (34.2).",
    "sourcePage": 7,
    "countriesMentioned": [
      "PAK",
      "NGA",
      "SOM",
      "TCD"
    ]
  },
  {
    "sdg": 3,
    "number": 2,
    "title": "Under-five mortality still high, despite improvement",
    "description": "Under-five mortality exceeds 50 per 1,000 live births (red) in 16 Member States, above 100 in Nigeria (115.7), Niger (110.7) and Somalia (101.1). Trends are positive: 44 Member States are on track or moderately improving.",
    "sourcePage": 7,
    "countriesMentioned": [
      "NGA",
      "SOM",
      "NER"
    ]
  },
  {
    "sdg": 3,
    "number": 3,
    "title": "Incomplete health service coverage",
    "description": "The universal health coverage index is below 60 (red) in 25 Member States, with Chad (26) and Somalia (30) lowest. It is stagnating in 30 and decreasing in 12 Member States. Births attended by skilled personnel are red in 22, falling to 31.9% in Somalia, 43.7% in Niger and 45.7% in Nigeria.",
    "sourcePage": 7,
    "countriesMentioned": [
      "NGA",
      "SOM",
      "NER",
      "TCD"
    ]
  },
  {
    "sdg": 3,
    "number": 4,
    "title": "Falling childhood vaccination coverage",
    "description": "Fewer than 80% of infants receive the two WHO-recommended vaccines in 20 Member States (red), as low as 39% in Sudan, 41% in Yemen and 44% in Benin. Coverage is decreasing in 15 Member States.",
    "sourcePage": 7,
    "countriesMentioned": [
      "BEN",
      "SDN",
      "YEM"
    ]
  },
  {
    "sdg": 3,
    "number": 5,
    "title": "Heavy burden of tuberculosis",
    "description": "Tuberculosis incidence exceeds 75 per 100,000 (red) in 21 Member States. The highest rates are in Djibouti (495), Indonesia (382) and Sierra Leone (372).",
    "sourcePage": 7,
    "countriesMentioned": [
      "SLE",
      "IDN",
      "DJI"
    ]
  },
  {
    "sdg": 3,
    "number": 6,
    "title": "Road traffic deaths across all income levels",
    "description": "Traffic deaths exceed 17 per 100,000 (red) in 27 Member States: 16 in Sub-Saharan Africa and 8 in the Middle East and North Africa, including Saudi Arabia, Iran, Iraq, Libya, Morocco and Algeria. The highest rates are in Guinea (37.4), Libya (34.0) and Guinea-Bissau (30.5), and they are increasing in 11 Member States.",
    "sourcePage": 7,
    "countriesMentioned": [
      "GNB",
      "SAU",
      "DZA",
      "MAR",
      "GIN",
      "LBY",
      "IRN",
      "IRQ"
    ]
  },
  {
    "sdg": 3,
    "number": 7,
    "title": "High adolescent fertility",
    "description": "The adolescent birth rate exceeds 50 per 1,000 women aged 15–19 (red) in 26 Member States, reaching 150 in Niger, 145 in Mali and 138 in Chad.",
    "sourcePage": 7,
    "countriesMentioned": [
      "NER",
      "TCD",
      "MLI"
    ]
  },
  {
    "sdg": 3,
    "number": 8,
    "title": "Low and declining subjective well-being",
    "description": "Average life satisfaction is below 5 out of 10 (red) in 28 Member States, including seven in the Middle East and North Africa. It is lowest in Afghanistan (1.45), Sierra Leone (3.25) and Syria (3.46), and it is declining in 15 Member States.",
    "sourcePage": 7,
    "countriesMentioned": [
      "SLE",
      "AFG",
      "SYR"
    ]
  },
  {
    "sdg": 4,
    "number": 1,
    "title": "Limited access to early childhood education",
    "description": "Participation in pre-primary learning is below 70% (red) in 27 of the 47 Member States with data. These include nine Middle East and North Africa Member States (Egypt, Iran, Iraq, Jordan, Kuwait, Saudi Arabia, Syria, Tunisia and Yemen), so the gap is not limited to low-income countries. Participation is 3.4% in Yemen, 11.4% in Tajikistan and 16.0% in Burkina Faso, and it is decreasing in 9 Member States.",
    "sourcePage": 9,
    "countriesMentioned": [
      "BFA",
      "SAU",
      "TJK",
      "TUN",
      "JOR",
      "KWT",
      "EGY",
      "SYR",
      "YEM",
      "IRN",
      "IRQ"
    ]
  },
  {
    "sdg": 4,
    "number": 2,
    "title": "Large numbers of students not completing lower secondary education",
    "description": "The lower-secondary completion rate is below 75% (red) in 26 of the 48 Member States with data; the median is 66.4%. It is lowest in Niger (11.9%), Chad (18.4%) and Uganda (26.3%).",
    "sourcePage": 9,
    "countriesMentioned": [
      "UGA",
      "NER",
      "TCD"
    ]
  },
  {
    "sdg": 4,
    "number": 3,
    "title": "Children out of primary school, with enrolment falling in several Member States",
    "description": "Net primary enrolment is below 80% (red) in 13 Member States, including Sudan (56.2%), Niger (59.6%) and Burkina Faso (65.7%). Enrolment is decreasing in 10 Member States.",
    "sourcePage": 9,
    "countriesMentioned": [
      "BFA",
      "NER",
      "SDN"
    ]
  },
  {
    "sdg": 4,
    "number": 4,
    "title": "Youth illiteracy in the Sahel and West Africa",
    "description": "Youth literacy is below 85% (red) in 19 Member States, 17 of them in Sub-Saharan Africa. It is lowest in Chad (45.1%), Mali (50.3%) and Niger (53.9%).",
    "sourcePage": 9,
    "countriesMentioned": [
      "NER",
      "TCD",
      "MLI"
    ]
  },
  {
    "sdg": 4,
    "number": 5,
    "title": "Education disrupted by conflict and crisis",
    "description": "Lebanon, Sudan, Syria and Yemen are rated red on both primary enrolment and lower-secondary completion, showing an education system under strain at every level.",
    "sourcePage": 9,
    "countriesMentioned": [
      "LBN",
      "SDN",
      "SYR",
      "YEM"
    ]
  },
  {
    "sdg": 4,
    "number": 6,
    "title": "No measure of learning quality for Member States",
    "description": "Three Member States lack enough data for an SDG 4 score, and the only learning-outcome indicator in the database (PISA) is collected for OECD countries only. The dashboard therefore measures access and completion, but not whether students are learning.",
    "sourcePage": 9,
    "countriesMentioned": []
  },
  {
    "sdg": 5,
    "number": 1,
    "title": "Unmet demand for modern family planning",
    "description": "Fewer than 60% of women's family planning needs are met with modern methods (red) in 31 of 51 Member States. This spans every region, including Malaysia, Maldives, Oman and Saudi Arabia. The lowest levels are in Somalia (9.8%), Chad (26.8%) and Comoros (27.8%), and 40 Member States are stagnating.",
    "sourcePage": 10,
    "countriesMentioned": [
      "SAU",
      "MYS",
      "MDV",
      "COM",
      "SOM",
      "TCD",
      "OMN"
    ]
  },
  {
    "sdg": 5,
    "number": 2,
    "title": "Very low and declining female labour force participation",
    "description": "Women's labour force participation is below half that of men (red) in 21 Member States, 13 of them in the Middle East and North Africa. The ratio is 7.3% in Afghanistan, 7.6% in Yemen and 15.1% in Iraq, and it is worsening in 22 Member States.",
    "sourcePage": 10,
    "countriesMentioned": [
      "AFG",
      "YEM",
      "IRQ"
    ]
  },
  {
    "sdg": 5,
    "number": 3,
    "title": "Under-representation of women in parliament",
    "description": "Women hold fewer than 20% of parliamentary seats (red) in 24 Member States. There are no women in parliament in Yemen and Oman, and 3.1% in Kuwait. Only Senegal (41.2%) and the United Arab Emirates (50.0%) reach the 40% green threshold.",
    "sourcePage": 10,
    "countriesMentioned": [
      "ARE",
      "SEN",
      "KWT",
      "YEM",
      "OMN"
    ]
  },
  {
    "sdg": 5,
    "number": 4,
    "title": "Gender gaps in education",
    "description": "Women's average years of schooling are below 75% of men's (red) in 22 Member States, 18 of them in Sub-Saharan Africa. The ratio is about 30% in Afghanistan and Somalia and 37.6% in Chad.",
    "sourcePage": 10,
    "countriesMentioned": [
      "AFG",
      "SOM",
      "TCD"
    ]
  },
  {
    "sdg": 5,
    "number": 5,
    "title": "Broad stagnation on gender equality",
    "description": "42 of 52 Member States are stagnating on SDG 5 and none is on track. 36 face major challenges and none has achieved the goal.",
    "sourcePage": 10,
    "countriesMentioned": []
  },
  {
    "sdg": 6,
    "number": 1,
    "title": "Most wastewater is not treated",
    "description": "Less than 25% of wastewater is treated (red) in 32 Member States, and the median is 10.9%. In 18 Member States, mostly in Sub-Saharan Africa, the reported treatment rate is 0%.",
    "sourcePage": 11,
    "countriesMentioned": []
  },
  {
    "sdg": 6,
    "number": 2,
    "title": "Lack of basic sanitation",
    "description": "Fewer than 75% of people have basic sanitation (red) in 25 Member States, 21 of them in Sub-Saharan Africa. Coverage is only 13.1% in Chad, 16.3% in Niger and 22.3% in Benin.",
    "sourcePage": 11,
    "countriesMentioned": [
      "BEN",
      "NER",
      "TCD"
    ]
  },
  {
    "sdg": 6,
    "number": 3,
    "title": "Gaps in basic drinking water",
    "description": "Fewer than 80% of people have basic drinking water (red) in 16 Member States: 15 in Sub-Saharan Africa and Yemen. Coverage is about 50% in Burkina Faso, Chad and Niger.",
    "sourcePage": 11,
    "countriesMentioned": [
      "BFA",
      "NER",
      "YEM",
      "TCD"
    ]
  },
  {
    "sdg": 6,
    "number": 4,
    "title": "Extreme water stress in the Middle East and North Africa",
    "description": "Freshwater withdrawals exceed 75% of available resources (red) in 17 Member States, 14 of them in the Middle East and North Africa. Withdrawals far exceed renewable supply in Kuwait (3,851%), the United Arab Emirates (1,437%) and Saudi Arabia (974%).",
    "sourcePage": 11,
    "countriesMentioned": [
      "ARE",
      "SAU",
      "KWT"
    ]
  },
  {
    "sdg": 6,
    "number": 5,
    "title": "Dependence on scarce water embodied in imports",
    "description": "Imports carry high volumes of scarce water (red) for 10 Member States, eight of them in the Middle East and North Africa. The highest are Qatar (11,363 m³ per person), Kuwait (7,084) and Bahrain (6,062).",
    "sourcePage": 11,
    "countriesMentioned": [
      "BHR",
      "KWT",
      "QAT"
    ]
  },
  {
    "sdg": 7,
    "number": 1,
    "title": "Very low share of renewable energy",
    "description": "Renewables provide less than 10% of final energy consumption (red) in 37 Member States; the median is 4.7%. Brunei and Libya report 0% and Algeria 0.1%. Only Gabon, Somalia, Tajikistan and Uganda are rated green, and the share is falling in 9 Member States.",
    "sourcePage": 12,
    "countriesMentioned": [
      "TJK",
      "DZA",
      "SOM",
      "UGA",
      "BRN",
      "GAB",
      "LBY"
    ]
  },
  {
    "sdg": 7,
    "number": 2,
    "title": "Carbon-intensive electricity",
    "description": "The CO₂ intensity of electricity generation is rated red in 34 Member States: 15 in Sub-Saharan Africa and 11 in the Middle East and North Africa. 34 Member States are stagnating on this indicator.",
    "sourcePage": 12,
    "countriesMentioned": []
  },
  {
    "sdg": 7,
    "number": 3,
    "title": "Lack of access to electricity in Sub-Saharan Member States",
    "description": "Fewer than 80% of people have electricity (red) in 20 Member States: 19 in Sub-Saharan Africa plus Libya. Access is 12.0% in Chad, 20.1% in Niger and 21.7% in Burkina Faso.",
    "sourcePage": 12,
    "countriesMentioned": [
      "BFA",
      "LBY",
      "NER",
      "TCD"
    ]
  },
  {
    "sdg": 7,
    "number": 4,
    "title": "Reliance on polluting cooking fuels",
    "description": "Fewer than half of people use clean cooking fuels and technologies (red) in 22 Member States. Access is around 1% in Guinea-Bissau, Sierra Leone and Guinea, and it is declining in 5 Member States.",
    "sourcePage": 12,
    "countriesMentioned": [
      "GNB",
      "SLE",
      "GIN"
    ]
  },
  {
    "sdg": 7,
    "number": 5,
    "title": "Two different energy challenges",
    "description": "Sub-Saharan Member States face an energy access deficit. Hydrocarbon-rich Member States face a transition challenge: 16 of the 37 rated red on renewables are in the Middle East and North Africa, despite universal access to electricity and clean fuels in the Gulf States.",
    "sourcePage": 12,
    "countriesMentioned": []
  },
  {
    "sdg": 8,
    "number": 1,
    "title": "Weak protection of fundamental labour rights",
    "description": "35 of the 36 Member States with data are rated red or orange, and none is green. Scores are lowest in Iran (0.23 on a 0–1 scale), Sudan (0.28) and Pakistan (0.33), and they are declining in 10 Member States.",
    "sourcePage": 13,
    "countriesMentioned": [
      "PAK",
      "SDN",
      "IRN"
    ]
  },
  {
    "sdg": 8,
    "number": 2,
    "title": "Financial exclusion",
    "description": "Fewer than half of adults have an account with a bank, financial institution or mobile-money provider (red) in 23 Member States: 10 in Sub-Saharan Africa and 10 in the Middle East and North Africa. The share is 9.7% in Afghanistan, 11.9% in Yemen and 12.3% in Djibouti.",
    "sourcePage": 13,
    "countriesMentioned": [
      "AFG",
      "DJI",
      "YEM"
    ]
  },
  {
    "sdg": 8,
    "number": 3,
    "title": "Weak and volatile economic growth",
    "description": "The adjusted GDP growth index is red in 13 Member States and orange in 21. Sudan scores 0 out of 100, Lebanon 20.6 and Afghanistan 21.8.",
    "sourcePage": 13,
    "countriesMentioned": [
      "AFG",
      "LBN",
      "SDN"
    ]
  },
  {
    "sdg": 8,
    "number": 4,
    "title": "High unemployment, especially in the Middle East and North Africa",
    "description": "Unemployment exceeds 10% (red) in 14 Member States, eight of them in the Middle East and North Africa. It reaches 26.1% in Djibouti, 20.2% in Gabon and 18.9% in Somalia, and it is rising in 10 Member States.",
    "sourcePage": 13,
    "countriesMentioned": [
      "DJI",
      "SOM",
      "GAB"
    ]
  },
  {
    "sdg": 9,
    "number": 1,
    "title": "Very low investment in research and development",
    "description": "R&D spending is below 1% of GDP (red) in 38 of the 41 Member States with data, and none reaches the 1.5% green threshold. This includes high-income Member States such as Saudi Arabia, Qatar, Kuwait, Bahrain, Oman and Brunei. The median is 0.21% of GDP, and spending is falling in 9 Member States.",
    "sourcePage": 14,
    "countriesMentioned": [
      "SAU",
      "BHR",
      "KWT",
      "BRN",
      "QAT",
      "OMN"
    ]
  },
  {
    "sdg": 9,
    "number": 2,
    "title": "Weak innovation output",
    "description": "48 of the 49 Member States with data are rated red or orange on patent applications; none is green. The median is 8 applications per million people, against a green threshold of 300. The highest is Saudi Arabia (168), and 25 Member States show a declining trend.",
    "sourcePage": 14,
    "countriesMentioned": [
      "SAU"
    ]
  },
  {
    "sdg": 9,
    "number": 3,
    "title": "Limited scientific production",
    "description": "Academic output is below 0.05 articles per 1,000 people (red) in 16 Member States, 13 of them in Sub-Saharan Africa. The median is 0.13, and only 12 Member States reach the green threshold of 0.7.",
    "sourcePage": 14,
    "countriesMentioned": []
  },
  {
    "sdg": 9,
    "number": 4,
    "title": "A wide digital divide",
    "description": "Fewer than half of people use the internet (red) in 21 Member States, 18 of them in Sub-Saharan Africa. Use is 9.0% in Uganda, 12.6% in Chad and 15.6% in Niger, compared with near-universal use in the Gulf States. Mobile broadband is red in 10 Member States.",
    "sourcePage": 14,
    "countriesMentioned": [
      "UGA",
      "NER",
      "TCD"
    ]
  },
  {
    "sdg": 9,
    "number": 5,
    "title": "Lagging e-government services",
    "description": "The online services index is below 0.5 (red) in 28 Member States, with Comoros (0.02), Libya (0.08) and Gambia (0.10) lowest. It is declining in 12 Member States.",
    "sourcePage": 14,
    "countriesMentioned": [
      "COM",
      "GMB",
      "LBY"
    ]
  },
  {
    "sdg": 9,
    "number": 6,
    "title": "Universities with limited international standing",
    "description": "24 Member States are rated orange on the score of their top three universities in the Times Higher Education ranking. The median score is 21.8, against a green threshold of 30.",
    "sourcePage": 14,
    "countriesMentioned": []
  },
  {
    "sdg": 9,
    "number": 7,
    "title": "Logistics and rural road infrastructure",
    "description": "34 Member States are rated red or orange on logistics infrastructure quality. Rural access to all-season roads is declining in 20 Member States.",
    "sourcePage": 14,
    "countriesMentioned": []
  },
  {
    "sdg": 10,
    "number": 1,
    "title": "Income concentrated at the top",
    "description": "The Palma ratio (income of the richest 10% relative to the poorest 40%) exceeds 1.3 (red) in 30 of the 43 Member States with data. It is highest in Comoros (2.47), Uganda (2.14), Cameroon (2.07) and Djibouti (2.04).",
    "sourcePage": 16,
    "countriesMentioned": [
      "CMR",
      "DJI",
      "COM",
      "UGA"
    ]
  },
  {
    "sdg": 10,
    "number": 2,
    "title": "Severe overall inequality in a smaller group",
    "description": "The Gini coefficient exceeds 40 (red) in Cameroon, Comoros, Djibouti, Malaysia and Uganda, and is orange in 16 more.",
    "sourcePage": 16,
    "countriesMentioned": [
      "CMR",
      "DJI",
      "MYS",
      "COM",
      "UGA"
    ]
  },
  {
    "sdg": 10,
    "number": 3,
    "title": "Inequality worsening in some Member States",
    "description": "SDG 10 is decreasing in Burkina Faso, Iran, Kazakhstan, Tajikistan and Tunisia.",
    "sourcePage": 16,
    "countriesMentioned": [
      "BFA",
      "KAZ",
      "TJK",
      "TUN",
      "IRN"
    ]
  },
  {
    "sdg": 10,
    "number": 4,
    "title": "Missing data on income distribution",
    "description": "Nine Member States have no SDG 10 score: Afghanistan, Bahrain, Brunei, Guyana, Kuwait, Libya, Oman, Saudi Arabia and Somalia. Several inequality figures date from 2014–2019.",
    "sourcePage": 16,
    "countriesMentioned": [
      "SAU",
      "AFG",
      "BHR",
      "SOM",
      "GUY",
      "KWT",
      "BRN",
      "LBY",
      "OMN"
    ]
  },
  {
    "sdg": 11,
    "number": 1,
    "title": "Hazardous urban air pollution",
    "description": "Annual PM2.5 concentrations exceed 25 μg/m³ (red) in 33 Member States: 15 in Sub-Saharan Africa and 13 in the Middle East and North Africa. The median is 28.9 μg/m³, against a green threshold of 10. Levels are highest in Bangladesh (68.2), Qatar (64.0) and Pakistan (51.1), and they are rising in 11 Member States.",
    "sourcePage": 17,
    "countriesMentioned": [
      "BGD",
      "PAK",
      "QAT"
    ]
  },
  {
    "sdg": 11,
    "number": 2,
    "title": "Large slum populations",
    "description": "More than 25% of the urban population lives in slums (red) in 30 Member States, 21 of them in Sub-Saharan Africa. The share reaches 92.5% in Mali, 87.9% in Burkina Faso and 82.0% in Chad.",
    "sourcePage": 17,
    "countriesMentioned": [
      "BFA",
      "TCD",
      "MLI"
    ]
  },
  {
    "sdg": 11,
    "number": 3,
    "title": "Poor access to public transport, including in high-income cities",
    "description": "Fewer than half of city residents have convenient access to public transport (red) in 32 of the 44 Member States with data. These include Bahrain, Kuwait, Saudi Arabia and the United Arab Emirates. Access is lowest in Cameroon (8.3%) and Jordan (9.3%).",
    "sourcePage": 17,
    "countriesMentioned": [
      "ARE",
      "SAU",
      "CMR",
      "BHR",
      "JOR",
      "KWT"
    ]
  },
  {
    "sdg": 11,
    "number": 4,
    "title": "Urban piped water not keeping pace",
    "description": "Access to piped water in cities is below 75% (red) in 15 Member States, and the share is falling in 23 of the 46 Member States with data.",
    "sourcePage": 17,
    "countriesMentioned": []
  },
  {
    "sdg": 11,
    "number": 5,
    "title": "Deteriorating urban conditions in ten Member States",
    "description": "SDG 11 is decreasing in Algeria, Bangladesh, Gambia, Lebanon, Libya, Pakistan, Syria, Tajikistan, Tunisia and Uzbekistan.",
    "sourcePage": 17,
    "countriesMentioned": [
      "BGD",
      "TJK",
      "UZB",
      "PAK",
      "DZA",
      "LBN",
      "TUN",
      "GMB",
      "LBY",
      "SYR"
    ]
  },
  {
    "sdg": 12,
    "number": 1,
    "title": "High electronic waste in high-consumption Member States",
    "description": "More than 10 kg of e-waste per person goes uncollected (red) in 11 Member States, eight of them in the Middle East and North Africa. The highest are Brunei (19.9 kg), the United Arab Emirates (18.3) and Bahrain (17.8).",
    "sourcePage": 19,
    "countriesMentioned": [
      "ARE",
      "BHR",
      "BRN"
    ]
  },
  {
    "sdg": 12,
    "number": 2,
    "title": "Environmental impacts embodied in imports",
    "description": "Nitrogen emissions embodied in imports are red in 10 Member States, and air pollution embodied in imports is red in Bahrain, Brunei, Oman, Qatar and the United Arab Emirates.",
    "sourcePage": 19,
    "countriesMentioned": [
      "ARE",
      "BHR",
      "BRN",
      "QAT",
      "OMN"
    ]
  },
  {
    "sdg": 12,
    "number": 3,
    "title": "High municipal waste and production-based pollution in Gulf States",
    "description": "Municipal solid waste exceeds 2 kg per person per day (red) in Bahrain, Kuwait and Oman. Production-based air pollution is red in Kuwait and Saudi Arabia.",
    "sourcePage": 19,
    "countriesMentioned": [
      "SAU",
      "BHR",
      "KWT",
      "OMN"
    ]
  },
  {
    "sdg": 12,
    "number": 4,
    "title": "A goal where challenges are concentrated among richer Member States",
    "description": "All nine Member States facing major challenges on SDG 12 are high- or upper-middle-income consumers: Bahrain, Brunei, Kuwait, Lebanon, Malaysia, Oman, Qatar, Saudi Arabia and the United Arab Emirates. The Member State average (84.3) is above the World aggregate, largely because consumption and waste per person are lower.",
    "sourcePage": 19,
    "countriesMentioned": [
      "ARE",
      "SAU",
      "MYS",
      "BHR",
      "LBN",
      "KWT",
      "BRN",
      "QAT",
      "OMN"
    ]
  },
  {
    "sdg": 13,
    "number": 1,
    "title": "Very high per capita CO₂ emissions in hydrocarbon-producing Member States",
    "description": "Emissions exceed 4 tonnes of CO₂ per person (red) in 16 Member States, 10 of them in the Middle East and North Africa. The highest are Qatar (41.8 t), Kuwait (26.5 t), Brunei (26.2 t) and Bahrain (24.6 t).",
    "sourcePage": 20,
    "countriesMentioned": [
      "BHR",
      "KWT",
      "BRN",
      "QAT"
    ]
  },
  {
    "sdg": 13,
    "number": 2,
    "title": "Economic exposure to fossil fuel exports",
    "description": "CO₂ embodied in fossil fuel exports is red in 12 Member States: Azerbaijan, Brunei, Gabon, Guyana, Iraq, Kazakhstan, Kuwait, Libya, Oman, Qatar, Saudi Arabia and the United Arab Emirates. These economies are the most exposed to the global energy transition.",
    "sourcePage": 20,
    "countriesMentioned": [
      "ARE",
      "SAU",
      "AZE",
      "KAZ",
      "GUY",
      "KWT",
      "BRN",
      "GAB",
      "LBY",
      "QAT",
      "IRQ",
      "OMN"
    ]
  },
  {
    "sdg": 13,
    "number": 3,
    "title": "Emissions embodied in imports",
    "description": "GHG emissions embodied in imports exceed 4 tonnes per person (red) in 9 Member States, five of them Gulf States.",
    "sourcePage": 20,
    "countriesMentioned": []
  },
  {
    "sdg": 13,
    "number": 4,
    "title": "Limited progress",
    "description": "29 Member States are stagnating on SDG 13, and it is decreasing in Brunei, Côte d'Ivoire and Uzbekistan.",
    "sourcePage": 20,
    "countriesMentioned": [
      "CIV",
      "UZB",
      "BRN"
    ]
  },
  {
    "sdg": 13,
    "number": 5,
    "title": "Climate vulnerability is not measured",
    "description": "The SDG 13 dashboard measures emissions, not exposure to climate impacts. The 24 low-emitting Member States rated green, 17 of them in Sub-Saharan Africa, may still face serious climate risks that this index does not capture.",
    "sourcePage": 20,
    "countriesMentioned": []
  },
  {
    "sdg": 14,
    "number": 1,
    "title": "Insufficient protection of marine biodiversity",
    "description": "Less than 65% of key marine biodiversity areas are protected (red) in 30 of the 37 coastal Member States with data; the median is 40.3%. Bahrain, Djibouti, Iraq and Libya report 0%, and 31 Member States are stagnating.",
    "sourcePage": 21,
    "countriesMentioned": [
      "DJI",
      "BHR",
      "LBY",
      "IRQ"
    ]
  },
  {
    "sdg": 14,
    "number": 2,
    "title": "Polluted coastal waters",
    "description": "The Ocean Health Index clean-waters score is below 70 (red) in 24 of 41 coastal Member States: 14 in Sub-Saharan Africa and 8 in the Middle East and North Africa. It is lowest in Benin (14.8), Togo (15.0) and Bangladesh (34.1), and it is worsening in 12 Member States.",
    "sourcePage": 21,
    "countriesMentioned": [
      "BGD",
      "BEN",
      "TGO"
    ]
  },
  {
    "sdg": 14,
    "number": 3,
    "title": "Wasteful fishing practices in some Member States",
    "description": "More than 15% of the fish catch is discarded (red) in Bahrain, Comoros, Guinea, Guyana and Kuwait.",
    "sourcePage": 21,
    "countriesMentioned": [
      "BHR",
      "COM",
      "GIN",
      "GUY",
      "KWT"
    ]
  },
  {
    "sdg": 14,
    "number": 4,
    "title": "Declining ocean health in four Member States, and gaps in fisheries data",
    "description": "SDG 14 is decreasing in Comoros, Gambia, Guinea and Yemen. Data on overexploited fish stocks are available for only 28 of the 41 coastal Member States.",
    "sourcePage": 21,
    "countriesMentioned": [
      "COM",
      "GMB",
      "GIN",
      "YEM"
    ]
  },
  {
    "sdg": 15,
    "number": 1,
    "title": "Key terrestrial biodiversity areas largely unprotected",
    "description": "Less than 65% of key terrestrial biodiversity areas are protected (red) in 43 of 52 Member States; the median is 42.1%. Bahrain, Libya, Maldives and Syria report 0%, and 44 Member States are stagnating.",
    "sourcePage": 22,
    "countriesMentioned": [
      "MDV",
      "BHR",
      "LBY",
      "SYR"
    ]
  },
  {
    "sdg": 15,
    "number": 2,
    "title": "Key freshwater biodiversity areas unprotected",
    "description": "Freshwater biodiversity areas are rated red in 33 of the 44 Member States with data.",
    "sourcePage": 22,
    "countriesMentioned": []
  },
  {
    "sdg": 15,
    "number": 3,
    "title": "Ongoing deforestation in West Africa and South-East Asia",
    "description": "Permanent deforestation exceeds 0.5% of forest area per year (red) in 10 Member States: Chad, Côte d'Ivoire, Guinea, Guinea-Bissau, Indonesia, Malaysia, Nigeria, Sierra Leone, Togo and Uganda. It is highest in Sierra Leone (1.86%), Chad (1.56%) and Côte d'Ivoire (1.55%).",
    "sourcePage": 22,
    "countriesMentioned": [
      "GNB",
      "CIV",
      "SLE",
      "IDN",
      "MYS",
      "NGA",
      "GIN",
      "UGA",
      "TCD",
      "TGO"
    ]
  },
  {
    "sdg": 15,
    "number": 4,
    "title": "Rising risk of species extinction",
    "description": "The Red List Index of species survival is worsening in 20 Member States and is red in Bahrain, Comoros, Guyana, Morocco, Qatar and Suriname.",
    "sourcePage": 22,
    "countriesMentioned": [
      "SUR",
      "BHR",
      "COM",
      "MAR",
      "GUY",
      "QAT"
    ]
  },
  {
    "sdg": 16,
    "number": 1,
    "title": "Widespread perceived corruption",
    "description": "The Corruption Perceptions Index is below 40 out of 100 (red) in 38 Member States; the median is 31. The lowest scores are in Somalia (9), Libya and Yemen (13 each) and Sudan (14). Only the United Arab Emirates and Brunei are rated green, and scores are worsening in 23 Member States.",
    "sourcePage": 23,
    "countriesMentioned": [
      "ARE",
      "SOM",
      "BRN",
      "LBY",
      "SDN",
      "YEM"
    ]
  },
  {
    "sdg": 16,
    "number": 2,
    "title": "Declining press freedom",
    "description": "The Press Freedom Index is below 50 (red) in 36 Member States and is worsening in 45 of 52. Iran (17.5), Saudi Arabia (19.1) and Afghanistan (19.5) score lowest.",
    "sourcePage": 23,
    "countriesMentioned": [
      "SAU",
      "AFG",
      "IRN"
    ]
  },
  {
    "sdg": 16,
    "number": 3,
    "title": "Child labour",
    "description": "More than 10% of children are in child labour (red) in 24 of the 35 Member States with data; the median is 16.9%. Rates reach 42.7% in Niger, 40.8% in Uganda and 39.0% in Chad.",
    "sourcePage": 23,
    "countriesMentioned": [
      "UGA",
      "NER",
      "TCD"
    ]
  },
  {
    "sdg": 16,
    "number": 4,
    "title": "Weak justice systems and rule of law",
    "description": "Among the 36 Member States assessed, access to justice is red in 19 and worsening in 17, timeliness of administrative proceedings is red in 20, and lawful expropriation is red in 21 and worsening in 16.",
    "sourcePage": 23,
    "countriesMentioned": []
  },
  {
    "sdg": 16,
    "number": 5,
    "title": "Excessive pre-trial detention",
    "description": "More than half of prisoners have not been sentenced (red) in 18 of the 43 Member States with data, including Bangladesh (75.6%), Gabon (70.0%) and Pakistan (67.7%).",
    "sourcePage": 23,
    "countriesMentioned": [
      "BGD",
      "PAK",
      "GAB"
    ]
  },
  {
    "sdg": 16,
    "number": 6,
    "title": "Children without legal identity",
    "description": "Fewer than 75% of children under five are registered (red) in 15 Member States. Registration is 25.7% in Chad, 29.4% in Yemen and 32.2% in Uganda. Somalia reports 3%, but that figure dates from 2006.",
    "sourcePage": 23,
    "countriesMentioned": [
      "SOM",
      "UGA",
      "YEM",
      "TCD"
    ]
  },
  {
    "sdg": 16,
    "number": 7,
    "title": "Insecurity and violence",
    "description": "Homicides exceed 4 per 100,000 (red) in 11 Member States, and the perception that crime is effectively controlled is red in 7. SDG 16 is decreasing in 9 Member States, several of them affected by conflict: Afghanistan, Algeria, Guinea-Bissau, Kuwait, Mali, Mauritania, Niger, Pakistan and Yemen.",
    "sourcePage": 23,
    "countriesMentioned": [
      "GNB",
      "AFG",
      "MRT",
      "PAK",
      "DZA",
      "GIN",
      "KWT",
      "NER",
      "YEM",
      "MLI"
    ]
  },
  {
    "sdg": 17,
    "number": 1,
    "title": "Low public spending on health and education",
    "description": "Government spending on health and education is below 5% of GDP (red) in 21 Member States, 15 of them in Sub-Saharan Africa, and it is decreasing in 22.",
    "sourcePage": 25,
    "countriesMentioned": []
  },
  {
    "sdg": 17,
    "number": 2,
    "title": "Weak domestic revenue mobilisation",
    "description": "Government revenue excluding grants is below 16% of GDP (red) in 13 of the 28 Member States assessed, including Bangladesh, Indonesia, Lebanon, Somalia, Sudan and Uganda.",
    "sourcePage": 25,
    "countriesMentioned": [
      "BGD",
      "IDN",
      "LBN",
      "SOM",
      "UGA",
      "SDN"
    ]
  },
  {
    "sdg": 17,
    "number": 3,
    "title": "Statistical capacity gaps that limit SDG monitoring",
    "description": "The Statistical Performance Index is red in 8 Member States (Djibouti, Gabon, Guinea, Guinea-Bissau, Libya, Sudan, Syria and Yemen) and orange in 18. This is consistent with the data gaps seen across this report.",
    "sourcePage": 25,
    "countriesMentioned": [
      "GNB",
      "DJI",
      "GIN",
      "GAB",
      "LBY",
      "SDN",
      "SYR",
      "YEM"
    ]
  },
  {
    "sdg": 17,
    "number": 4,
    "title": "Weakening support for multilateralism",
    "description": "Support for UN-based multilateralism is declining in 27 Member States, and it is red in Afghanistan, Iran, Somalia, Sudan and Syria.",
    "sourcePage": 25,
    "countriesMentioned": [
      "AFG",
      "SOM",
      "SDN",
      "SYR",
      "IRN"
    ]
  }
] .map((item) => ({ ...item, sourceRef: `ICESCO-2026-SDG${String(item.sdg).padStart(2,'0')}-${String(item.number).padStart(2,'0')}` }));

export const ICESCO_2026_GOALS: IcescoGoalSnapshot[] = [
  {
    "sdg": 1,
    "name": "No Poverty",
    "memberStateAverage": 64.9,
    "worldAggregate": 79.8,
    "countriesAssessed": 45,
    "ratings": {
      "red": 18,
      "orange": 13,
      "yellow": 9,
      "green": 5,
      "grey": 7
    },
    "decreasingTrendCount": 11,
    "referenceYear": 2026,
    "sourcePage": 3
  },
  {
    "sdg": 2,
    "name": "Zero Hunger",
    "memberStateAverage": 55.4,
    "worldAggregate": 64.1,
    "countriesAssessed": 51,
    "ratings": {
      "red": 35,
      "orange": 17,
      "yellow": 0,
      "green": 0,
      "grey": 0
    },
    "decreasingTrendCount": 8,
    "referenceYear": 2026,
    "sourcePage": 3
  },
  {
    "sdg": 3,
    "name": "Good Health and Well-being",
    "memberStateAverage": 64.3,
    "worldAggregate": 71.5,
    "countriesAssessed": 51,
    "ratings": {
      "red": 33,
      "orange": 14,
      "yellow": 4,
      "green": 1,
      "grey": 0
    },
    "decreasingTrendCount": 0,
    "referenceYear": 2026,
    "sourcePage": 3
  },
  {
    "sdg": 4,
    "name": "Quality Education",
    "memberStateAverage": 60.2,
    "worldAggregate": 80.9,
    "countriesAssessed": 51,
    "ratings": {
      "red": 24,
      "orange": 14,
      "yellow": 10,
      "green": 1,
      "grey": 3
    },
    "decreasingTrendCount": 3,
    "referenceYear": 2026,
    "sourcePage": 3
  },
  {
    "sdg": 5,
    "name": "Gender Equality",
    "memberStateAverage": 46.7,
    "worldAggregate": 61.3,
    "countriesAssessed": 51,
    "ratings": {
      "red": 36,
      "orange": 14,
      "yellow": 2,
      "green": 0,
      "grey": 0
    },
    "decreasingTrendCount": 0,
    "referenceYear": 2026,
    "sourcePage": 3
  },
  {
    "sdg": 6,
    "name": "Clean Water and Sanitation",
    "memberStateAverage": 61.1,
    "worldAggregate": 67.5,
    "countriesAssessed": 51,
    "ratings": {
      "red": 33,
      "orange": 16,
      "yellow": 3,
      "green": 0,
      "grey": 0
    },
    "decreasingTrendCount": 0,
    "referenceYear": 2026,
    "sourcePage": 3
  },
  {
    "sdg": 7,
    "name": "Affordable and Clean Energy",
    "memberStateAverage": 53.2,
    "worldAggregate": 64.2,
    "countriesAssessed": 51,
    "ratings": {
      "red": 37,
      "orange": 12,
      "yellow": 2,
      "green": 1,
      "grey": 0
    },
    "decreasingTrendCount": 1,
    "referenceYear": 2026,
    "sourcePage": 3
  },
  {
    "sdg": 8,
    "name": "Decent Work and Economic Growth",
    "memberStateAverage": 57.4,
    "worldAggregate": 64.8,
    "countriesAssessed": 51,
    "ratings": {
      "red": 23,
      "orange": 25,
      "yellow": 3,
      "green": 0,
      "grey": 1
    },
    "decreasingTrendCount": 5,
    "referenceYear": 2026,
    "sourcePage": 3
  },
  {
    "sdg": 9,
    "name": "Industry, Innovation and Infrastructure",
    "memberStateAverage": 41.9,
    "worldAggregate": 73.0,
    "countriesAssessed": 51,
    "ratings": {
      "red": 33,
      "orange": 18,
      "yellow": 1,
      "green": 0,
      "grey": 0
    },
    "decreasingTrendCount": 0,
    "referenceYear": 2026,
    "sourcePage": 3
  },
  {
    "sdg": 10,
    "name": "Reduced Inequalities",
    "memberStateAverage": 73.2,
    "worldAggregate": 70.6,
    "countriesAssessed": 43,
    "ratings": {
      "red": 5,
      "orange": 25,
      "yellow": 8,
      "green": 5,
      "grey": 9
    },
    "decreasingTrendCount": 5,
    "referenceYear": 2026,
    "sourcePage": 3
  },
  {
    "sdg": 11,
    "name": "Sustainable Cities and Communities",
    "memberStateAverage": 61.3,
    "worldAggregate": 66.4,
    "countriesAssessed": 51,
    "ratings": {
      "red": 36,
      "orange": 12,
      "yellow": 4,
      "green": 0,
      "grey": 0
    },
    "decreasingTrendCount": 10,
    "referenceYear": 2026,
    "sourcePage": 3
  },
  {
    "sdg": 12,
    "name": "Responsible Consumption and Production",
    "memberStateAverage": 84.3,
    "worldAggregate": 79.8,
    "countriesAssessed": 51,
    "ratings": {
      "red": 9,
      "orange": 8,
      "yellow": 18,
      "green": 12,
      "grey": 5
    },
    "decreasingTrendCount": 2,
    "referenceYear": 2026,
    "sourcePage": 3
  },
  {
    "sdg": 13,
    "name": "Climate Action",
    "memberStateAverage": 82.1,
    "worldAggregate": 88.1,
    "countriesAssessed": 51,
    "ratings": {
      "red": 11,
      "orange": 7,
      "yellow": 10,
      "green": 24,
      "grey": 0
    },
    "decreasingTrendCount": 3,
    "referenceYear": 2026,
    "sourcePage": 3
  },
  {
    "sdg": 14,
    "name": "Life Below Water",
    "memberStateAverage": 67.7,
    "worldAggregate": 63.5,
    "countriesAssessed": 40,
    "ratings": {
      "red": 22,
      "orange": 15,
      "yellow": 4,
      "green": 0,
      "grey": 11
    },
    "decreasingTrendCount": 4,
    "referenceYear": 2026,
    "sourcePage": 3
  },
  {
    "sdg": 15,
    "name": "Life on Land",
    "memberStateAverage": 62.2,
    "worldAggregate": 59.1,
    "countriesAssessed": 51,
    "ratings": {
      "red": 37,
      "orange": 12,
      "yellow": 2,
      "green": 0,
      "grey": 1
    },
    "decreasingTrendCount": 1,
    "referenceYear": 2026,
    "sourcePage": 3
  },
  {
    "sdg": 16,
    "name": "Peace, Justice and Strong Institutions",
    "memberStateAverage": 54.8,
    "worldAggregate": 55.2,
    "countriesAssessed": 51,
    "ratings": {
      "red": 38,
      "orange": 5,
      "yellow": 2,
      "green": 0,
      "grey": 7
    },
    "decreasingTrendCount": 9,
    "referenceYear": 2026,
    "sourcePage": 3
  },
  {
    "sdg": 17,
    "name": "Partnerships for the Goals",
    "memberStateAverage": 65.1,
    "worldAggregate": 62.5,
    "countriesAssessed": 51,
    "ratings": {
      "red": 14,
      "orange": 32,
      "yellow": 6,
      "green": 0,
      "grey": 0
    },
    "decreasingTrendCount": 1,
    "referenceYear": 2026,
    "sourcePage": 3
  }
];

export const icescoChallengeId = (challenge: IcescoChallenge) => `ICESCO-2026-SDG${String(challenge.sdg).padStart(2, '0')}-${String(challenge.number).padStart(2, '0')}`;
/** Frontend demonstration availability, derived from the canonical imported challenge set. */
export const ICESCO_DEMO_OPEN_CHALLENGES = new Set(ICESCO_2026_CHALLENGES.map(icescoChallengeId));
export const isIcescoDemoChallengeOpen = (id: string) => ICESCO_DEMO_OPEN_CHALLENGES.has(id.toUpperCase());
export function getIcescoChallenges(sdg: number): IcescoChallenge[] { return ICESCO_2026_CHALLENGES.filter((item) => item.sdg === sdg); }
export function getIcescoGoal(sdg: number): IcescoGoalSnapshot | undefined { return ICESCO_2026_GOALS.find((item) => item.sdg === sdg); }

/** Goal-level rows transcribed from Tables 2–18 of the 2026 source DOCX.
 * These provide SDG context and are not a one-to-one challenge-to-indicator mapping.
 */
export const ICESCO_2026_INDICATORS: IcescoIndicator[] = [
  {
    "sdg": 1,
    "name": "Poverty headcount ratio at $4.20/day (%)",
    "dataCount": "45",
    "red": "25",
    "orange": "7",
    "yellow": "8",
    "green": "5",
    "median": "17.0",
    "sourcePage": 4,
    "sourceTable": 2
  },
  {
    "sdg": 1,
    "name": "Poverty headcount ratio at $3.00/day (%)",
    "dataCount": "45",
    "red": "18",
    "orange": "7",
    "yellow": "12",
    "green": "8",
    "median": "8.9",
    "sourcePage": 4,
    "sourceTable": 2
  },
  {
    "sdg": 2,
    "name": "Progress towards productive and sustainable agriculture (worst 1-5 best)",
    "dataCount": "52",
    "red": "12",
    "orange": "34",
    "yellow": "6",
    "green": "0",
    "median": "2.9",
    "sourcePage": 5,
    "sourceTable": 3
  },
  {
    "sdg": 2,
    "name": "Prevalence of stunting in children under 5 years of age (%)",
    "dataCount": "52",
    "red": "29",
    "orange": "8",
    "yellow": "8",
    "green": "7",
    "median": "17.9",
    "sourcePage": 5,
    "sourceTable": 3
  },
  {
    "sdg": 2,
    "name": "Minimum dietary diversity among children aged 6-23 months (%)",
    "dataCount": "43",
    "red": "27",
    "orange": "7",
    "yellow": "5",
    "green": "4",
    "median": "26.5",
    "sourcePage": 5,
    "sourceTable": 3
  },
  {
    "sdg": 2,
    "name": "Prevalence of obesity, BMI ≥ 30 (% of adult population)",
    "dataCount": "52",
    "red": "19",
    "orange": "10",
    "yellow": "16",
    "green": "7",
    "median": "21.4",
    "sourcePage": 5,
    "sourceTable": 3
  },
  {
    "sdg": 2,
    "name": "Cereal yield (tonnes per hectare of harvested land)",
    "dataCount": "51",
    "red": "16",
    "orange": "9",
    "yellow": "9",
    "green": "17",
    "median": "2.0",
    "sourcePage": 5,
    "sourceTable": 3
  },
  {
    "sdg": 2,
    "name": "Prevalence of undernourishment (%)",
    "dataCount": "50",
    "red": "13",
    "orange": "8",
    "yellow": "9",
    "green": "20",
    "median": "9.6",
    "sourcePage": 5,
    "sourceTable": 3
  },
  {
    "sdg": 2,
    "name": "Prevalence of wasting in children under 5 years of age (%)",
    "dataCount": "52",
    "red": "11",
    "orange": "8",
    "yellow": "10",
    "green": "23",
    "median": "5.5",
    "sourcePage": 5,
    "sourceTable": 3
  },
  {
    "sdg": 2,
    "name": "Human Trophic Level (best 2-3 worst)",
    "dataCount": "51",
    "red": "5",
    "orange": "6",
    "yellow": "17",
    "green": "23",
    "median": "2.2",
    "sourcePage": 5,
    "sourceTable": 3
  },
  {
    "sdg": 2,
    "name": "Exports of hazardous pesticides (tonnes per million population)",
    "dataCount": "42",
    "red": "0",
    "orange": "1",
    "yellow": "11",
    "green": "30",
    "median": "0.28",
    "sourcePage": 5,
    "sourceTable": 3
  },
  {
    "sdg": 3,
    "name": "Life expectancy at birth (years)",
    "dataCount": "52",
    "red": "24",
    "orange": "12",
    "yellow": "10",
    "green": "6",
    "median": "71.7",
    "sourcePage": 7,
    "sourceTable": 4
  },
  {
    "sdg": 3,
    "name": "Traffic deaths (per 100,000 population)",
    "dataCount": "52",
    "red": "27",
    "orange": "9",
    "yellow": "11",
    "green": "5",
    "median": "17.2",
    "sourcePage": 7,
    "sourceTable": 4
  },
  {
    "sdg": 3,
    "name": "Subjective well-being (average ladder score, worst 0-10 best)",
    "dataCount": "50",
    "red": "28",
    "orange": "6",
    "yellow": "5",
    "green": "11",
    "median": "4.8",
    "sourcePage": 7,
    "sourceTable": 4
  },
  {
    "sdg": 3,
    "name": "Incidence of tuberculosis (per 100,000 population)",
    "dataCount": "52",
    "red": "21",
    "orange": "13",
    "yellow": "12",
    "green": "6",
    "median": "63.5",
    "sourcePage": 7,
    "sourceTable": 4
  },
  {
    "sdg": 3,
    "name": "Universal health coverage (UHC) index of service coverage (worst 0-100 best)",
    "dataCount": "52",
    "red": "25",
    "orange": "5",
    "yellow": "14",
    "green": "8",
    "median": "64.5",
    "sourcePage": 7,
    "sourceTable": 4
  },
  {
    "sdg": 3,
    "name": "Adolescent fertility rate (births per 1,000 females aged 15 to 19)",
    "dataCount": "52",
    "red": "26",
    "orange": "3",
    "yellow": "5",
    "green": "18",
    "median": "47.5",
    "sourcePage": 7,
    "sourceTable": 4
  },
  {
    "sdg": 3,
    "name": "Age-standardized death rate due to cardiovascular disease, cancer, diabetes, or chronic respiratory disease in adults aged 30 to 70 years (%)",
    "dataCount": "52",
    "red": "8",
    "orange": "21",
    "yellow": "10",
    "green": "13",
    "median": "20.7",
    "sourcePage": 7,
    "sourceTable": 4
  },
  {
    "sdg": 3,
    "name": "Maternal mortality ratio (per 100,000 live births)",
    "dataCount": "52",
    "red": "24",
    "orange": "2",
    "yellow": "2",
    "green": "24",
    "median": "99.4",
    "sourcePage": 7,
    "sourceTable": 4
  },
  {
    "sdg": 3,
    "name": "Neonatal mortality rate (per 1,000 live births)",
    "dataCount": "52",
    "red": "23",
    "orange": "3",
    "yellow": "4",
    "green": "22",
    "median": "15.1",
    "sourcePage": 7,
    "sourceTable": 4
  },
  {
    "sdg": 3,
    "name": "Births attended by skilled health personnel (%)",
    "dataCount": "52",
    "red": "22",
    "orange": "1",
    "yellow": "8",
    "green": "21",
    "median": "96.1",
    "sourcePage": 7,
    "sourceTable": 4
  },
  {
    "sdg": 3,
    "name": "Surviving infants who received 2 WHO-recommended vaccines (%)",
    "dataCount": "52",
    "red": "20",
    "orange": "3",
    "yellow": "6",
    "green": "23",
    "median": "86.0",
    "sourcePage": 7,
    "sourceTable": 4
  },
  {
    "sdg": 3,
    "name": "Mortality rate, under-5 (per 1,000 live births)",
    "dataCount": "52",
    "red": "16",
    "orange": "5",
    "yellow": "6",
    "green": "25",
    "median": "26.7",
    "sourcePage": 7,
    "sourceTable": 4
  },
  {
    "sdg": 3,
    "name": "Age-standardized death rate due to air pollution (per 100,000 population)",
    "dataCount": "52",
    "red": "1",
    "orange": "15",
    "yellow": "32",
    "green": "4",
    "median": "74.5",
    "sourcePage": 7,
    "sourceTable": 4
  },
  {
    "sdg": 3,
    "name": "New HIV infections (per 1,000 uninfected population, all ages)",
    "dataCount": "47",
    "red": "0",
    "orange": "4",
    "yellow": "10",
    "green": "33",
    "median": "0.00",
    "sourcePage": 7,
    "sourceTable": 4
  },
  {
    "sdg": 4,
    "name": "Participation rate in pre-primary organized learning (% of children aged 4 to 6)",
    "dataCount": "47",
    "red": "27",
    "orange": "7",
    "yellow": "10",
    "green": "3",
    "median": "62.7",
    "sourcePage": 9,
    "sourceTable": 5
  },
  {
    "sdg": 4,
    "name": "Lower secondary completion rate (%)",
    "dataCount": "48",
    "red": "26",
    "orange": "6",
    "yellow": "4",
    "green": "12",
    "median": "66.4",
    "sourcePage": 9,
    "sourceTable": 5
  },
  {
    "sdg": 4,
    "name": "Literacy rate (% of population aged 15 to 24)",
    "dataCount": "50",
    "red": "19",
    "orange": "2",
    "yellow": "7",
    "green": "22",
    "median": "93.6",
    "sourcePage": 9,
    "sourceTable": 5
  },
  {
    "sdg": 4,
    "name": "Net primary enrollment rate (%)",
    "dataCount": "48",
    "red": "13",
    "orange": "8",
    "yellow": "13",
    "green": "14",
    "median": "91.2",
    "sourcePage": 9,
    "sourceTable": 5
  },
  {
    "sdg": 5,
    "name": "Demand for family planning satisfied by modern methods (% of females aged 15 to 49)",
    "dataCount": "51",
    "red": "31",
    "orange": "11",
    "yellow": "7",
    "green": "2",
    "median": "56.9",
    "sourcePage": 10,
    "sourceTable": 6
  },
  {
    "sdg": 5,
    "name": "Seats held by women in national parliament (%)",
    "dataCount": "52",
    "red": "24",
    "orange": "18",
    "yellow": "8",
    "green": "2",
    "median": "20.9",
    "sourcePage": 10,
    "sourceTable": 6
  },
  {
    "sdg": 5,
    "name": "Ratio of female-to-male mean years of education received (%)",
    "dataCount": "52",
    "red": "22",
    "orange": "5",
    "yellow": "9",
    "green": "16",
    "median": "85.0",
    "sourcePage": 10,
    "sourceTable": 6
  },
  {
    "sdg": 5,
    "name": "Ratio of female-to-male labor force participation rate (%)",
    "dataCount": "52",
    "red": "21",
    "orange": "6",
    "yellow": "8",
    "green": "17",
    "median": "58.0",
    "sourcePage": 10,
    "sourceTable": 6
  },
  {
    "sdg": 6,
    "name": "Anthropogenic wastewater that receives treatment (%)",
    "dataCount": "52",
    "red": "32",
    "orange": "5",
    "yellow": "4",
    "green": "11",
    "median": "10.9",
    "sourcePage": 11,
    "sourceTable": 7
  },
  {
    "sdg": 6,
    "name": "Population using at least basic sanitation services (%)",
    "dataCount": "52",
    "red": "25",
    "orange": "0",
    "yellow": "7",
    "green": "20",
    "median": "86.8",
    "sourcePage": 11,
    "sourceTable": 7
  },
  {
    "sdg": 6,
    "name": "Population using at least basic drinking water services (%)",
    "dataCount": "52",
    "red": "16",
    "orange": "7",
    "yellow": "19",
    "green": "10",
    "median": "91.5",
    "sourcePage": 11,
    "sourceTable": 7
  },
  {
    "sdg": 6,
    "name": "Freshwater withdrawal (% of available freshwater resources)",
    "dataCount": "52",
    "red": "17",
    "orange": "5",
    "yellow": "5",
    "green": "25",
    "median": "29.7",
    "sourcePage": 11,
    "sourceTable": 7
  },
  {
    "sdg": 6,
    "name": "Scarce water consumption embodied in imports (m³ H₂Oeq/capita)",
    "dataCount": "47",
    "red": "10",
    "orange": "2",
    "yellow": "9",
    "green": "26",
    "median": "725",
    "sourcePage": 11,
    "sourceTable": 7
  },
  {
    "sdg": 7,
    "name": "Renewable energy share in total final energy consumption (%)",
    "dataCount": "52",
    "red": "37",
    "orange": "8",
    "yellow": "3",
    "green": "4",
    "median": "4.7",
    "sourcePage": 12,
    "sourceTable": 8
  },
  {
    "sdg": 7,
    "name": "CO₂ emissions from fuel combustion per total electricity output (MtCO₂/TWh)",
    "dataCount": "52",
    "red": "34",
    "orange": "7",
    "yellow": "7",
    "green": "4",
    "median": "1.8",
    "sourcePage": 12,
    "sourceTable": 8
  },
  {
    "sdg": 7,
    "name": "Population with access to clean fuels and technology for cooking (%)",
    "dataCount": "50",
    "red": "22",
    "orange": "1",
    "yellow": "4",
    "green": "23",
    "median": "78.9",
    "sourcePage": 12,
    "sourceTable": 8
  },
  {
    "sdg": 7,
    "name": "Population with access to electricity (%)",
    "dataCount": "52",
    "red": "20",
    "orange": "3",
    "yellow": "3",
    "green": "26",
    "median": "97.3",
    "sourcePage": 12,
    "sourceTable": 8
  },
  {
    "sdg": 8,
    "name": "Fundamental labor rights are effectively guaranteed (worst 0-1 best)",
    "dataCount": "36",
    "red": "17",
    "orange": "18",
    "yellow": "1",
    "green": "0",
    "median": "0.52",
    "sourcePage": 13,
    "sourceTable": 9
  },
  {
    "sdg": 8,
    "name": "Adults with an account at a bank or other financial institution (% of population aged 15 or over)",
    "dataCount": "48",
    "red": "23",
    "orange": "11",
    "yellow": "9",
    "green": "5",
    "median": "51.6",
    "sourcePage": 13,
    "sourceTable": 9
  },
  {
    "sdg": 8,
    "name": "Adjusted GDP growth index (worst 0-100 best)",
    "dataCount": "51",
    "red": "13",
    "orange": "21",
    "yellow": "14",
    "green": "3",
    "median": "56.3",
    "sourcePage": 13,
    "sourceTable": 9
  },
  {
    "sdg": 8,
    "name": "Victims of modern slavery (per 1,000 population)",
    "dataCount": "48",
    "red": "10",
    "orange": "10",
    "yellow": "19",
    "green": "9",
    "median": "6.6",
    "sourcePage": 13,
    "sourceTable": 9
  },
  {
    "sdg": 8,
    "name": "Unemployment rate (% of total labor force, ages 15+)",
    "dataCount": "52",
    "red": "14",
    "orange": "4",
    "yellow": "7",
    "green": "27",
    "median": "4.8",
    "sourcePage": 13,
    "sourceTable": 9
  },
  {
    "sdg": 9,
    "name": "Total patent applications by applicant's origin (per million population)",
    "dataCount": "49",
    "red": "25",
    "orange": "23",
    "yellow": "1",
    "green": "0",
    "median": "8.1",
    "sourcePage": 14,
    "sourceTable": 10
  },
  {
    "sdg": 9,
    "name": "Expenditure on research and development (% of GDP)",
    "dataCount": "41",
    "red": "38",
    "orange": "2",
    "yellow": "1",
    "green": "0",
    "median": "0.21",
    "sourcePage": 14,
    "sourceTable": 10
  },
  {
    "sdg": 9,
    "name": "E-government: Online Services Index (worst 0-1 best)",
    "dataCount": "52",
    "red": "28",
    "orange": "10",
    "yellow": "8",
    "green": "6",
    "median": "0.48",
    "sourcePage": 14,
    "sourceTable": 10
  },
  {
    "sdg": 9,
    "name": "Articles published in academic journals (per 1,000 population)",
    "dataCount": "52",
    "red": "16",
    "orange": "20",
    "yellow": "4",
    "green": "12",
    "median": "0.13",
    "sourcePage": 14,
    "sourceTable": 10
  },
  {
    "sdg": 9,
    "name": "Logistics Performance Index: Infrastructure Score (worst 1-5 best)",
    "dataCount": "51",
    "red": "5",
    "orange": "29",
    "yellow": "9",
    "green": "8",
    "median": "2.4",
    "sourcePage": 14,
    "sourceTable": 10
  },
  {
    "sdg": 9,
    "name": "Population using the internet (%)",
    "dataCount": "52",
    "red": "21",
    "orange": "4",
    "yellow": "6",
    "green": "21",
    "median": "67.0",
    "sourcePage": 14,
    "sourceTable": 10
  },
  {
    "sdg": 9,
    "name": "Score of top 3 universities in Times Higher Education (worst 0-100 best)",
    "dataCount": "52",
    "red": "0",
    "orange": "24",
    "yellow": "5",
    "green": "23",
    "median": "21.8",
    "sourcePage": 14,
    "sourceTable": 10
  },
  {
    "sdg": 9,
    "name": "Rural population with access to all-season roads (%)",
    "dataCount": "52",
    "red": "4",
    "orange": "14",
    "yellow": "19",
    "green": "15",
    "median": "82.6",
    "sourcePage": 14,
    "sourceTable": 10
  },
  {
    "sdg": 9,
    "name": "Mobile broadband subscriptions (per 100 population)",
    "dataCount": "52",
    "red": "10",
    "orange": "7",
    "yellow": "7",
    "green": "28",
    "median": "82.9",
    "sourcePage": 14,
    "sourceTable": 10
  },
  {
    "sdg": 10,
    "name": "Palma ratio",
    "dataCount": "43",
    "red": "30",
    "orange": "2",
    "yellow": "6",
    "green": "5",
    "median": "1.4",
    "sourcePage": 16,
    "sourceTable": 11
  },
  {
    "sdg": 10,
    "name": "Gini coefficient",
    "dataCount": "43",
    "red": "5",
    "orange": "16",
    "yellow": "11",
    "green": "11",
    "median": "34.9",
    "sourcePage": 16,
    "sourceTable": 11
  },
  {
    "sdg": 11,
    "name": "Annual mean concentration of PM2.5 (μg/m³)",
    "dataCount": "52",
    "red": "33",
    "orange": "7",
    "yellow": "11",
    "green": "1",
    "median": "28.9",
    "sourcePage": 17,
    "sourceTable": 12
  },
  {
    "sdg": 11,
    "name": "Proportion of urban population living in slums (%)",
    "dataCount": "52",
    "red": "30",
    "orange": "6",
    "yellow": "4",
    "green": "12",
    "median": "37.8",
    "sourcePage": 17,
    "sourceTable": 12
  },
  {
    "sdg": 11,
    "name": "Population with convenient access to public transport in cities (%)",
    "dataCount": "44",
    "red": "32",
    "orange": "3",
    "yellow": "6",
    "green": "3",
    "median": "35.9",
    "sourcePage": 17,
    "sourceTable": 12
  },
  {
    "sdg": 11,
    "name": "Access to improved water source, piped (% of urban population)",
    "dataCount": "46",
    "red": "15",
    "orange": "12",
    "yellow": "12",
    "green": "7",
    "median": "84.2",
    "sourcePage": 17,
    "sourceTable": 12
  },
  {
    "sdg": 12,
    "name": "Electronic waste that is not recollected (kg/capita)",
    "dataCount": "52",
    "red": "11",
    "orange": "6",
    "yellow": "7",
    "green": "28",
    "median": "3.2",
    "sourcePage": 19,
    "sourceTable": 13,
    "worsening": "0"
  },
  {
    "sdg": 12,
    "name": "Nitrogen emissions associated with imports (kg/capita)",
    "dataCount": "47",
    "red": "10",
    "orange": "0",
    "yellow": "8",
    "green": "29",
    "median": "6.1",
    "sourcePage": 19,
    "sourceTable": 13,
    "worsening": "4"
  },
  {
    "sdg": 12,
    "name": "Production-based nitrogen emissions (kg/capita)",
    "dataCount": "47",
    "red": "3",
    "orange": "4",
    "yellow": "16",
    "green": "24",
    "median": "19.2",
    "sourcePage": 19,
    "sourceTable": 13,
    "worsening": "2"
  },
  {
    "sdg": 12,
    "name": "Air pollution associated with imports (DALYs per 1,000 population)",
    "dataCount": "47",
    "red": "5",
    "orange": "2",
    "yellow": "9",
    "green": "31",
    "median": "1.3",
    "sourcePage": 19,
    "sourceTable": 13,
    "worsening": "3"
  },
  {
    "sdg": 12,
    "name": "Production-based air pollution (DALYs per 1,000 population)",
    "dataCount": "47",
    "red": "2",
    "orange": "5",
    "yellow": "14",
    "green": "26",
    "median": "1.6",
    "sourcePage": 19,
    "sourceTable": 13,
    "worsening": "1"
  },
  {
    "sdg": 12,
    "name": "Municipal solid waste (kg/capita/day)",
    "dataCount": "52",
    "red": "3",
    "orange": "3",
    "yellow": "6",
    "green": "40",
    "median": "0.55",
    "sourcePage": 19,
    "sourceTable": 13,
    "worsening": "0"
  },
  {
    "sdg": 12,
    "name": "Exports of plastic waste (kg/capita)",
    "dataCount": "44",
    "red": "0",
    "orange": "1",
    "yellow": "6",
    "green": "37",
    "median": "0.16",
    "sourcePage": 19,
    "sourceTable": 13,
    "worsening": "1"
  },
  {
    "sdg": 13,
    "name": "CO₂ emissions from fossil fuel combustion and cement production (tCO₂/capita)",
    "dataCount": "52",
    "red": "16",
    "orange": "2",
    "yellow": "6",
    "green": "28",
    "median": "1.5",
    "sourcePage": 20,
    "sourceTable": 14
  },
  {
    "sdg": 13,
    "name": "CO₂ emissions embodied in fossil fuel exports (tonnes/capita)",
    "dataCount": "49",
    "red": "12",
    "orange": "4",
    "yellow": "1",
    "green": "32",
    "median": "0.04",
    "sourcePage": 20,
    "sourceTable": 14
  },
  {
    "sdg": 13,
    "name": "GHG emissions embodied in imports (tCO₂equiv/capita)",
    "dataCount": "47",
    "red": "9",
    "orange": "2",
    "yellow": "10",
    "green": "26",
    "median": "0.86",
    "sourcePage": 20,
    "sourceTable": 14
  },
  {
    "sdg": 14,
    "name": "Mean area that is protected in marine sites important to biodiversity (%)",
    "dataCount": "37",
    "red": "30",
    "orange": "4",
    "yellow": "0",
    "green": "3",
    "median": "40.3",
    "sourcePage": 21,
    "sourceTable": 15
  },
  {
    "sdg": 14,
    "name": "Ocean Health Index: Clean Waters score (worst 0-100 best)",
    "dataCount": "41",
    "red": "24",
    "orange": "5",
    "yellow": "4",
    "green": "8",
    "median": "60.4",
    "sourcePage": 21,
    "sourceTable": 15
  },
  {
    "sdg": 14,
    "name": "Fish caught that are then discarded (%)",
    "dataCount": "41",
    "red": "5",
    "orange": "5",
    "yellow": "7",
    "green": "24",
    "median": "3.9",
    "sourcePage": 21,
    "sourceTable": 15
  },
  {
    "sdg": 14,
    "name": "Fish caught by trawling or dredging (%)",
    "dataCount": "41",
    "red": "0",
    "orange": "4",
    "yellow": "20",
    "green": "17",
    "median": "11.2",
    "sourcePage": 21,
    "sourceTable": 15
  },
  {
    "sdg": 14,
    "name": "Fish caught from overexploited or collapsed stocks (% of total catch)",
    "dataCount": "28",
    "red": "1",
    "orange": "2",
    "yellow": "3",
    "green": "22",
    "median": "14.4",
    "sourcePage": 21,
    "sourceTable": 15
  },
  {
    "sdg": 14,
    "name": "Marine biodiversity threats embodied in imports (per million population)",
    "dataCount": "45",
    "red": "2",
    "orange": "0",
    "yellow": "5",
    "green": "38",
    "median": "0.01",
    "sourcePage": 21,
    "sourceTable": 15
  },
  {
    "sdg": 15,
    "name": "Mean area that is protected in terrestrial sites important to biodiversity (%)",
    "dataCount": "52",
    "red": "43",
    "orange": "6",
    "yellow": "1",
    "green": "2",
    "median": "42.1",
    "sourcePage": 22,
    "sourceTable": 16
  },
  {
    "sdg": 15,
    "name": "Mean area that is protected in freshwater sites important to biodiversity (%)",
    "dataCount": "44",
    "red": "33",
    "orange": "3",
    "yellow": "2",
    "green": "6",
    "median": "38.7",
    "sourcePage": 22,
    "sourceTable": 16
  },
  {
    "sdg": 15,
    "name": "Permanent deforestation (% of forest area, 3-year average)",
    "dataCount": "32",
    "red": "10",
    "orange": "5",
    "yellow": "8",
    "green": "9",
    "median": "0.15",
    "sourcePage": 22,
    "sourceTable": 16
  },
  {
    "sdg": 15,
    "name": "Red List Index of species survival (worst 0-1 best)",
    "dataCount": "51",
    "red": "6",
    "orange": "8",
    "yellow": "13",
    "green": "24",
    "median": "0.90",
    "sourcePage": 22,
    "sourceTable": 16
  },
  {
    "sdg": 15,
    "name": "Imported deforestation (m²/capita)",
    "dataCount": "47",
    "red": "1",
    "orange": "2",
    "yellow": "6",
    "green": "38",
    "median": "3.1",
    "sourcePage": 22,
    "sourceTable": 16
  },
  {
    "sdg": 16,
    "name": "Press Freedom Index (worst 0-100 best)",
    "dataCount": "52",
    "red": "36",
    "orange": "10",
    "yellow": "4",
    "green": "2",
    "median": "43.3",
    "sourcePage": 23,
    "sourceTable": 17
  },
  {
    "sdg": 16,
    "name": "Corruption Perceptions Index (worst 0-100 best)",
    "dataCount": "52",
    "red": "38",
    "orange": "6",
    "yellow": "6",
    "green": "2",
    "median": "31.0",
    "sourcePage": 23,
    "sourceTable": 17
  },
  {
    "sdg": 16,
    "name": "Expropriations are lawful and adequately compensated (worst 0-1 best)",
    "dataCount": "36",
    "red": "21",
    "orange": "11",
    "yellow": "2",
    "green": "2",
    "median": "0.48",
    "sourcePage": 23,
    "sourceTable": 17
  },
  {
    "sdg": 16,
    "name": "Timeliness of administrative proceedings (worst 0-1 best)",
    "dataCount": "36",
    "red": "20",
    "orange": "9",
    "yellow": "5",
    "green": "2",
    "median": "0.40",
    "sourcePage": 23,
    "sourceTable": 17
  },
  {
    "sdg": 16,
    "name": "Children involved in child labor (%)",
    "dataCount": "35",
    "red": "24",
    "orange": "4",
    "yellow": "6",
    "green": "1",
    "median": "16.9",
    "sourcePage": 23,
    "sourceTable": 17
  },
  {
    "sdg": 16,
    "name": "Access to and affordability of justice (worst 0-1 best)",
    "dataCount": "36",
    "red": "19",
    "orange": "7",
    "yellow": "10",
    "green": "0",
    "median": "0.50",
    "sourcePage": 23,
    "sourceTable": 17
  },
  {
    "sdg": 16,
    "name": "Unsentenced detainees (% of prison population)",
    "dataCount": "43",
    "red": "18",
    "orange": "3",
    "yellow": "5",
    "green": "17",
    "median": "38.2",
    "sourcePage": 23,
    "sourceTable": 17
  },
  {
    "sdg": 16,
    "name": "Crime is effectively controlled (worst 0-1 best)",
    "dataCount": "36",
    "red": "7",
    "orange": "11",
    "yellow": "11",
    "green": "7",
    "median": "0.70",
    "sourcePage": 23,
    "sourceTable": 17
  },
  {
    "sdg": 16,
    "name": "Birth registrations with civil authority (% of children under age 5)",
    "dataCount": "51",
    "red": "15",
    "orange": "3",
    "yellow": "12",
    "green": "21",
    "median": "95.6",
    "sourcePage": 23,
    "sourceTable": 17
  },
  {
    "sdg": 16,
    "name": "Homicides (per 100,000 population)",
    "dataCount": "36",
    "red": "11",
    "orange": "0",
    "yellow": "8",
    "green": "17",
    "median": "1.7",
    "sourcePage": 23,
    "sourceTable": 17
  },
  {
    "sdg": 16,
    "name": "Exports of major conventional weapons (TIV per 100,000 population)",
    "dataCount": "52",
    "red": "0",
    "orange": "0",
    "yellow": "7",
    "green": "45",
    "median": "0.00",
    "sourcePage": 23,
    "sourceTable": 17
  },
  {
    "sdg": 17,
    "name": "Government spending on health and education (% of GDP)",
    "dataCount": "50",
    "red": "21",
    "orange": "19",
    "yellow": "6",
    "green": "4",
    "median": "5.3",
    "sourcePage": 25,
    "sourceTable": 18
  },
  {
    "sdg": 17,
    "name": "Statistical Performance Index (worst 0-100 best)",
    "dataCount": "52",
    "red": "8",
    "orange": "18",
    "yellow": "20",
    "green": "6",
    "median": "65.2",
    "sourcePage": 25,
    "sourceTable": 18
  },
  {
    "sdg": 17,
    "name": "Other countries: Government revenue excluding grants (% of GDP)",
    "dataCount": "28",
    "red": "13",
    "orange": "6",
    "yellow": "6",
    "green": "3",
    "median": "16.7",
    "sourcePage": 25,
    "sourceTable": 18
  },
  {
    "sdg": 17,
    "name": "Index of countries' support to UN-based multilateralism (worst 0-100 best)",
    "dataCount": "52",
    "red": "5",
    "orange": "13",
    "yellow": "27",
    "green": "7",
    "median": "65.9",
    "sourcePage": 25,
    "sourceTable": 18
  },
  {
    "sdg": 17,
    "name": "For high-income and all OECD DAC countries: International concessional public finance, including official development assistance (% of GNI)",
    "dataCount": "4",
    "red": "1",
    "orange": "2",
    "yellow": "1",
    "green": "0",
    "median": "0.44",
    "sourcePage": 25,
    "sourceTable": 18
  },
  {
    "sdg": 17,
    "name": "Corporate Tax Haven Score (best 0-100 worst)",
    "dataCount": "52",
    "red": "2",
    "orange": "0",
    "yellow": "0",
    "green": "50",
    "median": "0.00",
    "sourcePage": 25,
    "sourceTable": 18
  },
  {
    "sdg": 17,
    "name": "Shifted profits of multinationals (US$ billion)",
    "dataCount": "52",
    "red": "0",
    "orange": "1",
    "yellow": "1",
    "green": "50",
    "median": "0.00",
    "sourcePage": 25,
    "sourceTable": 18
  }
];
