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
# Ends its story: nothing on the booth depends on it, but the notes of day 30 do.
COLLECTOR = 'day29-collector'
# The reporter's note, the dossier that decides the ending, and the trust between them (trust.json).
REPORTER = 'day14-vera-lins'
DOSSIER = 'day27-dossier'
TRUST_VISIT = 'day27-vera-dossier'
# Not asked about by any case either, only by the memo, the audit and the note of day 29.
BUILDING = 'day28-metro-collateral-claim'
VERDICTS = ['approved', 'settlement', 'denied', 'fraud']
TITLES = {
    'day1-ze-da-banca': 'A banca congelada',
    'day2-fake-web': 'A teia de lã',
    'day3-frankie-reyes': 'O sedan cortado ao meio',
    'day5-vance-collector': 'O importado do chefe',
    'day5-vance-pyro': 'O importado do chefe',
    BUILDING: 'O prédio contra o prédio',
    'day6-mecha-doom': 'O robô gigante',
    'day8-celeste-amaral': 'A floricultura',
    COLLECTOR: 'O mesmo formulário',
    REPORTER: 'O carro da repórter',
    'day4-ze-newsstand': 'A banca nova, pisoteada',
    'day4-ze-cart': 'O carrinho, pisoteado',
    'day7-ze-robot': 'A banca, outra vez',
    'day10-ze-da-banca': 'Metade de uma banca',
    'day12-helena-vasconcelos': 'A vitrine atravessada',
    'day18-pedro-soares': 'A moto do herói sem máscara',
    'day21-dona-marlene-warzone': 'A lanchonete do cais',
    'day25-terremoto-mass': 'A casa partida ao meio',
    'day5-valdir-fire': 'O fogo de celofane',
    'day11-valdir-ice': 'O gelo de isopor',
    'day18-valdir-ghost': 'A gosma de marca-texto',
    'day22-valdir-rust': 'A ferrugem de páprica',
    'day25-valdir-quake': 'O terremoto de canetinha',
}


def load(name):
    return json.loads((DATA / name).read_text(encoding='utf-8'))


# Two visits on day 5, one for each villain, asked about by a single id (grudge.json).
GRUDGE = load('grudge.json')


def money(amount):
    return f'${amount:,}'.replace(',', '.')


def image(path):
    return 'data:image/png;base64,' + base64.b64encode(path.read_bytes()).decode()


def conditions(entry):
    asked = entry.get('requires', [])
    return asked if isinstance(asked, list) else [asked]


def told(entry):
    """The conditions with the first of the two visits of day 5 in place of the id of the grudge."""
    return [
        {**condition, 'caseId': GRUDGE['visits'][0]} if condition['caseId'] == GRUDGE['caseId'] else condition
        for condition in conditions(entry)
    ]


def ruled_out_by(entry):
    """The conditions, with one for each of the two visits of day 5."""
    return [
        {**condition, 'caseId': case_id}
        for condition in conditions(entry)
        for case_id in (GRUDGE['visits'] if condition['caseId'] == GRUDGE['caseId'] else [condition['caseId']])
    ]


