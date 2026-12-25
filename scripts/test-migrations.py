"""Runs SQL migration files in memory and verifies key friend planner constraints."""
import pathlib
import sqlite3

root = pathlib.Path(__file__).resolve().parents[1]
con = sqlite3.connect(':memory:')
con.execute('PRAGMA foreign_keys=ON')
for migration in sorted((root / 'prisma' / 'migrations').glob('*/migration.sql')):
    con.executescript(migration.read_text())

now = '2027-01-03T12:00:00.000Z'
for u in ['a', 'b', 'c']:
    con.execute('INSERT INTO "User" ("id","email","passwordHash","name","updatedAt") VALUES (?,?,?,?,?)',(u,f'{u}@example.com','bcrypt-hash',u,now))
con.execute('INSERT INTO "FriendGroup" ("id","name","ownerId","inviteToken") VALUES (?,?,?,?)',('g','Sunday crew','a','group-token'))
con.execute('INSERT INTO "FriendPlan" ("id","title","ownerId","groupId","inviteToken","startWindow","endWindow","updatedAt") VALUES (?,?,?,?,?,?,?,?)',('p','Sunday football','a','g','plan-token',now,'2027-01-04T12:00:00Z',now))
for u in ['a','b','c']:
    con.execute('INSERT INTO "FriendPlanMember" ("id","planId","userId") VALUES (?,?,?)',('pm'+u,'p',u))
con.execute('INSERT INTO "FriendPlanOption" ("id","planId","startsAt","endsAt") VALUES (?,?,?,?)',('opt','p','2027-01-04T10:00:00Z','2027-01-04T12:00:00Z'))
con.execute('INSERT INTO "FriendPlanVote" ("id","optionId","userId","choice","updatedAt") VALUES (?,?,?,?,?)',('vote','opt','a','YES',now))
con.execute('INSERT INTO "FriendExpense" ("id","planId","payerId","title","amountPaise") VALUES (?,?,?,?,?)',('exp','p','a','Turf',120000))
for u in ['a','b','c']:
    con.execute('INSERT INTO "FriendExpenseShare" ("id","expenseId","userId","amountPaise") VALUES (?,?,?,?)',('sh'+u,'exp',u,40000))
con.execute('INSERT INTO "FriendSettlement" ("id","planId","fromId","toId","amountPaise") VALUES (?,?,?,?,?)',('s','p','b','a',40000))
con.execute('INSERT INTO "FriendPlanItem" ("id","planId","creatorId","label") VALUES (?,?,?,?)',('item','p','a','Bring ball'))
con.commit()
assert con.execute('SELECT COUNT(*) FROM "FriendPlanMember"').fetchone()[0] == 3
assert con.execute('SELECT SUM(amountPaise) FROM "FriendExpenseShare"').fetchone()[0] == 120000
assert con.execute('SELECT status FROM "FriendSettlement" WHERE id="s"').fetchone()[0] == 'PENDING'
try:
    con.execute('INSERT INTO "FriendPlanVote" ("id","optionId","userId","choice","updatedAt") VALUES (?,?,?,?,?)',('vote2','opt','a','YES',now))
    raise AssertionError('duplicate vote accepted')
except sqlite3.IntegrityError:
    pass
try:
    con.execute('INSERT INTO "FriendExpenseShare" ("id","expenseId","userId","amountPaise") VALUES (?,?,?,?)',('bad','exp','unknown',100))
    raise AssertionError('invalid FK accepted')
except sqlite3.IntegrityError:
    pass
print('PASS: all migrations + relational plan/expense/settlement roundtrip, unique votes, FK validation')
