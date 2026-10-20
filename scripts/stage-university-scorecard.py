#!/usr/bin/env python3
"""Audit/stage a pinned College Scorecard archive locally; never import or publish.

Run --self-test offline, then --download once. Subsequent runs use --offline.
Only Python's standard library is required. Outputs stay under .codex-temp/.
"""

import argparse
import csv
from collections import Counter
from datetime import datetime, timezone
from decimal import Decimal, InvalidOperation
import hashlib
import io
import json
from pathlib import Path, PurePosixPath
import re
import stat
import sys
import tempfile
import time
import unittest
from unittest import mock
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener
import zipfile


WORKSPACE = Path(__file__).resolve().parents[1]
OUTPUT = WORKSPACE / '.codex-temp' / 'university-scorecard-2025'
SOURCE_URL = ('https://ed-public-download.scorecard.network/downloads/'
              'Most-Recent-Cohorts-Institution_05192025.zip')
CATALOG_URL = 'https://catalog.data.gov/dataset/college-scorecard'
TECHNICAL_URL = 'https://collegescorecard.ed.gov/files/InstitutionDataDocumentation.pdf'
DICTIONARY_URL = ('https://data.ed.gov/dataset/9dc70e6b-8426-4d71-b9d5-70ce6094a3f4/'
                  'resource/658b5b83-ac9f-4e41-913e-9ba9411d7967/download/'
                  'collegescorecarddatadictionary.xlsx')
LICENSE_URL = 'http://www.opendefinition.org/licenses/cc-by'
EXPECTED_BYTES = 24_026_521
EXPECTED_SHA256 = '74d464963c2948b7b6e97df6864345055b177466325a2b06c54f0e50e910b8e4'
MAX_DOWNLOAD_BYTES = 32 * 1024 * 1024
MAX_UNCOMPRESSED_BYTES = 512 * 1024 * 1024
MAX_SECONDS = 180
SOCKET_TIMEOUT_SECONDS = 20
MAX_ROWS = 100_000
MAX_COLUMNS = 10_000
CSV_MEMBERS = {'Most-Recent-Cohorts-Institution.csv',
               'Most-Recent-Cohorts-Institution_05192025.csv'}
US_STATES_DC = frozenset(('AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA '
                          'MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX '
                          'UT VT VA WA WV WI WY').split())
REQUIRED_FIELDS = ('UNITID', 'INSTNM', 'STABBR', 'CURROPER', 'PREDDEG', 'HIGHDEG', 'ICLEVEL')
IDENTITY_FIELDS = ('UNITID', 'OPEID', 'OPEID6', 'INSTNM', 'CITY', 'STABBR', 'ZIP', 'INSTURL',
                   'MAIN', 'NUMBRANCH', 'CURROPER', 'PREDDEG', 'HIGHDEG', 'ICLEVEL', 'CONTROL',
                   'OPEFLAG', 'LATITUDE', 'LONGITUDE', 'UGDS')
METRIC_FIELDS = ('ADM_RATE', 'ADM_RATE_ALL', 'SATVR25', 'SATVR75', 'SATMT25', 'SATMT75',
                 'ACTCM25', 'ACTCM75', 'SAT_AVG', 'TUITIONFEE_IN', 'TUITIONFEE_OUT',
                 'COSTT4_A', 'COSTT4_P', 'NPT4_PUB', 'NPT4_PRIV', 'C150_4',
                 'C150_4_POOLED_SUPP', 'RET_FT4', 'MD_EARN_WNE_P10', 'MN_EARN_WNE_P10',
                 'MD_EARN_WNE_P6', 'COUNT_WNE_P10', 'COUNT_NWNE_P10')