def follows(entry, case_id, verdict):
    """Whether this content exists because of this stamp. With several conditions, the last one decides."""
    asked = conditions(entry)
    if not asked or verdict not in asked[-1]['verdicts']:
        return False
    return asked[-1]['caseId'] == case_id or (asked[-1]['caseId'] == GRUDGE['caseId'] and case_id in GRUDGE['visits'])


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
        {'kind': 'memo', 'day': index + 1, 'title': 'O Sr. Vance escreve', 'text': line['text']}
        for index, day in enumerate(data['briefings']['days'])
        for line in day['memo']
        # Those of the bribe have several conditions, and are told in its own thread.
        if isinstance(line, dict) and len(conditions(line)) == 1 and follows(line, case_id, verdict)
    ]
    found += [
        {'kind': 'memo', 'day': audit['day'], 'title': 'O dia inteiro sob auditoria', 'text': 'Todo erro é multado, até o primeiro.'}
        for audit in data['economy']['audits']
        if follows(audit, case_id, verdict)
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
    found += [
        {
            'kind': 'case',
            'day': case['day'],
            'caseId': case['id'],
            'text': f"Uma fala a mais: “{line['text']}”",
        }
        for case in data['cases']
        for line in case.get('extraStatements', [])
        if follows(line, case_id, verdict)
    ]
    found += [
        {'kind': 'note', 'day': note['day'], 'title': note['title'], 'text': ' '.join(note['lines'])}
        for note in data['notes']
        if follows(note, case_id, verdict)
    ]
    found += [
        {'kind': 'bill', 'day': waiver['day'], 'title': waiver['label'], 'text': 'Custa $0 neste dia.'}
        for bill in data['economy']['expenses']
        for waiver in bill.get('waivers', [])
        if follows(waiver, case_id, verdict)
    ]
    found += [
        {
            'kind': 'news',
            'day': index + 1,
            'title': variant.get('headline', story['headline']),
            'text': variant.get('body', story['body']),
        }
        for index, day in enumerate(data['briefings']['days'])
        for story in day['stories']
        for variant in story.get('variants', [])
        if follows(variant, case_id, verdict)
    ]
    last_day = data['last_day']
    if case_id in last_day['ze']['visits']:
        worth = {1: 'Conta como ajuda.', 0.5: 'Conta como meia ajuda.', 0: 'Conta como recusa.'}
        found.append(
            {'kind': 'sign', 'day': 30, 'title': 'O Seu Zé se lembra disto', 'text': worth[last_day['ze']['worth'][verdict]]}
        )
    found += [
        {'kind': 'sign', 'day': 30, 'title': f"{person['name']} na rua, na última noite", 'text': 'Vem se você pagou alguma vez e a última não foi FRAUDE.'}
        for person in last_day['street']['people']
        if case_id in person['visits'] and last_day['ze']['worth'][verdict] > 0
    ]
    found += [
        {'kind': 'case', 'day': case['day'], 'caseId': case['id'], 'text': f"Não vem. No guichê: “{case['absence']['text']}”"}
        for case in data['cases']
        if 'absence' in case and follows(case['absence'], case_id, verdict)
    ]
    closed = data['briefings']['epilogue']['newsstandClosed']
    if follows(closed, case_id, verdict):
        found.append({'kind': 'news', 'day': 31, 'title': closed['headline'], 'text': closed['body']})
    found += [
        {
            'kind': 'sign',
            'day': data['cases_by_id'][TRUST_VISIT]['day'],
            'title': 'A Vera Lins confia mais em você',
            'text': f"É um dos {len(data['trust']['signs'])} sinais. Com {data['trust']['needed']}, ela traz a chave do arquivo.",
        }
        for sign in data['trust']['signs']
        for condition in sign['anyOf']
        if condition['caseId'] == case_id and verdict in condition['verdicts']
    ]
    found += [
        {
            'kind': 'sign',
            'day': 30,
            'title': 'Uma pista do esquema',
            'text': f"É uma das {len(data['conspiracy']['clues'])}. Com {data['conspiracy']['suspicionFrom']}, a firma desconfia.",
        }
        for clue in data['conspiracy']['clues']
        for condition in clue['anyOf']
        if condition['caseId'] == case_id and verdict in condition['verdicts']
    ]
    found += [
        {'kind': 'news', 'day': 31, 'title': f"Final {ending['title']}, de outro jeito", 'text': option['epilogue']}
        for ending in data['endings'].values()
        for option in [ending.get('variant'), *ending.get('variants', [])]
        if option and follows(option, case_id, verdict)
    ]
    return sorted(found, key=lambda effect: effect['day'])


def conspiracy_thread(data):
    """Not a choice: the clues the inspector kept."""
    conspiracy = data['conspiracy']
    return {
        'caseId': conspiracy['caseId'],
        'day': 29,
        'title': 'O que você sabe do esquema',
        'text': f"Ninguém pergunta: o jogo conta {len(conspiracy['clues'])} pistas guardadas. Com {conspiracy['suspicionFrom']}, a firma desconfia. "
        + '; '.join(clue['label'] for clue in conspiracy['clues'])
        + '.',
        'isDerived': True,
        'branches': [
            {'verdicts': ['approved'], 'label': 'A FIRMA DESCONFIA', 'cards': effects(conspiracy['caseId'], 'approved', data)},
            {'verdicts': ['denied'], 'label': 'NINGUÉM DESCONFIA', 'cards': effects(conspiracy['caseId'], 'denied', data)},
        ],
    }


def note_thread(note, data):
    """A note on the desk that asks for a choice."""
    branches = []
    for verdict in ('approved', 'denied'):
        answer = note['choice'][verdict]
        income = answer.get('income')
        cards = effects(note['caseId'], verdict, data)
        if income:
            cards.insert(0, {'kind': 'money', 'day': note['day'], 'title': f"+{money(income['amount'])} no fechamento", 'text': ''})
        opinion = answer.get('publicOpinion', 0)
        if opinion:
            cards.insert(0, {'kind': 'sign', 'day': note['day'], 'title': 'A cidade gosta' if opinion > 0 else 'A cidade não gosta', 'text': ''})
        if 'home' in answer:
            remembered = 'como um pedido atendido' if answer['home'] == 'paid' else 'como um pedido recusado'
            cards.insert(0, {'kind': 'sign', 'day': note['day'], 'title': 'A sua família se lembra disto', 'text': f'Conta {remembered}.'})
        branch = {'verdicts': [verdict], 'label': answer['label'], 'cards': cards}
        if note['choice']['unanswered'] == verdict:
            branch['hint'] = 'Também vale se você não responder até o fim do turno.'
        branches.append(branch)
    return {
        'caseId': note['caseId'],
        'day': note['day'],
        'title': note['title'],
        'text': ' '.join(note['lines']),
        'asks': ruled_out_by(note),
        'branches': branches,
    }


def trust_thread(data):
    """Not a choice: the sum of four of them."""
    trust = data['trust']
    return {
        'caseId': trust['caseId'],
        'day': data['cases_by_id'][TRUST_VISIT]['day'],
        'title': 'A confiança da Vera Lins',
        'text': f"Ninguém pergunta: ela conta {trust['needed']} de {len(trust['signs'])} sinais. "
        + '; '.join(sign['label'] for sign in trust['signs'])
        + '.',
        'isDerived': True,
        'branches': [
            {'verdicts': ['approved'], 'label': 'ELA CONFIA', 'cards': effects(trust['caseId'], 'approved', data)},
            {'verdicts': ['denied'], 'label': 'ELA NÃO CONFIA', 'cards': effects(trust['caseId'], 'denied', data)},
        ],
    }


def ze_thread(data):
    """Not a choice: the average of his visits."""
    ze = data['last_day']['ze']
    branch = lambda verdict, label, hint: {
        'verdicts': [verdict],
        'label': label,
        'hint': hint,
        'cards': effects(ze['caseId'], verdict, data),
    }
    usual = branch('settlement', 'MEIO A MEIO', 'Tudo o que fica no meio.')
    usual['cards'].append({'kind': 'case', 'day': 30, 'caseId': 'day30-ze-final'})
    return {
        'caseId': ze['caseId'],
        'day': 30,
        'title': 'O mês do Seu Zé',
        'text': 'Ninguém pergunta: o jogo faz a média das visitas dos dias 1, 4, 7 e 10. APROVADO vale 1, ACORDO vale meio, e o resto, zero.',
        'isDerived': True,
        'branches': [
            branch('approved', 'AJUDOU', f"Média de {ze['helpedFrom'] * 100:.0f}% ou mais."),
            usual,
            branch('denied', 'NEGOU QUASE SEMPRE', f"Média de até {ze['goneUpTo'] * 100:.0f}%."),
        ],
    }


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
            {'verdicts': ['denied'], 'label': 'DEVOLVER', 'cards': effects(bribe['caseId'], 'denied', data)},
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
        'dialogue': case['dialogue'],
        'variants': [
            {'requires': told(variant), 'greeting': variant['greeting'], 'statement': variant['statement']}
            for variant in case.get('variants', [])
        ],
        'extra': case.get('extraStatements', []),
        'panic': case.get('panic', {}).get('text'),
    }


