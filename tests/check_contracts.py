"""Static schema and synthetic semantic-contract validation, no network or app access."""
import copy
import json
from datetime import datetime, timezone, timedelta
from pathlib import Path
from jsonschema import Draft202012Validator, FormatChecker
ROOT = Path(__file__).resolve().parents[1]
def read(path):
    return json.loads((ROOT / path).read_text())
checker = FormatChecker()
# jsonschema date-time format support can depend on optional packages.
@checker.checks("date-time", raises=(ValueError, TypeError))
def check_utc_date(value):
    if not isinstance(value, str):
        return True
    import re
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z", value):
        return False
    datetime.fromisoformat(value.replace("Z", "+00:00"))
    return True
validators = {}
for kind in ('app-manifest', 'widget-snapshot', 'viewer-message'):
    schema = read(f'schemas/{kind}.schema.json')
    Draft202012Validator.check_schema(schema)
    validators[kind] = Draft202012Validator(schema, format_checker=checker)
count = 0
def valid(kind, data):
    global count
    validators[kind].validate(data)
    count += 1
def invalid(kind, data):
    global count
    assert not validators[kind].is_valid(data), (kind, data)
    count += 1
for path in (ROOT / 'examples').glob('*.app.json'):
    valid('app-manifest', read(path.relative_to(ROOT)))
for path in (ROOT / 'examples').glob('*.widget.json'):
    valid('widget-snapshot', read(path.relative_to(ROOT)))
for msg in read('examples/viewer.messages.json'):
    valid('viewer-message', msg)
manifest = read('examples/stubs.app.json')
for field, value in [('id','../finance'), ('entry','https://other.example'), ('contractVersion',2), ('widgets',['annual-progress']), ('token','synthetic-secret')]:
    invalid('app-manifest', {**manifest, field:value})
m = copy.deepcopy(manifest)
m['capabilities']['localWidgets'] = True
invalid('app-manifest', m)
m['widgets'] = ['annual-progress', 'annual-progress']
invalid('app-manifest', m)
m['widgets'] = ['annual-progress']
valid('app-manifest', m)
m['capabilities']['embedded'] = False
m['capabilities']['viewerProtocol'] = True
invalid('app-manifest', m)
widget = read('examples/stubs.widget.json')
for field,value in [('privacy','sensitive'), ('contractVersion',2), ('content',{}), ('updatedAt','2026-02-30T00:00:00Z'), ('appId','bad/key'), ('token','synthetic-secret'), ('content',{'progress':{'label':'Goal','percent':101}}), ('content',{'note':'x'*81})]:
    invalid('widget-snapshot', {**widget,field:value})
init = read('examples/viewer.messages.json')[0]
for field,value in [('type','myspace:exec'),('sessionId','abc'),('contractVersion',2),('url','https://other.example'),('widgetId','annual-progress'),('token','synthetic-secret')]:
    invalid('viewer-message', {**init,field:value})
invalid('viewer-message',{**init,'type':'myspace:widget-changed'})
invalid('viewer-message',{**init,'type':'myspace:navigate'})
# Demonstrate runtime-only checks that JSON Schema cannot enforce.
def widget_semantics(snapshot, app_id, widget_id, now):
    return (validators['widget-snapshot'].is_valid(snapshot)
            and len(json.dumps(snapshot,ensure_ascii=False).encode()) <= 8192
            and snapshot['appId'] == app_id and snapshot['widgetId'] == widget_id
            and datetime.fromisoformat(snapshot['updatedAt']) <= now + timedelta(minutes=5)
            and datetime.fromisoformat(snapshot['expiresAt']) > datetime.fromisoformat(snapshot['updatedAt']))
now = datetime(2026,12,26,12,0,tzinfo=timezone.utc)
assert widget_semantics(widget,'stubs','annual-progress',now)
assert not widget_semantics(widget,'money-map','annual-progress',now)
assert not widget_semantics({**widget,'expiresAt':widget['updatedAt']},'stubs','annual-progress',now)
assert not widget_semantics({**widget,'updatedAt':'2026-12-26T12:06:00Z'},'stubs','annual-progress',now)
assert not widget_semantics(widget,'stubs','wrong-widget',now)
print(f'{count+5} checks passed (static schemas and example semantic checks; no runtime integration tests).')
