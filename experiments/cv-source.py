"""Compare the two public issue attachments against saved HH records (pip install pypdf)."""

import hashlib
import re
import sys
from pathlib import Path

from pypdf import PdfReader


def normalized(text):
    return ''.join(ch for ch in text.casefold() if ch.isalnum())


for language, path in zip(('en', 'ru'), sys.argv[1:], strict=True):
    pdf = PdfReader(path)
    text = '\n'.join(page.extract_text() for page in pdf.pages)
    stamp = re.search(r'(?:Resume updated|Резюме обновлено).*', text)[0]
    body = normalized('\n'.join(line for line in text.splitlines() if stamp not in line))
    source = Path(f'src/data/hh/cv.{language}.lino')
    print(language, len(pdf.pages), stamp)
    for file in [Path(path), source]:
        print(file.name, hashlib.sha256(file.read_bytes()).hexdigest())
    # Emit only source line numbers. Contact details in the PDFs stay private.
    for field in ('skills', 'about', 'company', 'position', 'description'):
        count = 0
        misses = []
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
        print(field, count, 'not found verbatim after normalization', misses)