FILTERS = (
    ('operating_in_source', 'CURROPER = 1', lambda r: r['CURROPER'] == '1'),
    ('predominantly_bachelors', 'PREDDEG = 3', lambda r: r['PREDDEG'] == '3'),
    ('bachelors_or_graduate_awards', 'HIGHDEG in {3, 4}', lambda r: r['HIGHDEG'] in {'3', '4'}),
    ('four_year_offering', 'ICLEVEL = 1', lambda r: r['ICLEVEL'] == '1'),
    ('us_50_states_and_dc', 'STABBR in 50 U.S. states or DC', lambda r: r['STABBR'] in US_STATES_DC),
)
CLASSIFICATION_NOTES = {
    'CURROPER': '1 denotes operating in this source snapshot; not a live operational check.',
    'PREDDEG': '3 denotes predominantly bachelor award conferring; largest award category, not necessarily a majority.',
    'HIGHDEG': '3 bachelor or 4 graduate denotes highest award conferred, derived from IPEDS completions.',
    'ICLEVEL': '1 denotes four-year institutional offering; differs from awards actually conferred.',
    'scope': 'Conservative intersection; excludes associate-predominant colleges that also award bachelors and graduate-only institutions.',
}
LIMITATIONS = [
    'U.S. 50 states and DC only; not a global university catalog. UNITID identifies institutions/campuses, not deduplicated university systems.',
    'Pinned May 19, 2025 archive; individual fields use different historical cohorts. Retrieval date does not make a value current.',
    'Raw strings are preserved. Missing/suppressed values are never replaced with zero, inferred values or national averages.',
    'INSTURL is an unverified raw institutional URL, not an admissions URL. No institution website was crawled.',
    'ADM_RATE is a historical institution-level admissions rate, not an individual chance, program requirement or international admission rate.',
    'Tuition and net-price fields are historical; in-state/out-of-state fees are not verified international fees or a current offer.',
    'C150_4 is a cohort graduation measure at 150 percent of normal time, not a graduation probability for every student.',
    'MD_EARN_WNE_P10 and related earnings fields concern federally aided entry cohorts working and not enrolled ten years after entry; they are not employability, employment rates or guaranteed salaries.',
    'OPEID-level pooling can associate the same federal outcomes with multiple UNITIDs; do not sum or treat those as independent university outcomes.',
    'PCIP fields describe historical award shares by CIP subject, not a verified current degree/program catalog.',
    'No rankings, sustainability scores, admissions contacts, current deadlines or accreditation claims are invented.',
    'Staging candidates require cohort/dictionary review and identity matching against existing profiles before a separate guarded import; this script never imports.',
]


def utc_now():
    return datetime.now(timezone.utc).isoformat(timespec='seconds')


def write_json(path, value):
    temporary = path.with_suffix(path.suffix + '.tmp')
    with temporary.open('w', encoding='utf-8', newline='\n') as stream:
        json.dump(value, stream, ensure_ascii=False, indent=2, allow_nan=False)
        stream.write('\n')
    temporary.replace(path)


def sha256_file(path):
    digest = hashlib.sha256()
    with path.open('rb') as stream:
        for block in iter(lambda: stream.read(128 * 1024), b''):
            digest.update(block)
    return digest.hexdigest()


def validate_source_url(url):
    if url != SOURCE_URL or urlsplit(url).scheme != 'https':
        raise ValueError('Only the exact HTTPS catalog-listed 2025 archive is allowed.')


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, request, fp, code, message, headers, newurl):
        raise ValueError('Archive redirects are refused; review the official catalog before changing the pinned source.')