def build():
    data = {
        'cases': load('fixedCases.json'),
        'briefings': load('briefings.json'),
        'supers': load('heroes.json'),
        'economy': load('economy.json'),
        'shop': load('shop.json'),
        'bribe': load('bribe.json'),
        'notes': load('deskNotes.json'),
        'trust': load('trust.json'),
        'conspiracy': load('conspiracy.json'),
        'endings': load('endings.json'),
        'last_day': load('lastDay.json'),
    }
    data['cases_by_id'] = {case['id']: case for case in data['cases']}
    codes = {rule['id']: rule['code'] for rule in load('rules.json')}
    supers = {entry['id']: entry['name'] for entry in data['supers']}
    asked = {
        condition['caseId']
        for case in data['cases']
        for entry in [case, *case.get('variants', [])]
        for condition in ruled_out_by(entry)
    }
    people = data['last_day']['street']['people']
    remembered = {COLLECTOR, REPORTER, BUILDING, *data['last_day']['ze']['visits'], *(visit for person in people for visit in person['visits'])}
    threads = [case_thread(case, data) for case in data['cases'] if case['id'] in asked or case['id'] in remembered]
    threads.append(bribe_thread(data))
    threads += [trust_thread(data), ze_thread(data), conspiracy_thread(data)]
    # The dossier has its own place, next to the endings.
    threads += [note_thread(note, data) for note in data['notes'] if 'choice' in note and note['caseId'] != DOSSIER]
    # The envelope comes before the florist it is about.
    threads.sort(key=lambda thread: (thread['day'], thread['caseId'] != data['bribe']['caseId']))
    page = {
        'cases': {case['id']: describe(case, codes, supers) for case in data['cases']},
        'threads': threads,
        'notes': {
            note['caseId']: {
                'title': note['title'],
                'day': note['day'],
                'answers': {verdict: note['choice'][verdict]['label'] for verdict in ('approved', 'denied')},
            }
            for note in data['notes']
            if 'choice' in note
        },
        'trust': data['trust'],
        'ze': data['last_day']['ze'],
        'bribe': {'caseId': data['bribe']['caseId'], 'targetCaseId': data['bribe']['targetCaseId']},
        'endings': load('endings.json'),
        'discipline': load('discipline.json'),
        'officeAttack': load('officeAttack.json'),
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
