"""Compare the original issue attachments with source records and optional exports (pip install pypdf)."""

import argparse
import hashlib
import re
from pathlib import Path

from pypdf import PdfReader


def check_paper(pdf, width, height):
    for page in pdf.pages:
        assert abs(float(page.mediabox.width) - width) < 1
        assert abs(float(page.mediabox.height) - height) < 1


def normalized(text):
    return ''.join(ch for ch in text.casefold() if ch.isalnum())


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('english', type=Path)
parser.add_argument('russian', type=Path)
parser.add_argument('--us', type=Path)
parser.add_argument('--printed', type=Path, help='Directory written by experiments/cv-editor.mjs')
args = parser.parse_args()
errors = 0

for language, path in [('en', args.english), ('ru', args.russian)]:
    pdf = PdfReader(path)
    text = '\n'.join(page.extract_text() for page in pdf.pages)
    stamp = re.search(r'(?:Resume updated|Резюме обновлено).*', text)[0]
    body = normalized('\n'.join(line for line in text.splitlines() if stamp not in line))
    source = Path(f'src/data/hh/cv.{language}.lino')
    print(language, len(pdf.pages), stamp)
    for file in [Path(path), source]:
        print(file.name, hashlib.sha256(file.read_bytes()).hexdigest())
    printed = ''
    if args.printed:
        export = PdfReader(args.printed / f'ru-{language}.pdf')
        assert len(export.pages) == len(pdf.pages) == 8
        check_paper(export, 595, 842)
        printed = normalized(' '.join(page.extract_text() for page in export.pages))
    # Emit only source line numbers. Contact details in the PDFs stay private.
    for field in ('skills', 'about', 'company', 'position', 'description'):
        count = 0
        misses = []
        export_misses = []
        active = False
        for number, line in enumerate(source.read_text().splitlines(), 1):
            value = line.strip()
            if value.startswith(("'", '"')):
                if not active:
                    continue
            else:
                key, _, value = value.partition(' ')
                active = key == field
                if not active:
                    continue
            if normalized(value):
                count += 1
                if normalized(value) not in body:
                    misses.append(number)
                # The public site follows the explicit ownership correction in issue 59.
                if field == 'position' and normalized(value) in ('foundercto', 'основательтехническийдиректор'):
                    value = 'Owner' if language == 'en' else 'Владелец'
                if args.printed and normalized(value) not in printed:
                    export_misses.append(number)
        print(field, count, 'missing source lines in attachment', misses)
        if args.printed:
            print(field, count, 'missing source lines in print', export_misses)
        errors += len(misses) + len(export_misses)

if args.us:
    print(args.us.name, hashlib.sha256(args.us.read_bytes()).hexdigest())
    original = PdfReader(args.us)
    assert len(original.pages) == 2
    periods = r'(?i)\b[A-Z][a-z]{2} \d{4} [-–] (?:Present|[A-Z][a-z]{2} \d{4})'
    headings = [
        ['Professional summary', 'Technical skills', 'Professional experience'],
        ['Professional experience (continued)', 'Earlier experience', 'Education', 'Languages'],
    ]
    if args.printed:
        export = PdfReader(args.printed / 'usResume-en.pdf')
        assert len(export.pages) == 2
        check_paper(export, 612, 792)
        russian = PdfReader(args.printed / 'usResume-ru.pdf')
        assert len(russian.pages) == 2
        check_paper(russian, 612, 792)
    for i, page in enumerate(original.pages):
        text = page.extract_text()
        dates = [normalized(d) for d in re.findall(periods, text)]
        assert len(dates) == (4 if i == 0 else 8)
        labels = headings[i]
        if i == 0:
            labels += [
                'AI Engineering Lead / Senior Full-Stack Engineer',
                'Languages',
                'AI & automation',
                'Full stack & data',
                'Infrastructure',
            ]
        for document in [text] + ([export.pages[i].extract_text()] if args.printed else []):
            assert [normalized(d) for d in re.findall(periods, document)] == dates
            for label in labels:
                assert normalized(label) in normalized(document), label
        print('US page', i + 1, len(dates), 'ordered dates and', len(labels), 'reference labels checked')
if errors:
    raise SystemExit(f'{errors} missing source lines')