def acquire_archive(directory, allow_download):
    """One body request maximum per staging directory; no retry, cached reuse only."""
    directory.mkdir(parents=True, exist_ok=True)
    archive = directory / Path(urlsplit(SOURCE_URL).path).name
    receipt_path = directory / 'download-receipt.json'
    if archive.exists():
        if not receipt_path.exists():
            raise ValueError('Cached archive has no acquisition receipt; refusing an unproven source.')
        receipt = json.loads(receipt_path.read_text(encoding='utf-8'))
        if (receipt.get('status') != 'complete' or receipt.get('url') != SOURCE_URL
                or archive.stat().st_size != EXPECTED_BYTES
                or receipt.get('sha256') != EXPECTED_SHA256
                or receipt.get('sha256') != sha256_file(archive)):
            raise ValueError('Cached archive failed URL/receipt/size/SHA-256 verification.')
        return archive, receipt
    if receipt_path.exists():
        raise ValueError('A previous acquisition attempt is recorded. No automatic second download is permitted.')
    if not allow_download:
        raise ValueError('No cached archive. Use --download for the single authorized acquisition.')
    validate_source_url(SOURCE_URL)
    receipt = {'url': SOURCE_URL, 'attempted_at_utc': utc_now(), 'status': 'attempted',
               'expected_bytes': EXPECTED_BYTES, 'retry_policy': 'No automatic second request.'}
    # Persist intent before opening the connection, so failures cannot silently retry.
    # Exclusive creation also blocks two simultaneous first-time acquisitions.
    with receipt_path.open('x', encoding='utf-8', newline='\n') as stream:
        json.dump(receipt, stream, indent=2)
        stream.write('\n')
    partial = archive.with_suffix('.zip.part')
    start = time.monotonic()
    try:
        request = Request(SOURCE_URL, headers={'User-Agent': 'FocusED-local-source-audit/1.0',
                                               'Accept': 'application/zip', 'Accept-Encoding': 'identity'})
        with build_opener(NoRedirect()).open(request, timeout=SOCKET_TIMEOUT_SECONDS) as response:
            if response.status != 200 or response.geturl() != SOURCE_URL:
                raise ValueError('Unexpected archive status or final URL.')
            if response.headers.get('Content-Length') != str(EXPECTED_BYTES):
                raise ValueError('Archive length differs from the verified 24,026,521-byte source.')
            digest = hashlib.sha256()
            total = 0
            with partial.open('xb') as stream:
                while True:
                    if time.monotonic() - start > MAX_SECONDS:
                        raise TimeoutError('Archive exceeded the 180-second transfer deadline.')
                    block = response.read(64 * 1024)
                    if not block:
                        break
                    total += len(block)
                    if total > min(MAX_DOWNLOAD_BYTES, EXPECTED_BYTES):
                        raise ValueError('Archive exceeded the size bound.')
                    digest.update(block)
                    stream.write(block)
            if total != EXPECTED_BYTES:
                raise ValueError('Archive transfer is incomplete.')
            if digest.hexdigest() != EXPECTED_SHA256:
                raise ValueError('Archive SHA-256 differs from the verified pinned source.')
            receipt.update(status='complete', bytes=total, sha256=digest.hexdigest(),
                           retrieved_at_utc=utc_now(), last_modified=response.headers.get('Last-Modified'),
                           content_type=response.headers.get('Content-Type'))
        partial.replace(archive)
        write_json(receipt_path, receipt)
    except Exception as error:
        receipt.update(status='failed', error=f'{type(error).__name__}: {error}')
        write_json(receipt_path, receipt)
        raise
    return archive, receipt


def validate_members(archive):
    """Validate *all* member names and sizes before opening any member; never extract."""
    members = archive.infolist()
    if not members or len(members) > 20:
        raise ValueError('ZIP member count outside bounds.')
    names = set()
    total = 0
    candidates = []
    for member in members:
        # orig_filename retains NUL/separator input that ZipInfo may normalize.
        name = member.orig_filename
        normalized = name.replace('\\', '/')
        path = PurePosixPath(normalized)
        mode = member.external_attr >> 16
        if (not name or '\x00' in name or normalized.startswith('/') or ':' in normalized
                or '..' in path.parts or name != normalized or stat.S_ISLNK(mode)):
            raise ValueError(f'Unsafe ZIP member: {name!r}')
        if normalized in names or member.flag_bits & 1:
            raise ValueError('Duplicate or encrypted ZIP member.')
        names.add(normalized)
        total += member.file_size
        if total > MAX_UNCOMPRESSED_BYTES or member.file_size < 0:
            raise ValueError('ZIP uncompressed size outside bounds.')
        if member.file_size > max(1, member.compress_size) * 200:
            raise ValueError('ZIP compression ratio outside bounds.')
        if normalized in CSV_MEMBERS and not member.is_dir():
            candidates.append(member)
    if len(candidates) != 1:
        raise ValueError('ZIP must contain exactly one expected institution CSV at archive root.')
    return candidates[0], [{'name': m.filename, 'bytes': m.file_size,
                             'compressed_bytes': m.compress_size, 'crc32': f'{m.CRC:08x}'} for m in members]


