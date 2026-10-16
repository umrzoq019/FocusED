import { UNIVERSITY_DIRECTORY_FACTS } from './university-directory.mjs';
// Original source IDs retain their provenance. New records add missing IDs only.
const verified_at = '2026-10-12T00:00:00Z';
const qs = 'https://www.topuniversities.com/qs-top-uni-wur';
const fact = (university_id, suffix, metric, value_text, numeric_value, unit, period, provider, source_url, notes = '') => ({ id: `focused_fact_${university_id}_${suffix}`, university_id, metric, value_text, numeric_value, unit, period, provider, source_url, verified_at, notes, published: true });
export const UNIVERSITY_FACTS = [
    fact('uni_mit','qs2027','ranking','#1',1,'global rank','2027','QS World University Rankings',qs,'Overall institutional ranking; provider methodology differs from subject rankings.'),
    fact('uni_stanford','qs2027','ranking','=2',2,'global rank','2027','QS World University Rankings',qs,'Joint second; institutional ranking does not predict individual admission.'),
    fact('uni_oxford','qs2027','ranking','#4',4,'global rank','2027','QS World University Rankings',qs),
    fact('uni_harvard','qs2027','ranking','#5',5,'global rank','2027','QS World University Rankings',qs),
    fact('uni_nus','qs2027','ranking','#10',10,'global rank','2027','QS World University Rankings',qs),
    fact('uni_mit','rate2029','acceptance_rate','4.6%',4.6,'%','Class of 2029','MIT Facts','https://facts.mit.edu/undergraduate-admissions/','First-year offers divided by applications, as rounded by MIT. All applicants; not an international or programme-specific rate.'),
    fact('uni_mit','applications2029','applications','29,281',29281,'applicants','Class of 2029','MIT Facts','https://facts.mit.edu/undergraduate-admissions/','First-year applications.'),
    fact('uni_mit','offers2029','offers','1,334',1334,'offers','Class of 2029','MIT Facts','https://facts.mit.edu/undergraduate-admissions/','Offers of first-year admission.'),
    fact('uni_mit','enrolled2029','enrolled','1,155',1155,'students','Class of 2029','MIT Facts','https://facts.mit.edu/undergraduate-admissions/','First-year students enrolled.'),
    fact('uni_harvard','applications2029','applications','47,893',47893,'applicants','Class of 2029','Harvard College','https://college.harvard.edu/admissions/admissions-statistics'),
    fact('uni_harvard','offers2029','offers','2,003',2003,'offers','Class of 2029','Harvard College','https://college.harvard.edu/admissions/admissions-statistics','Includes admission from the waiting list.'),
    fact('uni_harvard','enrolled2029','enrolled','1,675',1675,'students','Class of 2029','Harvard College','https://college.harvard.edu/admissions/admissions-statistics'),
    fact('uni_mit','apply2026','admissions_url','Undergraduate application guide',null,'','Checked October 2026','MIT Admissions','https://mitadmissions.org/apply/'),
    fact('uni_harvard','apply2026','admissions_url','Undergraduate application guide',null,'','Checked October 2026','Harvard College','https://college.harvard.edu/admissions/apply'),
    fact('uni_stanford','apply2026','admissions_url','First-year requirements and deadlines',null,'','Checked October 2026','Stanford Undergraduate Admission','https://admission.stanford.edu/apply/first-year/index.html','Institution page dated October 2025; confirm the chosen application cycle.'),
    fact('uni_oxford','apply2026','admissions_url','Undergraduate application guide',null,'','2027 entry','University of Oxford','https://www.ox.ac.uk/admissions/undergraduate/applying/guide-for-applicants'),
    fact('uni_nus','apply2026','admissions_url','Admissions routes',null,'','Checked October 2026','National University of Singapore','https://www.nus.edu.sg/oam/admissions'),
    ...[['uni_mit','United States'],['uni_harvard','United States'],['uni_stanford','United States'],['uni_oxford','United Kingdom'],['uni_nus','Singapore']].map(([id,country]) => fact(id,'country2027','country',country,null,'','2027','QS World University Rankings',qs)),
    ...[
        fact('uni_mit','cost202627','total_cost','$92,760 before financial aid',92760,'USD','2026–2027 academic year','MIT Admissions','https://mitadmissions.org/afford/cost-aid-basics/access-affordability/','Published cost of attendance before aid. Confirm personal travel and other additional costs with Student Financial Services.'),
        fact('uni_mit','aid20261016','financial_aid_url','Financial aid and cost guidance',null,'','Checked October 2026','MIT Admissions','https://mitadmissions.org/afford/cost-aid-basics/access-affordability/','Need-blind admissions and aid based on demonstrated financial need; individual awards are determined by MIT.'),
        fact('uni_harvard','tuition202627','tuition','$62,226 tuition only',62226,'USD','2026–2027 academic year','Harvard College','https://college.harvard.edu/financial-aid/how-aid-works','Tuition excludes fees, housing, food, books, personal expenses, transport and any additional required insurance.'),
        fact('uni_harvard','cost202627','total_cost','$95,134–$100,134 before aid; insurance may be extra',null,'USD','2026–2027 academic year','Harvard College','https://college.harvard.edu/financial-aid/how-aid-works','Published billed and unbilled cost range includes variable transportation. Required health insurance is additional unless waived; a single total is not inferred.'),
        fact('uni_harvard','aid20261016','financial_aid_url','Financial aid eligibility and cost guidance',null,'','Checked October 2026','Harvard College','https://college.harvard.edu/financial-aid/how-aid-works','International students are eligible for the same need-based aid as American students. Individual financial circumstances determine awards.'),
    ].map(row => ({ ...row, verified_at: '2026-10-16T00:00:00Z' })),
    ...UNIVERSITY_DIRECTORY_FACTS,
];
