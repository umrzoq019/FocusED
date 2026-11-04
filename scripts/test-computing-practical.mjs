import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { CAMBRIDGE_COMPUTER_SCIENCE_LATER_UNITS } from '../content/cambridge-computer-science-full.mjs';

const lessons = CAMBRIDGE_COMPUTER_SCIENCE_LATER_UNITS.filter(unit => Number(unit.name.split('.')[0]) >= 17).flatMap(unit => unit.lessons);
const blocks = Object.fromEntries(lessons.map(lesson => [lesson.key, [...lesson.body.matchAll(/```python\n([\s\S]*?)```/g)].map(match => match[1])]));

test('The published Python blocks implement their search, ADT, recursion, file and console contracts', () => {
    assert.equal(lessons.length, 8);
    assert.equal(Object.values(blocks).flat().length, 11, 'Review the practical tests when the published block set changes.');
    const result = spawnSync('python', ['-c', String.raw`
import builtins, collections, contextlib, io, json, math, pathlib, random, subprocess, sys, tempfile
blocks = json.load(sys.stdin)
spaces = {}
for lesson, samples in blocks.items():
    namespace = {'__name__': 'focused_learning_fixture'}
    for index, sample in enumerate(samples):
        exec(compile(sample, lesson + ':' + str(index), 'exec'), namespace)
    spaces[lesson] = namespace
checks = []
def check(name, action):
    action()
    checks.append(name)
def raises(kind, action):
    try:
        action()
    except kind:
        return
    raise AssertionError('Expected ' + kind.__name__)

def searches_and_sorts():
    ns = spaces['search-sort-complexity']
    rng = random.Random(9618)
    for size in range(46):
        for repeat in range(3):
            original = [rng.randrange(-12, 13) for _ in range(size)]
            ordered = sorted(original)
            for method in ('bubble_sort', 'insertion_sort'):
                actual = original.copy()
                ns[method](actual)
                assert actual == ordered, (method, original, actual)
            for target in range(-13, 14):
                found = ns['binary_search'](ordered, target)
                assert (found == -1) == (target not in ordered)
                if found != -1:
                    assert 0 <= found < len(ordered) and ordered[found] == target
                expected = original.index(target) if target in original else -1
                assert ns['linear_search'](original, target) == expected
    class Item:
        def __init__(self, key, label): self.key, self.label = key, label
        def __gt__(self, other): return self.key > other.key
    for method in ('bubble_sort', 'insertion_sort'):
        values = [Item(2,'a'), Item(1,'b'), Item(2,'c'), Item(1,'d')]
        ns[method](values)
        assert [item.label for item in values] == ['b','d','a','c']
check('Searches and stable sorts: empty, duplicate, negative, boundary and deterministic random inputs', searches_and_sorts)

def circular_queues():
    cls = spaces['adt-implementations']['CircularQueue']
    for invalid in (0,-1): raises(ValueError, lambda: cls(invalid))
    rng = random.Random(9619)
    for capacity in (1,3,5):
        actual, expected = cls(capacity), collections.deque()
        for step in range(500):
            if rng.randrange(2):
                if len(expected) == capacity:
                    before = (actual.data.copy(), actual.front, actual.count)
                    raises(OverflowError, lambda: actual.enqueue(step))
                    assert before == (actual.data,actual.front,actual.count)
                else:
                    actual.enqueue(step); expected.append(step)
            else:
                if expected: assert actual.dequeue() == expected.popleft()
                else: raises(IndexError, actual.dequeue)
            assert actual.count == len(expected)
            assert [actual.data[(actual.front+i)%capacity] for i in range(actual.count)] == list(expected)
        while expected: assert actual.dequeue() == expected.popleft()
        raises(IndexError, actual.dequeue)
    queue = cls(3)
    for value in 'ABC': queue.enqueue(value)
    assert queue.dequeue() == 'A'
    queue.enqueue('D')
    assert queue.data == ['D','B','C'] and queue.front == 1 and queue.count == 3
    assert [queue.dequeue() for _ in range(3)] == list('BCD')
check('Circular queues: wraparound, capacity one, FIFO, full/empty and failed-operation preservation', circular_queues)

def lists_and_trees():
    ns = spaces['adt-implementations']
    def values(head):
        result, seen = [], set()
        while head is not None:
            assert id(head) not in seen, 'A link update created a cycle'
            seen.add(id(head)); result.append(head.key); head = head.next
        return result
    head = None
    assert ns['delete_first'](head,3) is None
    expected = []
    rng = random.Random(9620)
    for _ in range(200):
        key = rng.randrange(8)
        if rng.randrange(2): head = ns['insert_head'](head,key); expected.insert(0,key)
        else:
            head = ns['delete_first'](head,key)
            if key in expected: expected.remove(key)
        assert values(head) == expected
        for target in range(8):
            node = ns['find_node'](head,target)
            assert (node is None) == (target not in expected)
            if node is not None: assert node.key == target
    single = ns['insert_head'](None,1)
    assert ns['delete_first'](single,1) is None
    root = None
    for key in [8,3,11,6,5,3,8]: root = ns['tree_insert'](root,key)
    def inorder(node): return [] if node is None else inorder(node.left)+[node.key]+inorder(node.right)
    assert inorder(root) == [3,5,6,8,11]
    assert ns['tree_find'](root,5).key == 5 and ns['tree_find'](root,7) is None
    assert ns['tree_find'](None,1) is None
    chain = None
    for key in range(80): chain = ns['tree_insert'](chain,key)
    assert inorder(chain) == list(range(80))
    for key in range(80): assert ns['tree_find'](chain,key).key == key
    spaces['recursion-stacks']['fixture_root'] = root
check('Linked lists and trees: head/only/absent deletion, duplicates, pointer invariants and degenerate tree', lists_and_trees)

def recursive_algorithms():
    ns = spaces['recursion-stacks']
    for n in range(13): assert ns['factorial'](n) == math.factorial(n)
    for invalid in (-1,True,2.5,'3'): raises(ValueError, lambda: ns['factorial'](invalid))
    for a in range(20):
        for b in range(20): assert ns['gcd'](a,b) == math.gcd(a,b)
    raises(ValueError, lambda: ns['gcd'](-1,2))
    output = io.StringIO()
    with contextlib.redirect_stdout(output): ns['inorder'](ns['fixture_root']); ns['inorder'](None)
    assert output.getvalue().splitlines() == ['3','5','6','8','11']
check('Recursion: factorial domain, zero convention, GCD and actual in-order printed traversal', recursive_algorithms)

def objects():
    ns = spaces['programming-paradigms']
    basic, book, shelf = ns['Resource'](' Guide '), ns['Book']('Algorithms',240), ns['Shelf']()
    shelf.add(basic); shelf.add(book)
    assert shelf.descriptions() == ['Guide','Algorithms (240 pages)']
    basic.set_title(' New guide ')
    assert shelf.descriptions()[0] == 'New guide'
    raises(ValueError, lambda: basic.set_title(' '))
    assert basic.get_title() == 'New guide'
    raises(ValueError, lambda: ns['Book']('Algorithms',0))
check('Object model: inherited interface, polymorphic report, shared references and invalid title', objects)

def files():
    ns = spaces['files-exceptions']
    with tempfile.TemporaryDirectory(prefix='focused-9618-files-') as folder:
        folder = pathlib.Path(folder); text = folder/'scores.txt'; direct = folder/'direct.bin'
        text.write_text('',encoding='utf-8'); assert ns['read_scores'](text) == {}
        ns['append_score'](text,'A01',0); ns['append_score'](text,'Z99',100)
        assert ns['read_scores'](text) == {'A01':0,'Z99':100}
        before = text.read_bytes()
        for code in ('', '  ', 'A,B', 'A\nB', 'A\rB'):
            raises(ValueError, lambda: ns['append_score'](text,code,50))
            assert text.read_bytes() == before
        for score in (-1,101,True,50.5,'50'):
            raises(ValueError, lambda: ns['append_score'](text,'B02',score))
            assert text.read_bytes() == before
        for content in ('A01,20\nA01,30\n','A01,101\n','A01,hello\n','\n',',40\n','A,1,2\n'):
            text.write_text(content,encoding='utf-8'); raises(ValueError, lambda: ns['read_scores'](text))
        raises(FileNotFoundError, lambda: ns['read_scores'](folder/'missing.txt'))
        record,slots = ns['RECORD'],ns['SLOTS']
        direct.write_bytes(record.pack(-1,0)*slots)
        assert ns['get_record'](direct,22) is None
        assert ns['put_record'](direct,22,20) == 0
        assert ns['put_record'](direct,33,30) == 1
        assert ns['get_record'](direct,33) == 30
        assert ns['put_record'](direct,33,75) == 1 and ns['get_record'](direct,33) == 75
        for key in (44,55,66,77,88,99,110,121,132): ns['put_record'](direct,key,50)
        assert len(direct.read_bytes()) == slots*record.size
        raises(OverflowError, lambda: ns['put_record'](direct,143,50))
        assert ns['get_record'](direct,143) is None
        for key in (-1,2**31,1.5,True):
            raises(ValueError, lambda: ns['get_record'](direct,key))
            raises(ValueError, lambda: ns['put_record'](direct,key,50))
        for score in (-1,101,True,50.5): raises(ValueError, lambda: ns['put_record'](direct,22,score))
        direct.write_bytes(b'bad')
        raises(ValueError, lambda: ns['get_record'](direct,0))
check('Files: append/read round trip, invalid-write preservation, malformed records, collision/update/full/absent and truncated binary store', files)

def reporter():
    ns = spaces['paper-four-practical']
    with tempfile.TemporaryDirectory(prefix='focused-9618-console-') as folder:
        source = pathlib.Path(folder)/'results.txt'
        def console(content, target='C03'):
            source.write_text(content,encoding='utf-8')
            answers = iter([str(source),target]); prompts=[]
            def fake_input(prompt): prompts.append(prompt); return next(answers)
            saved = builtins.input; output=io.StringIO()
            try:
                builtins.input=fake_input
                with contextlib.redirect_stdout(output): ns['main']()
            finally: builtins.input=saved
            return output.getvalue().splitlines(),prompts
        output,prompts=console('B02,60\nA01,90\nC03,90\n')
        assert output == ['A01: 90','C03: 90','B02: 60','Mean: 80.00','Found C03: 90']
        assert len(prompts)==2
        output,_=console('Z00,0\nZ99,100\n','absent')
        assert output == ['Z99: 100','Z00: 0','Mean: 50.00','Not found']
        output,prompts=console('')
        assert output == ['No results'] and len(prompts)==1
        for bad in ('A01,101\n','A01,hello\n','A01,20\nA01,30\n','\n'):
            output,prompts=console(bad)
            assert len(output)==1 and output[0].startswith('Cannot load results:') and len(prompts)==1
        assert ns['find_result']([], 'A01') is None
        source.write_text('B02,60\nA01,90\nC03,90\n',encoding='utf-8')
        program=pathlib.Path(folder)/'reporter.py'
        program.write_text(blocks['paper-four-practical'][0],encoding='utf-8')
        completed=subprocess.run([sys.executable,str(program)],input=str(source)+'\nC03\n',text=True,capture_output=True,timeout=5)
        assert completed.returncode==0,completed.stderr
        assert 'A01: 90\nC03: 90\nB02: 60\nMean: 80.00\n' in completed.stdout
        assert 'Found C03: 90' in completed.stdout
check('Complete reporter console: tie order, mean, exact search, empty/invalid input and no partial-success report', reporter)
print(json.dumps({'passed':len(checks),'checks':checks,'executedPythonBlocks':sum(map(len,blocks.values()))}))
`], { input: JSON.stringify(blocks), encoding: 'utf8', env: { ...process.env, PYTHONIOENCODING: 'utf-8' }, timeout: 30000, maxBuffer: 1024 * 1024 });
    assert.equal(result.error, undefined, result.error?.message);
    assert.equal(result.status, 0, result.stderr || result.stdout);
    const report = JSON.parse(result.stdout.trim());
    assert.equal(report.passed, 7);
    assert.equal(report.executedPythonBlocks, 11);
    console.log(JSON.stringify(report));
});