def value_status(raw):
    # Preserve source text; classifications operate on exact strings, with no coercion.
    if raw is None:
        return 'absent_column'
    if raw.strip() == '':
        return 'missing_empty'
    if raw in {'NA', 'NULL'}:
        return 'missing_' + raw
    if raw in {'PS', 'PrivacySuppressed'}:
        return 'suppressed_' + raw
    return 'present'


def metric_error(field, raw):
    if value_status(raw) != 'present':
        return None
    try:
        value = Decimal(raw)
    except InvalidOperation:
        return 'not_numeric'
    if not value.is_finite():
        return 'not_finite'
    if value < 0:
        return 'negative'
    if field in {'ADM_RATE', 'ADM_RATE_ALL', 'C150_4', 'C150_4_POOLED_SUPP', 'RET_FT4'} or field.startswith('PCIP'):
        if value > 1:
            return 'outside_0_1'
    return None


def audit_rows(reader):
    header = reader.fieldnames
    if not header or len(header) > MAX_COLUMNS or len(set(header)) != len(header):
        raise ValueError('Invalid, duplicate or oversized CSV header.')
    missing = set(REQUIRED_FIELDS) - set(header)
    if missing:
        raise ValueError(f'Missing required columns: {sorted(missing)}')
    requested = list(IDENTITY_FIELDS + METRIC_FIELDS)
    requested += sorted(field for field in header if re.fullmatch(r'PCIP\d\d', field))
    fields = list(dict.fromkeys(field for field in requested if field in header))
    absent_fields = [field for field in IDENTITY_FIELDS + METRIC_FIELDS if field not in header]
    funnel = Counter()
    exclusions = Counter()
    markers_all = {field: Counter() for field in fields}
    markers_eligible = {field: Counter() for field in fields}
    class_counts = {field: Counter() for field in ('CURROPER', 'PREDDEG', 'HIGHDEG', 'ICLEVEL', 'CONTROL', 'STABBR') if field in header}
    unitid_hashes = {}
    duplicates = []
    invalid_ids = []
    metric_issues = []
    staged = []
    names = Counter()
    source_rows = 0
    for row_number, row in enumerate(reader, start=2):
        source_rows += 1
        if source_rows > MAX_ROWS:
            raise ValueError('CSV row count exceeds safety bound.')
        if None in row or any(value is None for value in row.values()):
            raise ValueError(f'CSV row {row_number} does not match the header.')
        unitid = row['UNITID']
        # Hash the entire source row, including columns not retained in staging.
        row_hash = hashlib.sha256(json.dumps(row, ensure_ascii=False, separators=(',', ':')).encode('utf-8')).hexdigest()
        if not re.fullmatch(r'[1-9]\d*', unitid):
            invalid_ids.append({'csv_row': row_number, 'UNITID': unitid})
        elif unitid in unitid_hashes:
            duplicates.append({'UNITID': unitid, 'csv_row': row_number,
                               'kind': 'exact' if unitid_hashes[unitid] == row_hash else 'conflicting'})
        else:
            unitid_hashes[unitid] = row_hash
        for field in fields:
            markers_all[field][value_status(row[field])] += 1
        for field in class_counts:
            class_counts[field][row[field]] += 1
        funnel['input_rows'] += 1
        eligible = True
        for name, expression, predicate in FILTERS:
            if not predicate(row):
                exclusions[expression] += 1
                eligible = False
                break
            funnel[name] += 1
        if not eligible:
            continue
        if not row['INSTNM'].strip():
            raise ValueError(f'Eligible institution {unitid} has no name.')
        for field in fields:
            markers_eligible[field][value_status(row[field])] += 1
            if field in METRIC_FIELDS or field.startswith('PCIP'):
                issue = metric_error(field, row[field])
                if issue:
                    metric_issues.append({'UNITID': unitid, 'field': field, 'raw': row[field], 'issue': issue})
        names[(row['INSTNM'], row['STABBR'])] += 1
        staged.append({'source_csv_row': row_number, 'source_row_sha256': row_hash,
                       'raw_source_fields': {field: row[field] for field in fields}})
    # Fail closed for ambiguous source grain. The report is still returned for inspection.
    identity_valid = not duplicates and not invalid_ids
    staged.sort(key=lambda record: int(record['raw_source_fields']['UNITID']) if record['raw_source_fields']['UNITID'].isdigit() else -1)
    report = {
        'source_row_count': source_rows, 'source_column_count': len(header),
        'source_columns': header, 'retained_raw_columns': fields, 'requested_columns_absent': absent_fields,
        'filter_funnel': dict(funnel), 'first_failed_filter_counts': dict(exclusions),
        'filters_in_order': [{'name': name, 'expression': expression} for name, expression, _ in FILTERS],
        'eligible_row_count': len(staged), 'unique_source_unitids': len(unitid_hashes),
        'duplicate_unitid_count': len(duplicates), 'duplicate_unitids': duplicates,
        'invalid_unitids': invalid_ids, 'identity_valid': identity_valid,
        'classification_distributions_all_rows': {field: dict(counts) for field, counts in class_counts.items()},
        'value_status_all_rows': {field: dict(counts) for field, counts in markers_all.items()},
        'value_status_eligible_rows': {field: dict(counts) for field, counts in markers_eligible.items()},
        'numeric_sanity_issues': metric_issues,
        'same_name_same_state_groups': [{'INSTNM': name, 'STABBR': state, 'count': count}
                                       for (name, state), count in sorted(names.items()) if count > 1],
        'target_minimum': 501, 'target_supported_by_data': len(staged) >= 501 and identity_valid,
        'staged_record_count': len(staged) if identity_valid else 0,
    }
    return staged if identity_valid else [], report


