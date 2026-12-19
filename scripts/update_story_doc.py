"""Rewrites the last section of docs/HISTORIA.md and the visual map from the content files.

Run it from the root of the repository after changing a story case: python scripts/update_story_doc.py
"""

import json
from pathlib import Path

import story_map

DATA = Path('src/data')
DOC = Path('docs/HISTORIA.md')
START = '<!-- GERADO: não edite à mão, rode scripts/update_story_doc.py -->'
END = '<!-- FIM -->'
STAMPS = {'approved': 'APROVADO', 'denied': 'NEGADO', 'fraud': 'FRAUDE', 'settlement': 'ACORDO'}


def load(name):
    return json.loads((DATA / name).read_text(encoding='utf-8'))


def money(amount):
    return f'${amount:,}'.replace(',', '.')


def describe(case, cases, codes, supers):
    form = case['form']
    clauses = ', '.join(codes[rule] for rule in case['violatedRuleIds'])
    verdict = STAMPS[case['expectedVerdict']] + (f' ({clauses})' if clauses else '')
    lines = [
        f"### Dia {case['day']}: {case['claimant']['name']}, {case['claimant']['occupation']}",
        '',
        f"`{case['id']}`",
        '',
    ]
    if 'requires' in case:
        asked = cases[case['requires']['caseId']]
        stamps = ' ou '.join(STAMPS[verdict] for verdict in case['requires']['verdicts'])
        lines.append(f"- **Só aparece se:** {asked['claimant']['name']} (dia {asked['day']}) recebeu {stamps}.")
    lines += [
        f"- **Pedido:** {money(form['claimedAmount'])}, contra {supers[form['claimedSuperId']]}. {form['description']}",
        f'- **Pelo manual:** {verdict}',
    ]
    for variant in case.get('variants', []):
        asked = cases[variant['requires']['caseId']]
        stamps = ' ou '.join(STAMPS[verdict] for verdict in variant['requires']['verdicts'])
        amount = money(variant.get('claimedAmount', form['claimedAmount']))
        extra = f" Na foto: {variant['hotspot']['description']}" if 'hotspot' in variant else ''
        lines.append(f"- **Se no dia {asked['day']} recebeu {stamps}:** \"{variant['greeting']}\" Pede {amount}.{extra}")
    for verdict_id, outcome in case['outcomes'].items():
        lines.append(f"- **{STAMPS[verdict_id]}:** \"{outcome['newspaper']['headline']}\"")
    if not case['outcomes']:
        lines.append('- Não sai no jornal.')
    return '\n'.join(lines)


def main():
    all_cases = load('fixedCases.json')
    cases = {case['id']: case for case in all_cases}
    codes = {rule['id']: rule['code'] for rule in load('rules.json')}
    supers = {entry['id']: entry['name'] for entry in load('heroes.json')}
    section = '\n\n'.join(describe(case, cases, codes, supers) for case in all_cases)

    text = DOC.read_text(encoding='utf-8')
    before, rest = text.split(START)
    after = rest.split(END)[1]
    DOC.write_text(f'{before}{START}\n\n{section}\n\n{END}{after}', encoding='utf-8', newline='\n')
    story_map.build()


if __name__ == '__main__':
    main()
