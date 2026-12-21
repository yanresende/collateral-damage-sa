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
TRUST = 'vera-trust'
ZE = 'ze-month'
ZE_MONTH = {
    'approved': 'você ajudou o Seu Zé na maior parte do mês',
    'settlement': 'você ajudou o Seu Zé pela metade',
    'denied': 'você negou o Seu Zé quase sempre',
}
BRIBE = 'day8-bribe'
SHUTTER = 'day29-shutter'
GRUDGE = story_map.GRUDGE['caseId']
STAMPS = {'approved': 'APROVADO', 'denied': 'NEGADO', 'fraud': 'FRAUDE', 'settlement': 'ACORDO'}


def load(name):
    return json.loads((DATA / name).read_text(encoding='utf-8'))


def money(amount):
    return f'${amount:,}'.replace(',', '.')


def explain(asked, cases, notes):
    """The conditions in words. Several of them must all be met."""
    reasons = []
    for condition in asked if isinstance(asked, list) else [asked]:
        case_id, verdicts = condition['caseId'], condition['verdicts']
        if case_id == TRUST:
            reasons.append('a Vera Lins confia em você' if 'approved' in verdicts else 'a Vera Lins não confia em você')
        elif case_id == ZE:
            reasons.append(' ou '.join(ZE_MONTH[verdict] for verdict in verdicts))
        elif case_id in notes:
            labels = ' ou '.join(notes[case_id]['choice'][verdict]['label'] for verdict in verdicts)
            reasons.append(f"no dia {notes[case_id]['day']} você escolheu {labels}")
        elif case_id == BRIBE:
            reasons.append('você devolveu o envelope do dia 8' if verdicts == ['denied'] else 'você guardou o envelope do dia 8')
        elif case_id == GRUDGE:
            reasons.append(f"o Sr. Vance (dia 5) recebeu {' ou '.join(STAMPS[verdict] for verdict in verdicts)}")
        elif case_id == SHUTTER:
            reasons.append('no dia 29 você apertou o Botão de Pânico')
        else:
            stamps = ' ou '.join(STAMPS[verdict] for verdict in verdicts)
            reasons.append(f"{cases[case_id]['claimant']['name']} (dia {cases[case_id]['day']}) recebeu {stamps}")
    return ' e '.join(reasons)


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
        lines.append(f"- **Só aparece se:** {explain(case['requires'], cases, notes)}.")
    lines += [
        f"- **Pedido:** {money(form['claimedAmount'])}, contra {supers[form['claimedSuperId']]}. {form['description']}",
        f'- **Pelo manual:** {verdict}',
    ]
    if 'absence' in case:
        lines.append(f"- **Não vem se {explain(case['absence']['requires'], cases, notes)}.** No guichê: \"{case['absence']['text']}\"")
    for line in case.get('extraStatements', []):
        lines.append(f"- **Fala a mais, se {explain(line['requires'], cases, notes)}:** \"{line['text']}\"")
    if 'panic' in case:
        lines.append(f"- **Botão de pânico:** {case['panic']['text']}")
    for variant in case.get('variants', []):
        amount = money(variant.get('claimedAmount', form['claimedAmount']))
        extra = f" Na foto: {variant['hotspot']['description']}" if 'hotspot' in variant else ''
        lines.append(f"- **Se {explain(variant['requires'], cases, notes)}:** \"{variant['greeting']}\" \"{variant['statement']}\" Pede {amount}.{extra}")
    for verdict_id, outcome in case['outcomes'].items():
        lines.append(f"- **{STAMPS[verdict_id]}:** \"{outcome['newspaper']['headline']}\"")
    if not case['outcomes']:
        lines.append('- Não sai no jornal.')
    return '\n'.join(lines)


def describe_note(note, cases, notes):
    lines = [f"### Dia {note['day']}, na sua mesa: {note['title']}", '', f"`{note['caseId']}`", '', '> ' + ' '.join(note['lines'])]
    if 'requires' in note:
        lines += ['', f"- **Só aparece se:** {explain(note['requires'], cases, notes)}."]
    for line in note.get('extraLines', []):
        lines.append(f"- **Linha a mais, se {explain(line['requires'], cases, notes)}:** \"{line['text']}\"")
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
        [describe(case, cases, notes, codes, supers) for case in all_cases] + [describe_note(note, cases, notes) for note in notes.values()]
    )

    text = DOC.read_text(encoding='utf-8')
    before, rest = text.split(START)
    after = rest.split(END)[1]
    DOC.write_text(f'{before}{START}\n\n{section}\n\n{END}{after}', encoding='utf-8', newline='\n')
    story_map.build()


if __name__ == '__main__':
    main()
