#!/usr/bin/env python3
"""Compile a pinned official release into an additive, reviewable import plan. No network or writes to Supabase."""
import csv, hashlib, importlib.util, io, json, re, sys, unicodedata, zipfile
from pathlib import Path
from urllib.parse import urlsplit
ROOT=Path(__file__).resolve().parents[1]
sys.dont_write_bytecode=True
DIR=ROOT/'.codex-temp/current-university-sources'
SHA='ba74e3892a3379b5d2112dbc78c310f4c04849d36ac9cef9e3cb5f8556e76477'
SOURCE='https://collegescorecard.ed.gov/data/'
ARCHIVE='https://ed-public-download.scorecard.network/downloads/Most-Recent-Cohorts-Institution_10152026.zip'
CHECKED='2026-10-21T00:21:43.013Z'
spec=importlib.util.spec_from_file_location('audit',ROOT/'scripts/stage-university-scorecard.py');audit=importlib.util.module_from_spec(spec);spec.loader.exec_module(audit)
audit.CSV_MEMBERS.add('Most-Recent-Cohorts-Institution_10152026.csv')
audit.METRIC_FIELDS=(*audit.METRIC_FIELDS,'STUFACR')
def norm(s):return re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFKD',s).lower())
def website(raw):
 try:
  u=urlsplit(raw if '://' in raw else 'https://'+raw)
  if u.scheme not in ('http','https') or not u.hostname or u.username or u.password:return ''
  host=u.hostname.lower().removeprefix('www.')
  if not re.fullmatch(r'[a-z0-9.-]+\.[a-z]{2,}',host) or host.endswith(('.local','.internal','.test')) or len(raw)>1500:return ''
  return 'https://'+u.netloc+(u.path.rstrip('/') if u.path!='/' else '')
 except ValueError:return ''
