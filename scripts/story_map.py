"""Builds docs/mapa-da-historia.html, the visual map of the decisions, from the content files.

scripts/update_story_doc.py runs this. The page itself is scripts/story_map_template.html.
"""

import base64
import json
from pathlib import Path

DATA = Path('src/data')
OFFICE = Path('src/assets/office')
TEMPLATE = Path('scripts/story_map_template.html')
OUTPUT = Path('docs/mapa-da-historia.html')
# Came with the art package, under another name (see src/components/office.ts).
PORTRAIT_FILES = {'claimant-marlene-prado': 'dona_marlene'}
VERDICTS = ['approved', 'settlement', 'denied', 'fraud']
TITLES = {
    'day1-ze-da-banca': 'A banca congelada',
    'day2-fake-web': 'A teia de lã',
    'day3-frankie-reyes': 'O sedan cortado ao meio',
    'day6-mecha-doom': 'O robô gigante',
    'day8-celeste-amaral': 'A floricultura',
    'day5-valdir-fire': 'O fogo de celofane',
    'day11-valdir-ice': 'O gelo de isopor',
    'day18-valdir-ghost': 'A gosma de marca-texto',
    'day22-valdir-rust': 'A ferrugem de páprica',
    'day25-valdir-quake': 'O terremoto de canetinha',
}


def load(name):
    return json.loads((DATA / name).read_text(encoding='utf-8'))


def money(amount):
    return f'${amount:,}'.replace(',', '.')


def image(path):
    return 'data:image/png;base64,' + base64.b64encode(path.read_bytes()).decode()


def conditions(entry):
    asked = entry.get('requires', [])
    return asked if isinstance(asked, list) else [asked]


def follows(entry, case_id, verdict):
    """Whether this content exists because of this stamp. Content with two conditions is the bribe's."""
    asked = conditions(entry)
    return len(asked) == 1 and asked[0]['caseId'] == case_id and verdict in asked[0]['verdicts']


def bill_effect(bill, shop):
    days = bill['toDay'] - bill['fromDay'] + 1
    text = money(bill['amount']) + (f" por dia, até o dia {bill['toDay']}." if days > 1 else '.')
    shield = next((item['name'] for item in shop if item['id'] == bill.get('preventedBy')), None)
    if shield:
        text += f' Quem tem o item "{shield}" não paga.'
    return {'kind': 'bill', 'day': bill['fromDay'], 'title': f"Conta: {bill['label']}", 'text': text}


def effects(case_id, verdict, data):
    """Everything that this stamp brings later, in the order of the days."""
    found = [
        {'kind': 'news', 'day': index + 1, 'title': story['headline'], 'text': story['body']}
        for index, day in enumerate(data['briefings']['days'])
        for story in day['stories']
        if follows(story, case_id, verdict)
    ]
    found += [
        {
            'kind': 'super',
            'day': entry['unlockDay'],
            'title': f"{entry['name']} entra no catálogo",
            'text': entry['tagline'],
        }
        for entry in data['supers']
        if follows(entry, case_id, verdict)
    ]
    found += [
        bill_effect(bill, data['shop'])
        for bill in data['economy']['expenses']
        if follows(bill, case_id, verdict)
    ]
    found += [
        {'kind': 'case', 'day': case['day'], 'caseId': case['id']}
        for case in data['cases']
        if follows(case, case_id, verdict)
    ]
    found += [
        {
            'kind': 'case',
            'day': case['day'],
            'caseId': case['id'],
            'portrait': variant.get('portraitId', case['claimant']['portraitId']),
            'text': f"“{variant['greeting']}” Pede {money(variant.get('claimedAmount', case['form']['claimedAmount']))}.",
        }
        for case in data['cases']
        for variant in case.get('variants', [])
        if follows(variant, case_id, verdict)
    ]
    return sorted(found, key=lambda effect: effect['day'])


def case_thread(case, data):
    """One decision and its branches. Stamps that lead to the same future share a branch."""
    branches = []
    for verdict in VERDICTS:
        if verdict not in case['outcomes']:
            continue
        cards = effects(case['id'], verdict, data)
        same = next((branch for branch in branches if branch['cards'] == cards), None)
        if same:
            same['verdicts'].append(verdict)
        else:
            branches.append({'verdicts': [verdict], 'cards': cards})
    return {
        'caseId': case['id'],
        'day': case['day'],
        'title': TITLES.get(case['id'], case['claimant']['name']),
        'branches': branches,
    }


