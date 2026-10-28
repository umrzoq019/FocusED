/** Evaluate an already validated, acyclic logic diagram. Input values must be bits. */
export function evaluateLogicCircuit(diagram, inputs) {
    const values = Object.create(null);
    for (const input of diagram.inputs) {
        const bit = inputs[input];
        if (bit !== 0 && bit !== 1) throw new TypeError('Each circuit input must be 0 or 1');
        values[input] = bit;
    }
    for (const gate of diagram.gates) {
        const bits = gate.sources.map(source => values[source]);
        if (bits.some(bit => bit !== 0 && bit !== 1)) throw new TypeError('Circuit references an unknown source');
        const [a,b] = bits;
        switch (gate.kind) {
            case 'AND': values[gate.id] = a & b; break;
            case 'OR': values[gate.id] = a | b; break;
            case 'NOT': values[gate.id] = 1 - a; break;
            case 'NAND': values[gate.id] = 1 - (a & b); break;
            case 'NOR': values[gate.id] = 1 - (a | b); break;
            case 'XOR': values[gate.id] = a ^ b; break;
            default: throw new TypeError('Unknown gate');
        }
    }
    if (values[diagram.output] !== 0 && values[diagram.output] !== 1) throw new TypeError('Unknown circuit output');
    return values;
}

/** The parser limits diagrams to four inputs, so at most 16 rows are produced. */
export function logicTruthTable(diagram) {
    return Array.from({length: 2 ** diagram.inputs.length}, (_, row) => {
        const inputs = Object.fromEntries(diagram.inputs.map((name, index) => [name, (row >> (diagram.inputs.length - index - 1)) & 1]));
        const values = evaluateLogicCircuit(diagram, inputs);
        return {inputs, output: values[diagram.output]};
    });
}