def stage(archive_path, receipt, directory):
    csv.field_size_limit(256 * 1024)
    with zipfile.ZipFile(archive_path) as archive:
        member, members = validate_members(archive)
        with archive.open(member) as binary:
            with io.TextIOWrapper(binary, encoding='utf-8-sig', newline='') as text:
                records, report = audit_rows(csv.DictReader(text, strict=True))
    provenance = {
        'publisher': 'U.S. Department of Education, Office of Planning, Evaluation and Policy Development',
        'catalog_url': CATALOG_URL, 'archive_url': SOURCE_URL, 'archive_date_from_filename': '2025-05-19',
        'catalog_dataset_modified': '2025-09-12', 'catalog_last_checked': '2026-10-15T23:29',
        'catalog_verified_on': '2026-10-20', 'license_as_listed': LICENSE_URL,
        'catalog_verification_method': 'Official catalog manually verified on 2026-10-20; this script does not refresh its metadata.',
        'license_note': 'Catalog lists Creative Commons Attribution without a version; preserve publisher/source attribution.',
        'technical_documentation_url': TECHNICAL_URL, 'technical_documentation_version': 'September 2025',
        'dictionary_url': DICTIONARY_URL, 'archive_sha256': receipt['sha256'],
        'download_receipt': receipt, 'zip_members': members, 'csv_member': member.filename,
    }
    report.update(schema_version=1, generated_at_utc=utc_now(), provenance=provenance,
                  population='Operating in-source, predominantly bachelor award institutions in 50 U.S. states and DC',
                  grain='One CSV source row per UNITID; campuses/branches are not merged into systems.',
                  classification_notes=CLASSIFICATION_NOTES, limitations=LIMITATIONS,
                  publication_status='Local candidates only; no app, cloud or existing profile changes.',
                  missing_marker_policy='Recognize empty, NA, NULL, PS and PrivacySuppressed separately; preserve raw source strings.')
    payload = {'schema_version': 1, 'publication_status': report['publication_status'],
               'scope': report['population'], 'provenance': provenance,
               'limitations': LIMITATIONS, 'record_count': len(records), 'institutions': records}
    write_json(directory / 'staged-institutions.json', payload)
    write_json(directory / 'staging-report.json', report)
    lines = ['# College Scorecard local staging audit', '',
             f"Source archive: {SOURCE_URL}", f"Archive SHA-256: `{receipt['sha256']}`", '',
             f"Input: {report['source_row_count']:,} rows; {report['source_column_count']:,} columns.",
             f"Eligible: {report['eligible_row_count']:,}; staged: {len(records):,}; target 501 supported: {report['target_supported_by_data']}.",
             f"Duplicate UNITIDs: {report['duplicate_unitid_count']}; invalid UNITIDs: {len(report['invalid_unitids'])}.",
             f"Numeric sanity issues: {len(report['numeric_sanity_issues'])}.", '', '## Filter funnel', '']
    lines += [f'- {name}: {count:,}' for name, count in report['filter_funnel'].items()]
    lines += ['', '## Limitations', ''] + ['- ' + limitation for limitation in LIMITATIONS]
    (directory / 'staging-report.md').write_text('\n'.join(lines) + '\n', encoding='utf-8')
    if not report['identity_valid']:
        raise ValueError('Source identity audit failed; report written and zero records staged.')
    return report