def bribe_thread(data):
    bribe = data['bribe']
    income = {'kind': 'money', 'day': bribe['day'], 'title': f"+{money(bribe['amount'])} no bolso", 'text': ''}
    audit = {
        'kind': 'memo',
        'day': bribe['auditDay'],
        'title': 'O Sr. Vance descobre',
        'text': 'O dia inteiro sob auditoria: todo erro é multado, até o primeiro.',
    }
    return {
        'caseId': bribe['caseId'],
        'day': bribe['day'],
        'title': 'O envelope pardo',
        'text': f"O empresário do Capitão Cometa deixa {money(bribe['amount'])} para você não pagar a florista Celeste.",
        'branches': [
            {'verdicts': ['denied'], 'label': 'DEVOLVER', 'cards': []},
            {
                'verdicts': ['approved'],
                'label': 'GUARDAR, SEM SER DESCOBERTO',
                'hint': 'Não aprove a Celeste nem gaste esse dinheiro na loja na mesma noite.',
                'cards': [income, *effects(bribe['caseId'], 'approved', data)],
            },
            {
                'verdicts': ['fraud'],
                'label': 'GUARDAR E SER DESCOBERTO',
                'hint': 'Acontece se você aprovar a Celeste ou gastar esse dinheiro na loja na mesma noite.',
                'cards': [income, audit, *effects(bribe['caseId'], 'fraud', data)],
            },
        ],
    }


def describe(case, codes, supers):
    form = case['form']
    return {
        'day': case['day'],
        'name': case['claimant']['name'],
        'job': case['claimant']['occupation'],
        'portrait': case['claimant']['portraitId'],
        'amount': money(form['claimedAmount']),
        'super': supers[form['claimedSuperId']],
        'text': form['description'],
        'manual': case['expectedVerdict'],
        'clauses': [codes[rule] for rule in case['violatedRuleIds']],
        'headlines': {verdict: outcome['newspaper']['headline'] for verdict, outcome in case['outcomes'].items()},
        'requires': case.get('requires'),
    }


def build():
    data = {
        'cases': load('fixedCases.json'),
        'briefings': load('briefings.json'),
        'supers': load('heroes.json'),
        'economy': load('economy.json'),
        'shop': load('shop.json'),
        'bribe': load('bribe.json'),
    }
    codes = {rule['id']: rule['code'] for rule in load('rules.json')}
    supers = {entry['id']: entry['name'] for entry in data['supers']}
    asked = {
        condition['caseId']
        for case in data['cases']
        for entry in [case, *case.get('variants', [])]
        for condition in conditions(entry)
    }
    threads = [case_thread(case, data) for case in data['cases'] if case['id'] in asked]
    threads.append(bribe_thread(data))
    # The envelope comes before the florist it is about.
    threads.sort(key=lambda thread: (thread['day'], thread['caseId'] != data['bribe']['caseId']))
    page = {
        'cases': {case['id']: describe(case, codes, supers) for case in data['cases']},
        'threads': threads,
        'bribe': {'caseId': data['bribe']['caseId'], 'targetCaseId': data['bribe']['targetCaseId']},
        'endings': load('endings.json'),
        'lovedFrom': load('morale.json')['lovedFrom'],
        'portraits': {
            portrait: image(OFFICE / 'cliente' / f'{PORTRAIT_FILES.get(portrait, portrait)}.png')
            for portrait in sorted(
                {case['claimant']['portraitId'] for case in data['cases']}
                | {
                    variant['portraitId']
                    for case in data['cases']
                    for variant in case.get('variants', [])
                    if 'portraitId' in variant
                }
            )
        },
    }
    text = json.dumps(page, ensure_ascii=False).replace('<', '\\u003c')
    html = TEMPLATE.read_text(encoding='utf-8').replace('__DATA__', text)
    OUTPUT.write_text(html, encoding='utf-8', newline='\n')
