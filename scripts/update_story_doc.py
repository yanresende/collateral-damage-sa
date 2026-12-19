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


def describe(case, cases, notes, codes, supers):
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
    for line in case.get('extraStatements', []):
        asked = line['requires']
        if asked['caseId'] in notes:
            reason = ' ou '.join(notes[asked['caseId']]['choice'][verdict]['label'] for verdict in asked['verdicts'])
            reason = f"no dia {notes[asked['caseId']]['day']} você escolheu {reason}"
        else:
            stamps = ' ou '.join(STAMPS[verdict] for verdict in asked['verdicts'])
            reason = f"{cases[asked['caseId']]['claimant']['name']} (dia {cases[asked['caseId']]['day']}) recebeu {stamps}"
        lines.append(f"- **Fala a mais, se {reason}:** \"{line['text']}\"")
    if 'panic' in case:
        lines.append(f"- **Botão de pânico:** {case['panic']['text']}")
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


def describe_note(note):
    lines = [f"### Dia {note['day']}, na sua mesa: {note['title']}", '', f"`{note['caseId']}`", '', '> ' + ' '.join(note['lines'])]
    if 'choice' in note:
        choice = note['choice']
        lines.append('')
        for verdict in ('approved', 'denied'):
            answer = choice[verdict]
            income = f" +{money(answer['income']['amount'])} no fechamento." if 'income' in answer else ''
            default = ' Vale também sem resposta.' if choice['unanswered'] == verdict else ''
            lines.append(f"- **{answer['label']}:** {answer['result']}{income}{default}")
    return '\n'.join(lines)


def main():
    all_cases = load('fixedCases.json')
    cases = {case['id']: case for case in all_cases}
    notes = {note['caseId']: note for note in load('deskNotes.json')}
    codes = {rule['id']: rule['code'] for rule in load('rules.json')}
    supers = {entry['id']: entry['name'] for entry in load('heroes.json')}
    section = '\n\n'.join(
        [describe(case, cases, notes, codes, supers) for case in all_cases] + [describe_note(note) for note in notes.values()]
    )

    text = DOC.read_text(encoding='utf-8')
    before, rest = text.split(START)
    after = rest.split(END)[1]
    DOC.write_text(f'{before}{START}\n\n{section}\n\n{END}{after}', encoding='utf-8', newline='\n')
    story_map.build()


if __name__ == '__main__':
    main()