class OfflineChecks(unittest.TestCase):
    def fixture_rows(self, changes=()):
        fields = list(REQUIRED_FIELDS) + ['CONTROL', 'ADM_RATE', 'TUITIONFEE_IN', 'MD_EARN_WNE_P10']
        base = dict(UNITID='123456', INSTNM='Fixture University', STABBR='CA', CURROPER='1',
                    PREDDEG='3', HIGHDEG='4', ICLEVEL='1', CONTROL='2', ADM_RATE='0.5',
                    TUITIONFEE_IN='12000', MD_EARN_WNE_P10='PS')
        text = io.StringIO(newline='')
        writer = csv.DictWriter(text, fieldnames=fields)
        writer.writeheader()
        for change in changes or ({},):
            writer.writerow(dict(base, **change))
        text.seek(0)
        return csv.DictReader(text)

    def test_zip_paths_and_symlinks_are_rejected_before_read(self):
        for name in ('../escape.csv', '/absolute.csv', 'C:/escape.csv', 'folder\\escape.csv', 'folder/../../escape.csv'):
            with self.subTest(name=name), io.BytesIO() as buffer:
                with zipfile.ZipFile(buffer, 'w') as archive:
                    unsafe = zipfile.ZipInfo('placeholder')
                    # Windows ZipInfo normalizes separators in its constructor.
                    # Set the stored filename explicitly to exercise hostile input.
                    unsafe.filename = name
                    archive.writestr(unsafe, 'fixture')
                    archive.writestr('Most-Recent-Cohorts-Institution.csv', 'fixture')
                buffer.seek(0)
                with zipfile.ZipFile(buffer) as archive:
                    with self.assertRaises(ValueError):
                        validate_members(archive)
        with io.BytesIO() as buffer:
            with zipfile.ZipFile(buffer, 'w') as archive:
                link = zipfile.ZipInfo('link')
                link.create_system = 3
                link.external_attr = (stat.S_IFLNK | 0o777) << 16
                archive.writestr(link, '/outside')
                archive.writestr('Most-Recent-Cohorts-Institution.csv', 'fixture')
            buffer.seek(0)
            with zipfile.ZipFile(buffer) as archive:
                with self.assertRaises(ValueError):
                    validate_members(archive)

    def test_valid_zip_is_read_without_extraction(self):
        with io.BytesIO() as buffer:
            with zipfile.ZipFile(buffer, 'w') as archive:
                archive.writestr('Most-Recent-Cohorts-Institution.csv', 'UNITID\n123456\n')
            buffer.seek(0)
            with zipfile.ZipFile(buffer) as archive:
                member, members = validate_members(archive)
                self.assertEqual(member.filename, 'Most-Recent-Cohorts-Institution.csv')
                self.assertEqual(len(members), 1)

    def test_eligibility_intersection_and_funnel(self):
        changes = ({}, {'UNITID': '2', 'CURROPER': '0'}, {'UNITID': '3', 'PREDDEG': '2'},
                   {'UNITID': '4', 'HIGHDEG': '2'}, {'UNITID': '5', 'ICLEVEL': '2'},
                   {'UNITID': '6', 'STABBR': 'PR'}, {'UNITID': '7', 'CURROPER': 'NA'})
        records, report = audit_rows(self.fixture_rows(changes))
        self.assertEqual(len(records), 1)
        self.assertEqual(list(report['filter_funnel'].values()), [7, 5, 4, 3, 2, 1])
        self.assertEqual(sum(report['first_failed_filter_counts'].values()), 6)

    def test_duplicate_exact_or_conflicting_unitids_fail_closed(self):
        for second, expected in (({}, 'exact'), ({'ADM_RATE': '0.7'}, 'conflicting')):
            records, report = audit_rows(self.fixture_rows(({}, second)))
            self.assertEqual(records, [])
            self.assertEqual(report['duplicate_unitids'][0]['kind'], expected)
            self.assertFalse(report['identity_valid'])
        records, report = audit_rows(self.fixture_rows(({'UNITID': 'NA'},)))
        self.assertEqual(records, [])
        self.assertEqual(len(report['invalid_unitids']), 1)

    def test_markers_preserved_and_zero_is_observed(self):
        self.assertEqual([value_status(raw) for raw in ('', 'NA', 'NULL', 'PS', 'PrivacySuppressed', '0')],
                         ['missing_empty', 'missing_NA', 'missing_NULL', 'suppressed_PS',
                          'suppressed_PrivacySuppressed', 'present'])
        records, report = audit_rows(self.fixture_rows(({'ADM_RATE': 'NULL', 'TUITIONFEE_IN': '0'},)))
        self.assertEqual(records[0]['raw_source_fields']['ADM_RATE'], 'NULL')
        self.assertEqual(records[0]['raw_source_fields']['TUITIONFEE_IN'], '0')
        self.assertEqual(report['value_status_eligible_rows']['MD_EARN_WNE_P10'], {'suppressed_PS': 1})
        self.assertEqual(report['numeric_sanity_issues'], [])

    def test_metric_bounds_do_not_rewrite_values(self):
        records, report = audit_rows(self.fixture_rows(({'ADM_RATE': '1.01', 'TUITIONFEE_IN': '-1'},)))
        self.assertEqual(len(report['numeric_sanity_issues']), 2)
        self.assertEqual(records[0]['raw_source_fields']['ADM_RATE'], '1.01')
        self.assertEqual(metric_error('ADM_RATE', 'NaN'), 'not_finite')
        self.assertEqual(metric_error('ADM_RATE', 'unknown'), 'not_numeric')

    def test_allowlist_and_no_automatic_download_retry(self):
        for url in ('http://ed-public-download.scorecard.network/downloads/file.zip',
                    SOURCE_URL + '?other=1', 'https://example.com/file.zip'):
            with self.assertRaises(ValueError):
                validate_source_url(url)
        with tempfile.TemporaryDirectory() as folder:
            directory = Path(folder)
            write_json(directory / 'download-receipt.json', {'status': 'attempted'})
            with self.assertRaisesRegex(ValueError, 'previous acquisition'):
                acquire_archive(directory, True)
            # Simulate a race after the exists checks: the exclusive file open
            # must fail before the opener can make a request.
            with mock.patch.object(Path, 'exists', return_value=False):
                with self.assertRaises(FileExistsError):
                    acquire_archive(directory, True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument('--self-test', action='store_true', help='Run synthetic offline safety/data-quality checks only.')
    mode.add_argument('--download', action='store_true', help='Permit the single pinned archive acquisition, or reuse a verified cache.')
    mode.add_argument('--offline', action='store_true', help='Reproduce staging from the verified cached archive without network.')
    arguments = parser.parse_args()
    if arguments.self_test:
        result = unittest.TextTestRunner(verbosity=2).run(unittest.defaultTestLoader.loadTestsFromTestCase(OfflineChecks))
        return 0 if result.wasSuccessful() else 1
    archive, receipt = acquire_archive(OUTPUT, arguments.download)
    report = stage(archive, receipt, OUTPUT)
    print(json.dumps({'output': str(OUTPUT), 'source_rows': report['source_row_count'],
                      'eligible': report['eligible_row_count'], 'staged': report['staged_record_count'],
                      'duplicate_unitids': report['duplicate_unitid_count'],
                      'numeric_sanity_issues': len(report['numeric_sanity_issues']),
                      'target_501_supported': report['target_supported_by_data'],
                      'archive_sha256': receipt['sha256']}, indent=2))
    return 0


if __name__ == '__main__':
    try:
        sys.exit(main())
    except (OSError, ValueError, zipfile.BadZipFile, csv.Error) as error:
        print(f'Staging stopped: {error}', file=sys.stderr)
        sys.exit(1)
