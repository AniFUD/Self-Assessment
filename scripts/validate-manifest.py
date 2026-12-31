#!/usr/bin/env python3
"""Structural sanity check, not proof of implementation or QA. Standard library only."""
import json, sys
from pathlib import Path
STATES = set("discovered planned ready in_progress implemented verified blocked excluded stale failed".split())

def validate(m):
    errors = []
    if m.get('schemaVersion') != 1 or m.get('mode') not in ('A','B') or not m.get('runId'):
        errors.append('invalid schemaVersion/mode/runId')
    approvals = {a.get('id') for a in m.get('approvals',[]) if a.get('decision') == 'approved'}
    indexes = {}
    for group in ('frames','components','tasks'):
        items = m.get(group,[])
        ids = [i.get('id') for i in items]
        if None in ids or len(set(ids)) != len(ids): errors.append(f'{group}: duplicate or missing IDs')
        indexes[group] = {i['id']:i for i in items if 'id' in i}
        for i in items:
            label = f"{group}/{i.get('id')}"
            if i.get('status') not in STATES: errors.append(f'{label}: invalid status')
            if i.get('status') in ('blocked','excluded','failed','stale') and not i.get('reason'): errors.append(f'{label}: missing reason')
            if i.get('status') == 'verified':
                if not i.get('evidence'): errors.append(f'{label}: verified without evidence')
                if not set(i.get('requiredApprovals',[])) <= approvals: errors.append(f'{label}: approvals missing')
    for i in indexes['frames'].values():
        for c in i.get('components',[]):
            if c not in indexes['components']: errors.append(f"{i['id']}: unknown component {c}")
    for group in ('tasks','components'):
        idx=indexes[group]; visiting=set(); done=set()
        def walk(k):
            if k in visiting: errors.append(f'{group}: dependency cycle at {k}'); return
            if k in done: return
            visiting.add(k)
            for d in idx[k].get('dependsOn',[]):
                if d not in idx: errors.append(f'{group}/{k}: missing dependency {d}')
                else:
                    walk(d)
                    if group=='tasks' and idx[k].get('status') in ('ready','in_progress','implemented','verified') and idx[d].get('status') != 'verified':
                        errors.append(f'{group}/{k}: dependency {d} not verified')
            visiting.remove(k); done.add(k)
        for k in idx: walk(k)
    owned=[]
    for i in indexes['tasks'].values():
        if i.get('status') != 'in_progress': continue
        for raw in i.get('ownedPaths',[]):
            p=Path(raw)
            if p.is_absolute() or '..' in p.parts: errors.append(f"{i['id']}: invalid owned path {raw}")
            for other, op in owned:
                if other != i['id'] and (p == op or p in op.parents or op in p.parents): errors.append(f'ownership overlap: {i["id"]} and {other}: {p} / {op}')
            owned.append((i['id'],p))
    return errors

if __name__ == '__main__':
    if len(sys.argv)!=2: raise SystemExit('Usage: validate-manifest.py manifest.json')
    try: errors=validate(json.loads(Path(sys.argv[1]).read_text()))
    except (ValueError, KeyError, TypeError, OSError, AttributeError) as e: raise SystemExit(f'Invalid manifest: {e}')
    if errors: raise SystemExit('FAIL\n'+'\n'.join(errors))
    print('PASS: structural checks only; verify referenced evidence separately')