FIELDS={
 'UGDS':('Undergraduate enrolment','students','Fall 2024','Degree/certificate-seeking undergraduates; not total university enrolment.'),
 'TUITIONFEE_IN':('In-state tuition and fees','USD / academic year','2025–26','Published undergraduate in-state fees, before aid. Not a current international fee quote.'),
 'TUITIONFEE_OUT':('Out-of-state tuition and fees','USD / academic year','2025–26','Published undergraduate out-of-state fees, before aid. International charges and programme fees may differ.'),
 'COSTT4_A':('Average cost of attendance','USD / academic year','2024–25','Average for full-time first-time undergraduates receiving Title IV aid, including fees, books and living costs. Not your individual or international budget.'),
 'C150_4':('Completion within 150% of normal time','%','Fall 2019 / AY2019–20 entry cohort','First-time, full-time degree/certificate-seeking cohort. Typically six years for a bachelor degree; not a current-student graduation prediction.'),
 'RET_FT4':('First-year retention','%','Fall 2023 entry cohort','First-time, full-time bachelor-seeking students returning the next fall.'),
 'SATVR25':('SAT reading/writing · 25th percentile','points','Fall 2024','Enrolled students who submitted scores; not a minimum admission requirement.'),
 'SATVR75':('SAT reading/writing · 75th percentile','points','Fall 2024','Enrolled students who submitted scores; not a minimum admission requirement.'),
 'SATMT25':('SAT mathematics · 25th percentile','points','Fall 2024','Enrolled students who submitted scores; not a minimum admission requirement.'),
 'SATMT75':('SAT mathematics · 75th percentile','points','Fall 2024','Enrolled students who submitted scores; not a minimum admission requirement.'),
 'STUFACR':('Student-to-faculty ratio','students per faculty member','Fall 2024','IPEDS institutional ratio; not average class size or a programme-specific ratio.'),
}
TOPICS={'PCIP01':'Agriculture','PCIP03':'Environment and natural resources','PCIP04':'Architecture','PCIP09':'Communication','PCIP11':'Computer science','PCIP13':'Education','PCIP14':'Engineering','PCIP16':'Languages','PCIP19':'Human sciences','PCIP23':'English','PCIP24':'Liberal arts','PCIP26':'Biology','PCIP27':'Mathematics','PCIP30':'Interdisciplinary studies','PCIP38':'Philosophy and religion','PCIP40':'Physical sciences','PCIP42':'Psychology','PCIP43':'Public safety','PCIP44':'Public administration','PCIP45':'Social sciences','PCIP50':'Arts','PCIP51':'Health sciences','PCIP52':'Business','PCIP54':'History'}
def compile_rows():
 b=(DIR/'institutions-2026-10-15.zip').read_bytes()
 if len(b)!=24212719 or hashlib.sha256(b).hexdigest()!=SHA:raise ValueError('Pinned archive verification failed')
 if hashlib.sha256((DIR/'dictionary-2026.xlsx').read_bytes()).hexdigest()!='b11eb3623f00de6f4ae1bd2325738b555ffb735d7c9c30c7aaaac2fbd6977bf3':raise ValueError('Reviewed dictionary changed')
 with zipfile.ZipFile(io.BytesIO(b)) as z:
  member,_=audit.validate_members(z)
  with z.open(member) as f:records,report=audit.audit_rows(csv.DictReader(io.TextIOWrapper(f,encoding='utf-8-sig',newline='')))
 existing=json.loads((ROOT/'.codex-temp/live-university-existing.json').read_text())['universities']
 names={norm(r['name']):r['id'] for r in existing}
 # Reviewed UNITID reconciliations to preserve original profile identity and all admin edits.
 aliases={'166683':'uni_mit','243744':'uni_stanford','166027':'uni_harvard','110635':'uni_berkeley','130794':'uni_yale','215062':'uni_penn','190415':'uni_cornell','110404':'uni_caltech'}
 aliases={k:v for k,v in aliases.items() if v in {x['id'] for x in existing}}
 universities=[];facts=[];reconciled=[];seen=set()
 for record in records:
  r=record['raw_source_fields'];uid=r['UNITID'];matched=aliases.get(uid) or names.get(norm(r['INSTNM']))
  if matched:reconciled.append({'unitid':uid,'name':r['INSTNM'],'preservedId':matched});continue
  key=(norm(r['INSTNM']),r['CITY'],r['STABBR'])
  if key in seen:raise ValueError('Duplicate candidate name requires review: '+r['INSTNM'])
  seen.add(key);id='uni_scorecard_'+uid
  figures=[]
  for field,(label,unit,period,notes) in FIELDS.items():
   val=r.get(field,'')
   if not val or val in ('NULL','PrivacySuppressed','PS','NA'):continue
   n=float(val)
   if n<0:continue
   if unit=='%':n=round(n*100,2)
   figures.append({'metric':field,'label':label,'value':int(n) if n.is_integer() else n,'unit':unit,'period':period,'notes':notes})
  tags=[label for field,label in TOPICS.items() if r.get(field) not in (None,'','NULL','PrivacySuppressed','NA') and float(r[field])>0]
  prov={'provider':'U.S. Department of Education · College Scorecard','sourceUrl':SOURCE,'archiveUrl':ARCHIVE,'dictionaryUrl':'https://collegescorecard.ed.gov/files/CollegeScorecardDataDictionary.xlsx','releaseDate':'2026-10-15','checkedAt':CHECKED,'archiveSHA256':SHA,'unitid':uid,'country':'United States','state':r['STABBR'],'website':website(r.get('INSTURL','')),'figures':figures,'subjectPeriod':'2024–25 awards','subjectNotes':'Subject tags indicate fields in which awards were conferred in AY2024–25. They do not verify current programmes, specialisms or entry requirements.'}
  universities.append({'id':id,'name':r['INSTNM'],'location':f"{r['CITY']}, {r['STABBR']}, United States",'rank':None,'type':{'1':'Public','2':'Private nonprofit','3':'Private for-profit'}.get(r['CONTROL'],'Institution'),'tags':tags,'description':f"{r['INSTNM']} is listed in the U.S. Department of Education’s October 2026 College Scorecard release as a predominantly bachelor-awarding, four-year institution. Explore its dated data and official website before choosing a programme.",'requirements':'Confirm your programme, accepted international qualifications, English-language evidence, test policy, deadlines and application documents on the university’s official website. These have not been individually verified.','provenance':prov})
  if r.get('ADM_RATE') not in (None,'','NULL','PrivacySuppressed','NA'):
   rate=round(float(r['ADM_RATE'])*100,2)
   facts.append({'id':f'scorecard_20261015_{uid}_admission','university_id':id,'metric':'acceptance_rate','value_text':f'{rate:g}%','numeric_value':rate,'unit':'%','period':'Fall 2024 entrants','provider':prov['provider'],'source_url':SOURCE,'verified_at':CHECKED,'notes':'Historical institution-level undergraduate admission rate (IPEDS 2024–25 collection). Not a programme-specific or international-applicant rate, and not your probability of admission. Source release: 15 October 2026.','published':True})
 result={'releaseDate':'2026-10-15','sourceUrl':SOURCE,'archiveUrl':ARCHIVE,'archiveSHA256':SHA,'dictionarySHA256':hashlib.sha256((DIR/'dictionary-2026.xlsx').read_bytes()).hexdigest(),'audit':report,'reconciled':reconciled,'universities':universities,'facts':facts}
 (DIR/'import-plan.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
 print(json.dumps({'candidates':len(records),'newProfiles':len(universities),'newAdmissionFacts':len(facts),'reconciled':reconciled,'numericIssues':len(report['numeric_sanity_issues']),'duplicateIds':report['duplicate_unitid_count']},ensure_ascii=False))
if __name__=='__main__':compile_rows()
