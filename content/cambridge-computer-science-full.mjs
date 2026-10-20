// Original FocusED explanations, examples and solutions; not official examination material.
// Syllabus mapping is maintained separately so coverage can be inspected independently.
import { CAMBRIDGE_COMPUTER_SCIENCE_REFINEMENTS } from './cambridge-computer-science-refinements.mjs';
const q = (question, answer) => ({ question, answer });
const card = (front, back) => ({ front, back });
const diagram = value => '\n```diagram\n' + JSON.stringify(value) + '\n```\n';
const flow = (title, steps, caption) => diagram({ type: 'flow', title, steps: steps.map(([label, detail]) => ({ label, detail })), caption });
const bits = (title, groups, caption) => diagram({ type: 'bits', title, groups: groups.map(([label, bits]) => ({ label, bits })), caption });
const code = (language, text) => '\n```' + language + '\n' + text.trim() + '\n```\n';
const circuit = (title,inputs,gates,output,caption) => diagram({type:'logic',title,inputs,gates,output,caption});
const teachingFigures = {
    'logic-circuits': '\n## Follow the gate symbols and wires\n' + circuit('Card and PIN with emergency override',['C','P','E'],[{id:'G1',kind:'AND',sources:['C','P']},{id:'G2',kind:'OR',sources:['G1','E']}],'G2','C and P must both be true on the normal path; E independently enables the output. F = (C AND P) OR E.') + circuit('Inversion bubbles and equivalent logic',['A','B'],[{id:'G1',kind:'NAND',sources:['A','B']},{id:'G2',kind:'NOT',sources:['G1']}],'G2','NOT after NAND restores A AND B. A bubble denotes inversion; compare all four input combinations.'),
    'boolean-adders-memory': '\n## Inspect the connected adder gates\n' + circuit('Half-adder sum',['A','B'],[{id:'G1',kind:'XOR',sources:['A','B']}],'G1','The separate half-adder carry is A AND B. When A=B=1, Sum=0 and Carry=1.') + circuit('Full-adder carry from two half adders',['A','B','Cin'],[{id:'G1',kind:'XOR',sources:['A','B']},{id:'G2',kind:'AND',sources:['A','B']},{id:'G3',kind:'AND',sources:['G1','Cin']},{id:'G4',kind:'OR',sources:['G2','G3']}],'G4','Cout = (A AND B) OR ((A XOR B) AND Cin). The corresponding sum is (A XOR B) XOR Cin.') + circuit('NOR and De Morgan equivalent',['A','B'],[{id:'G1',kind:'NOR',sources:['A','B']}],'G1','NOR produces NOT(A OR B), equivalent to (NOT A) AND (NOT B). A feedback latch uses two cross-coupled NOR gates; the cyclic stateful wiring is described below.') + code('text','Active-high NOR SR latch; each NOR has two inputs:\nQ     = NOR(R, Qbar)\nQbar  = NOR(S, Q)\n\nR ──► [NOR1] ──► Q ──────► second input of NOR2\nS ──► [NOR2] ──► Qbar ───► second input of NOR1\n\nQ and Qbar are cross-coupled feedback connections, not extra external inputs.\nAt S=1,R=0: Qbar=0 and Q=1. At S=0,R=1: Q=0 and Qbar=1.\nFor a clocked JK element, nextQ = J AND NOT(Q) OR NOT(K) AND Q\nat the active clock event; use the stated hold/reset/set/toggle table.')
};
const lesson = (key, title, body) => ({ key, title, body: '# ' + title + '\n\n' + body.trim() + (CAMBRIDGE_COMPUTER_SCIENCE_REFINEMENTS[key] || '') + (teachingFigures[key] || '') });
const unit = (chapter, key, title, topics, lessons, questions, flashcards) => ({ key, name: chapter + '. ' + title, order: chapter + 2, topics: topics.map(text => '9618 ' + text), lessons, questions: questions.map(row => q(...row)), flashcards: flashcards.map(row => card(...row)) });

const communication = unit(2, 'communication', 'Communication', ['2.1 Networks including the internet'], [lesson('networks-internet', 'Design a network and follow a web request', `
## Learning outcomes
Choose a network model, topology and medium; explain supporting hardware, streaming and Ethernet; follow addressing and DNS from a browser to a remote resource. Use a specific school scenario when justifying a decision rather than listing advantages without a purpose.

## From a shared room to a worldwide network
A LAN connects devices over a limited area, usually under one organisation's control. A WAN links geographically separated networks, often using carriers' infrastructure. Networking shares files, printers, applications and communication services, but also creates dependencies on connectivity, administration and security. A client requests a service; a server supplies it. A file server can centralise access permissions and backups for a school. Its failure can affect many clients unless redundancy is provided. In a peer-to-peer arrangement, peers can both request and supply resources: inexpensive for a few collaborating machines, but coordinated access rights and backups become harder as the group grows.

Thin clients rely heavily on server-side processing and can simplify local maintenance; they need reliable network and server capacity. Thick clients perform more work locally and can offer stronger offline operation but need local software and capable hardware. A public cloud offers shared provider-managed infrastructure to many customers. A private cloud restricts infrastructure to one organisation. Elastic capacity and remote access can help a school, but subscriptions, connectivity, provider dependence and data-location requirements must be considered. A cloud is a service arrangement, not another name for the internet.

| Topology | Route and consequence | Suitable decision |
| --- | --- | --- |
| Bus | Devices share a backbone; faults on it can interrupt the network | Simple legacy installation; contention and fault isolation are drawbacks |
| Star | Each device connects to a central switch; frames are forwarded towards the destination | A school LAN where one cable fault should affect one workstation |
| Mesh | Multiple links offer alternative routes; full mesh needs many connections | Resilient critical links where cost and complexity are justified |
| Hybrid | Combines arrangements, for example several stars linked by backbone connections | A campus with different buildings and requirements |

## Select the link and the hardware
Copper carries electrical signals and is relatively inexpensive but suffers attenuation and electromagnetic interference. Fibre carries light, supports long high-capacity links and resists electrical interference, but installation and optical equipment can cost more. Wi-Fi uses radio for mobility; walls, shared spectrum, interference and range affect throughput. Terrestrial microwave links generally need line of sight. Satellites reach remote areas; propagation delay depends on orbit, so do not claim every satellite link has the same latency.

A NIC supplies a device's network interface; a WNIC supports wireless transmission. An access point connects wireless clients into a LAN. A switch learns link-layer addresses and forwards frames within a LAN; a bridge joins LAN segments. A repeater regenerates a weakening signal without deciding an internet route. A router forwards packets between IP networks using routing information. A modem converts signals for an access technology. Internet access may use telephone infrastructure such as the PSTN, dedicated leased links or cellular networks. The internet is interconnected networks; the WWW is one service of linked resources operating over it.

On older shared half-duplex Ethernet, CSMA/CD means listen before transmitting, detect a collision, stop and retry after a random backoff. It reduces simultaneous retries; it does not guarantee that collisions never occur. Modern switched full-duplex Ethernet does not use shared-medium collision detection in the same way. Wi-Fi normally attempts collision avoidance rather than detecting collisions while transmitting.

## Worked example 1: addressing and DNS
A laptop receives private IPv4 address 192.168.10.37 with prefix /24. IPv4 uses 32 bits, commonly written as four decimal octets. The first 24 bits identify this subnet, 192.168.10.0/24; the remaining eight identify addresses within it. The default router provides a path to other networks. A private address is not globally routed on the public internet; translation at a gateway is common. This does not replace a firewall or authentication. A public address identifies an internet-routable endpoint. Static means administratively stable; dynamic means allocated for a period, often by DHCP. Neither word means private or public.

For https://learn.example.org/notes/page1, the scheme selects HTTPS, the hostname is learn.example.org and the path identifies the resource. DNS resolves a hostname into relevant address records, often using cached results. It does not download the page or translate the entire URL path. IPv6 uses 128-bit addresses, commonly groups of hexadecimal digits, providing a far larger address space than IPv4.
` + flow("Follow a web request", [["Resolve", "DNS finds the host address"], ["Local link", "The switch carries the frame towards the router"], ["Route", "Routers forward packets across networks"], ["Serve", "The destination returns the requested resource"]], "DNS resolves a name; it does not download the page.") + `
## Worked example 2: streaming and a justified design
A video needs a sustained encoded rate of 4 Mb/s. A measured 2 Mb/s link cannot deliver it continuously without reducing quality or waiting to build a buffer. A 20-second buffer at 4 Mb/s holds 80 Mb, or 10 MB excluding overhead. Buffering absorbs short variations but cannot overcome a permanent rate deficit. On-demand streaming can prebuffer stored material; real-time streaming prioritises low delay and cannot buffer indefinitely without losing its purpose. Advertised broadband speed is an upper service figure, not a guarantee of available application throughput.

For a school assessment room, choose a switched wired star for stable desktops and fibre between buildings when distance and interference justify it. Provide managed wireless access for mobile learning rather than assuming it replaces every wired link. Centralised authentication and backups suit client-server operation. State a remaining limitation: the central switch and server need recovery arrangements. This links each choice to the requirement.

## Self-checks with answers
1. A device has a private static address. Must it be publicly reachable?
Answer: No; stability and routing scope describe different properties.
2. Does a faster DNS resolver increase a video's encoded bit rate?
Answer: No; it can reduce name-resolution delay but does not change the video encoding or sustained link capacity.
3. What happens to a star when one workstation cable fails?
Answer: Normally that workstation loses connectivity; the other links remain. Failure of the central device has a wider effect.

## Common mistakes
Distinguish bit rate from byte rate, a switch from a router, and an IP address from a URL. Justify trade-offs with workload, distance, resilience and cost. A list of device names does not explain how data move.
`)], [
['A 6 Mb/s video buffers for 12 seconds. Estimate buffered bytes and explain why a 3 Mb/s sustained link still stalls.', '6,000,000 × 12 / 8 = 9,000,000 bytes, excluding overhead. Consumption exceeds delivery by 3 Mb/s; the buffer eventually empties. Reduce the encoded rate or wait longer, with a latency trade-off.'],
['Choose between peer-to-peer and client-server for a school needing central permissions and daily backups.', 'Client-server centralises authentication, permissions and scheduled backup. Budget for server administration and recovery because central failure can affect many clients. Peer-to-peer would make consistent permissions and backup ownership harder.'],
['Explain DNS, a switch and a router during a remote page request.', 'DNS resolves the hostname to address records. The switch forwards local link-layer frames towards the next hop. The router forwards IP packets between networks; it does not resolve the URL path or serve the page merely because it routes packets.'],
['A full mesh has five nodes. How many undirected links are needed, and what is the trade-off?', '5 × 4 / 2 = 10 links. Multiple routes improve resilience but require more ports, cabling and management than a simple star. Whether this is worthwhile depends on the required availability.']
], [['LAN versus WAN?', 'Local-area network versus networks linked across a larger geographic area; ownership and connection arrangements also matter.'], ['Thin client?', 'A client relying heavily on server-side resources and processing.'], ['DNS purpose?', 'Resolve names to address records, not download the named resource.'], ['CSMA/CD?', 'Listen, transmit if clear, detect collision, back off and retry on a shared half-duplex Ethernet medium.']]);

const hardware = unit(3, 'hardware', 'Hardware', ['3.1 Computers and their components', '3.2 Logic gates and logic circuits'], [lesson('devices-memory-control', 'Choose devices, memory and a feedback system', `
## Learning outcomes
Explain operations inside common devices, compare memory technologies and distinguish monitoring from feedback control. Trace a complete input–process–output path and justify a component from what it physically does.

## Data enters, is processed, and leaves
Input devices capture data, output devices present results, primary memory holds instructions and working data available to the processor, and secondary storage retains files beyond the current execution. An embedded system combines a processor, software and input/output for a particular function, such as a washing-machine controller. Dedicated design can lower cost and energy use and improve reliability, but limited memory, difficult updates and a narrow interface can restrict later changes. Embedded does not necessarily mean disconnected or incapable of being reprogrammed.

A microphone converts pressure variations into an electrical signal; analogue-to-digital conversion is needed to store sampled sound. A speaker converts a varying electrical drive into movement that produces sound. A capacitive touchscreen detects changes in an electric field caused by a conductive touch; a resistive screen detects contact between layers under pressure. A virtual-reality headset presents different views to the eyes and uses motion sensors to update viewpoint; delay between motion and display can cause discomfort. These are operations, rather than statements such as “it is used for entertainment”.

In a laser printer, a charged photosensitive drum is selectively exposed to create an electrostatic image. Toner is attracted to selected regions, transferred to paper and fused by heat and pressure. A 3 D printer builds a physical object from layers described by a digital model; in a common extrusion process a heated nozzle deposits material along planned paths, one layer at a time. Not every 3 D printer melts plastic: identify the process being described. A buffer temporarily holds data arriving or leaving at different rates. A print buffer lets the processor hand off a job while the mechanical printer consumes it more slowly; it has finite capacity.

## Storage and memory comparison
| Technology | How information persists | Important trade-off |
| --- | --- | --- |
| Magnetic hard disk | Magnetic regions on rotating platters, read/write heads positioned over tracks | High capacity at low cost, but mechanical seek time and shock sensitivity |
| Flash solid-state storage | Charge retained in non-volatile cells, managed in pages and erase blocks | No moving heads and quick access, but finite write endurance and controller overhead |
| Optical disc | Laser detects differences in reflection; writable media alter a recording layer | Removable distribution or archive, with capacity and drive-speed limitations |
| SRAM | Electronic bistable circuits retain state while powered | Fast, relatively expensive and less dense; suited to cache |
| DRAM | Charge in capacitors must be refreshed | Dense and cheaper per bit; suited to main working memory |

RAM permits reads and writes during normal execution and is normally volatile. ROM stores persistent firmware and is not normally rewritten as ordinary working data. A PROM is programmed once; an EPROM can be erased using ultraviolet light and programmed again; an EEPROM is electrically erasable and reprogrammable. Flash is related non-volatile technology typically erased in blocks. Do not say ROM can never change under any circumstances: distinguish the technology and normal use. Cache reduces the average time to access frequently needed data; secondary storage is not a substitute for fast primary memory.

## Worked example 1: size a buffer
A sensor produces 200 records per second, each 12 bytes. A downstream link pauses for 3 seconds. The incoming payload is 200 × 12 = 2400 bytes per second, so at least 7200 bytes of free buffer are needed to absorb that pause, ignoring metadata and safety margin. A 4096-byte free buffer will overflow after about 1.71 seconds if nothing is drained. A buffer only postpones loss when average input exceeds average output indefinitely. The solution might require flow control, lower input rate or a faster consumer as well as a larger buffer.

## Worked example 2: greenhouse feedback
A monitoring system measures and records temperature, displaying an alert when it is high. A control system also acts: a temperature sensor produces a reading, an ADC digitises an analogue signal if necessary, the controller compares it with the target, and an actuator opens a vent or drives a fan. The changed greenhouse temperature is measured again, closing the feedback loop. Pressure sensors can detect hydraulic force; infrared sensors can detect presence or thermal radiation in an appropriate design; sound sensors detect acoustic signals. Choose a sensor that measures the required quantity instead of naming a generic “input”.
` + flow("Greenhouse feedback", [["Measure", "A temperature sensor captures the current condition"], ["Digitise", "Use an ADC if the signal is analogue"], ["Compare", "The controller compares the reading with its target"], ["Act", "An actuator changes the vent or fan"], ["Repeat", "Measure the changed temperature"]], "Monitoring reports the reading; feedback control acts and measures again.") + `
A single switching threshold may cause rapid on/off changes near the target. Using an upper threshold to turn the fan on and a lower threshold to turn it off introduces hysteresis. For example, on above 29°C and off below 27°C. A missing or impossible sensor reading needs a defined safe response; blindly treating it as zero could disable cooling. This is a limitation to evaluate, not an invitation to assume every control system is safe.

## Self-checks with answers
1. Why use SRAM for cache and DRAM for main memory?
Answer: SRAM prioritises speed; DRAM offers greater density and lower cost for a larger capacity.
2. Does a recorded temperature graph alone prove a control system?
Answer: No; identify an actuator driven by the readings and feedback from the resulting condition.
3. Why can a larger print buffer improve responsiveness without making the printer mechanism faster?
Answer: It accepts the processor's data sooner while the same mechanism still prints at its own rate.

## Common mistakes
Explain the chain inside a device. Distinguish volatile working memory, non-volatile firmware and secondary storage. Describe what feedback measures and which action changes it; an alarm without automatic corrective action is monitoring.
`), lesson('logic-circuits', 'Build a logic circuit from a rule and verify every row', `
## Learning outcomes
Translate a rule into Boolean operations, construct truth tables for six gates, and derive a circuit or expression from a table. Use 0 for false and 1 for true. In this AS lesson every gate except NOT has two inputs; later A Level work extends the circuit analysis.

## Six operations, one consistent notation
NOT reverses one input. AND outputs 1 only when both inputs are 1. OR outputs 1 when at least one input is 1; it includes the case when both are 1. XOR outputs 1 when exactly one of two inputs is 1. NAND is NOT of AND; NOR is NOT of OR. The following table is a compact reference, but you should be able to derive each column from its rule.

| A | B | A AND B | A OR B | A XOR B | A NAND B | A NOR B |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 0 | 0 | 0 | 0 | 1 | 1 |
| 0 | 1 | 0 | 1 | 1 | 1 | 0 |
| 1 | 0 | 0 | 1 | 1 | 1 | 0 |
| 1 | 1 | 1 | 1 | 0 | 0 | 0 |

For a circuit drawing, an AND gate has a flat input side and curved output side; an OR gate has a curved input side and pointed output; XOR adds a second curved line at the input side. NOT uses a triangle with an inversion bubble. An output inversion bubble turns AND into NAND or OR into NOR. These descriptions help recognise the standard symbols, but practise drawing the symbols rather than labelling every component with an English sentence. An inversion bubble means negation of that signal, not multiplication by zero.

## Worked example 1: permission with an override
An archive door opens when a valid card C and a correct PIN P are both present, or when an emergency override E is active. First group the normal condition: C AND P. Then combine it with the override: F = (C AND P) OR E. A two-input AND consumes C and P; its output and E feed a two-input OR. The override is an alternative to the whole normal condition, not an additional requirement for a PIN.
` + flow("Door permission circuit", [["Normal path", "C and P feed a two-input AND gate"], ["Override path", "Emergency signal E is an independent alternative"], ["Combine", "OR the AND output with E to produce F"]], "F = (C AND P) OR E. Branches describe signal dependencies, not timed program steps.") + `
Build intermediate columns and enumerate all 2^3 = 8 input combinations. Intermediate results make faults easier to locate than jumping directly to the final output.

| C | P | E | C AND P | F |
| --- | --- | --- | --- | --- |
| 0 | 0 | 0 | 0 | 0 |
| 0 | 0 | 1 | 0 | 1 |
| 0 | 1 | 0 | 0 | 0 |
| 0 | 1 | 1 | 0 | 1 |
| 1 | 0 | 0 | 0 | 0 |
| 1 | 0 | 1 | 0 | 1 |
| 1 | 1 | 0 | 1 | 1 |
| 1 | 1 | 1 | 1 | 1 |

The output has five 1 rows. Testing only C=P=1 would miss whether the override works when no card is present. Testing only a successful case never establishes that unwanted cases are rejected.

## Worked example 2: recover an expression from a table
Suppose output G is 1 only for A=0, B=1 and A=1, B=0. For the first row, NOT A AND B is true exactly for that combination. For the second, A AND NOT B is true. OR those products: G = ((NOT A) AND B) OR (A AND (NOT B)). Comparing its four rows with the reference table identifies A XOR B. The longer form is still correct. A circuit can implement either form using the stated gates. A table with all zeros represents constant false, not a missing expression.

When there are three inputs, a row such as A=1, B=0, C=1 becomes A AND NOT B AND C. With only two-input AND gates, combine two terms and then the third. OR the products for every desired 1 row. This mechanical method can produce an unsimplified but correct expression before later Boolean simplification. Keep brackets visible so negation applies to the intended signal. NOT(A AND B) is different from (NOT A) AND B; A=0, B=0 gives outputs 1 and 0 respectively.

## Self-checks with answers
1. A warning should sound when exactly one of two sensors is active. Which gate?
Answer: XOR; OR would also sound when both are active.
2. Give a two-input expression true only for A=0, B=0.
Answer: A NOR B, equivalently (NOT A) AND (NOT B).
3. How many rows are needed for four independent binary inputs?
Answer: Sixteen. Each additional independent input doubles the combinations.

## Common mistakes
Read “at least one” differently from “exactly one”. Preserve the scope of NOT and count every possible input combination. In a circuit with reconverging wires, a split wire carries the same signal to both destinations; it does not create a new independent variable.
`)], [['Find all input combinations that make (A AND B) OR C false.', 'C must be 0 and A AND B must be 0. The triples (A, B, C) are (0,0,0), (0,1,0), (1,0,0). The remaining five rows output 1.'], ['A sensor sends 400 records/s of 8 bytes; output stops for 2.5 s. Find minimum payload buffer.', '400 × 8 × 2.5 = 8000 bytes, excluding overhead and margin. A larger buffer absorbs this interruption but cannot resolve a permanently slower consumer.'], ['Distinguish EPROM from EEPROM and give a RAM choice for a large main store.', 'EPROM is erased using ultraviolet exposure; EEPROM is electrically erasable. DRAM is generally chosen for a large working store because of density and cost, whereas SRAM is commonly used for faster smaller caches.'], ['A thermostat reports temperature but a human opens the vent. Is this automatic feedback control?', 'The computer is monitoring and reporting. In automatic control the measured value drives an actuator, and later measurements reflect the effect. Human action alone does not establish a computer-controlled actuator loop.']], [['NAND rule?', 'NOT(A AND B): output 0 only when both inputs are 1.'], ['Why use a buffer?', 'Temporarily accommodate differences or interruptions between producer and consumer rates.'], ['Feedback?', 'Use a measurement of the outcome to influence the next control action.'], ['Volatile memory?', 'Its stored state is lost when power is removed.']]);

const processor = unit(4, 'processor-fundamentals', 'Processor fundamentals', ['4.1 CPU architecture', '4.2 Assembly language', '4.3 Bit manipulation'], [lesson('cpu-cycle', 'Trace instructions through the processor', `
## Learning outcomes
Explain stored programs, registers, buses, the fetch–decode–execute cycle and interrupts; evaluate factors affecting performance. Begin with the distinction between an address and the data stored at that address.

## A stored program is data with an execution role
In the basic Von Neumann model, a common memory holds instructions and data, and the processor fetches instructions from that memory. The meaning of a word depends on how the program uses it. The control unit coordinates transfers and decodes operations. The ALU performs arithmetic and logical operations. The system clock provides timing signals; one clock tick is not necessarily one completed instruction. The immediate access store is the main store directly available to the processor, not a remote file archive.

| Register | What it holds | What it does not mean |
| --- | --- | --- |
| PC | Address of the next instruction to fetch | The instruction itself |
| MAR | Address for the current memory access | Contents of that memory location |
| MDR | Data or instruction transferred to/from memory | A permanent record of every access |
| CIR | Current instruction being decoded/executed | Address of the following instruction |
| ACC | Operand or result used by the ALU in this model | Every variable in the program |
| IX | Offset used in indexed addressing | An unrelated memory pointer for every instruction |
| Status | Flags such as zero, negative, carry or overflow | The entire result of the calculation |

General-purpose registers hold a range of temporary operands/results. Special-purpose registers have designated control roles. The address bus carries the address of the location or device being accessed; the data bus carries the transferred value; the control bus carries signals such as read, write and interrupt. In the elementary model the CPU drives memory addresses, while data can travel in either direction depending on the operation. Do not assume every signal in a real computer uses one shared wire bundle.

## Worked example 1: a fetch with explicit values
Assume PC=120 and memory location 120 stores an instruction meaning “load immediate 7”. First MAR ← PC, so MAR becomes 120. The control unit issues a read, and MDR receives memory[120]. The instruction transfers MDR → CIR. The PC advances to 121 in this one-location-per-instruction model. The control unit decodes CIR, recognises immediate loading and puts 7 into ACC. Actual processors can overlap operations; this trace states a simple sequential teaching model.
` + flow("Fetch, decode, execute", [["Address", "Copy PC to MAR and request a memory read"], ["Read", "Memory returns the instruction into MDR"], ["Fetch", "Copy MDR to CIR and advance PC"], ["Decode and execute", "The control unit decodes CIR and performs the operation"]], "This elementary model uses one memory location per instruction.") + `
If the next instruction adds memory[300], MAR becomes 300, MDR receives the operand and the ALU adds it to ACC. If memory[300]=5, ACC becomes 12. Fetching the instruction and reading its operand are separate memory accesses even if both pass through MAR and MDR. A store uses the target address in MAR and outgoing data in MDR. A branch changes PC so the next fetch starts at another location; the fetched instruction does not remain the “next” instruction after that change.

## Interrupts preserve a return path
An interrupt requests attention, perhaps because input is ready, a timer expires or an error needs handling. At a permitted boundary, the processor checks the request and its priority/mask, saves the current execution context, identifies and executes an interrupt service routine, then restores context and resumes. The context includes the return address and relevant registers/status, not merely the textual program name. A higher-priority event may need to be handled before a lower-priority one. Some interrupts are masked temporarily while critical state is updated. Interrupts avoid having the processor continuously poll every slow peripheral, although servicing them also has overhead.

## Worked example 2: reason about performance
ProgramA executes 200 million instructions at an average of 2 cycles per instruction on a 2 GHz processor. The simplified CPU time is 200 million ×2 /2 billion =0.2 seconds. If another version requires 300 million instructions at 1 cycle each at the same clock, its CPU time is 0.15 seconds. More instructions can still take less time when their average cycle cost differs. This model excludes memory stalls, I/O and competing work unless those are included in the averages.

A faster clock can reduce time when other constraints allow it, but heat and power limit increases. More cores can help independent tasks or parallelisable work; a sequential dependency remains a bottleneck. A wider data bus may transfer more bits per transfer. A larger useful cache can reduce expensive main-memory accesses, but a larger cache is not guaranteed to improve every workload. Address-bus width constrains addressable locations in the simple model: a 16-bit address identifies 2^16 locations, which equals 64 KiB only if each location stores one byte. State the addressable unit before equating addresses with bytes.

## Self-checks with answers
1. Why save PC when taking an interrupt?
Answer: To preserve where normal execution must resume; also preserve other affected state.
2. If MAR=400 and MDR=19 after a read, which is the address?
Answer:400;19 is the value read.
3. Does doubling cores halve every run time?
Answer: No. Serial work, communication, synchronisation and resource contention limit speedup.

## Common mistakes
Do not confuse clock frequency with instructions per second, data-bus width with address space, or an interrupt with permanently terminating the interrupted process. In a trace, show the changing register values and identify each memory read or write.
`), lesson('assembly-bits', 'Address data, trace assembly and manipulate device bits', `
## Learning outcomes
Use opcode/operand instructions, distinguish five addressing modes and trace arithmetic, comparisons, branches and I/O. Shift, test, set, clear and toggle selected bits without accidentally changing unrelated device state. The mnemonics here follow the syllabus teaching model; always use the definitions supplied with a real question.

## Instructions and addresses
Machine instructions are binary encoded operations. Assembly uses mnemonic operation names and symbolic labels; an assembler translates these into machine code and resolves labels. An opcode selects the operation. An operand can be a literal, address or other information depending on the addressing mode. A label stands for an instruction or data address; it is not automatically the value stored there.

| Mode | Example meaning | If memory[40]=80 and memory[80]=9 |
| --- | --- | --- |
| Immediate | LDM #40 places literal 40 into ACC | ACC=40 |
| Direct | LDD 40 reads memory[40] | ACC=80 |
| Indirect | LDI 40 reads the address in memory[40], then its contents | ACC=9 |
| Indexed | LDX 40 reads memory[40+IX] | With IX=40, ACC=9 |
| Relative | Branch target is current reference address plus signed offset | Requires the stated reference PC and offset |

With relative addressing, do not guess whether the reference is the current or next instruction: use the convention in the question. The index register is useful for array traversal because the base address remains constant while the offset changes. Indirect addressing follows a stored address and is different from adding an offset.

## Worked example 1: accumulator trace
Suppose VALUE=6, LIMIT=10 and OUTCELL=0. Execute the following original routine. CMP sets the comparison condition used by the following conditional branch; it does not replace ACC with a Boolean in this model.
` + code("text", "LDD VALUE\nADD #4\nCMP LIMIT\nJPE Equal\nLDM #0\nJMP Store\nEqual: LDM #1\nStore: STO OUTCELL\nEND") + `
| After instruction | ACC | Consequence |
| --- | --- | --- |
| LDD VALUE |6| Read data 6 |
| ADD #4 |10| Add literal 4 |
| CMP LIMIT |10| Equality condition becomes true |
| JPE Equal |10| Branch past the zero case |
| LDM #1 |1| Load success indicator |
| STO OUTCELL |1| Write 1 to the output cell |

For VALUE=5 the comparison is false, so the routine loads 0 and jumps to Store. In this model IN accepts a character code into ACC and OUT displays the character corresponding to ACC; they are not automatically decimal integer input/output. INC and DEC add or subtract one from the specified register. Use END to return control according to the defined machine, not a guessed platform-specific instruction.

## Bit masks preserve unrelated flags
A device status byte assigns one condition to each bit, numbered 0 at the right. Testing bit 3 uses AND 00001000: a zero result means the bit was clear; a nonzero result means set. Setting bit 3 uses OR 00001000. Clearing it uses AND 11110111. Toggling it uses XOR 00001000. OR sets selected positions without altering others; XOR flips them, so it is not an unconditional “turn on” operation.
` + bits("Test, set, clear and toggle bit 3", [["Test/set/toggle mask", "00001000"], ["Clear mask", "11110111"]], "AND tests, OR sets, AND with the complement clears, and XOR toggles the selected bit.") + `
## Worked example 2: shifting a fixed word
Start with eight-bit 10010110. Logical right shift by 1 gives 01001011, inserting 0 and discarding the old rightmost 0. Arithmetic right shift replicates the sign bit, giving 11001011. Interpreted as two's complement, the original is−106 and the arithmetic result is−53. A cyclic right rotation moves the outgoing bit to the left; here it also gives 01001011 because that outgoing bit was 0, but rotating 10010111 gives 11001011. Similar-looking answers in one example do not make the operations equivalent.

A logical left shift discards high bits and inserts zeros on the right. For a non-overflowing unsigned value it multiplies by 2 per position. With eight bits,11100000 shifted left 1 becomes 11000000; the discarded 1 means it does not represent the exact product 448. An arithmetic left shift has the same bit movement in common fixed-width models and can overflow signed range. State width, direction, operation and number of positions on every trace.

## Self-checks with answers
1. Clear bit 0 of 10101111.
Answer: AND 11111110 gives 10101110.
2. With memory[20]=30 and memory[30]=4, what does indirect loading via 20 give?
Answer:4; direct loading from 20 gives 30.
3. Rotate 00000001 right by 1 in eight bits.
Answer:10000000, unlike logical right shift 00000000.

## Common mistakes
Keep literal values distinct from addresses and show which instruction executes after each branch. Use AND to test or clear, OR to set, XOR to toggle. Shifts do not magically expand the word to keep lost bits.
`)], [['With memory[10]=25, memory[25]=7 and IX=15, compare immediate 10, direct 10, indirect 10, indexed 10.', 'The results are 10,25,7 and 7 respectively. The last two coincide for these values but use different methods: following the pointer versus adding the index to the base address.'], ['Set bit 2 and clear bit 7 in 11000001 without changing other positions.', 'OR 00000100 gives 11000101; AND 01111111 gives 01000101. Applying the clear and set operations in the reverse order gives the same result because they target different bits.'], ['Trace three-bit addresses into byte-addressable memory. What capacity follows?', 'There are 2^3=8 addresses. With one byte per address the capacity is 8 bytes. A different addressable unit would change bytes while leaving the number of addresses 8.'], ['A 500 million-instruction program averages 3 cycles at 3 GHz. Estimate simplified CPU time.', '500,000,000 ×3 /3,000,000,000 =0.5 seconds. This estimate is only as complete as the cycle model; omitted I/O, scheduling and cache effects can increase elapsed time.']], [['PC versus CIR?', 'Next-instruction address versus current instruction.'], ['Indirect addressing?', 'Read an address from the specified location, then access the location it identifies.'], ['Test bit k?', 'AND with a mask containing 1 only at bit k; inspect whether the result is zero.'], ['Arithmetic right shift?', 'Move right while extending the sign bit in a signed two’s-complement model.']]);

const systemSoftware = unit(5, 'system-software', 'System software', ['5.1 Operating systems', '5.2 Language translators'], [lesson('os-translators', 'Understand operating systems, libraries and translation', `
## Learning outcomes
Explain the operating system's resource-management jobs, choose useful utilities and libraries, and compare translation and debugging tools. Relate each software component to a concrete problem rather than calling every program “the OS”.

## An operating system makes resources usable
An operating system provides services and coordinates hardware so applications do not each need to control every device directly. Memory management allocates and protects working regions and reclaims them when no longer needed. Process management schedules runnable work and responds to events. File management organises names, directories, metadata, persistent reads and writes. Hardware management uses device drivers and coordinates input/output. Security management authenticates accounts, enforces permissions and isolates processes. A user interface exposes manageable actions while hiding low-level device details. Application software requests these services; the distinction is responsibility, not whether the software has a visible window.

When two applications print, the OS can queue jobs and use a driver to produce commands understood by the printer. When an application tries to read another user's private file, access-control checks should determine whether it is allowed. A successful login does not mean permission to every file. A crashed process should not automatically overwrite another process's memory; protection and cleanup matter as much as convenient menus.

| Utility | Job | Limitation to remember |
| --- | --- | --- |
| Formatter | Creates filesystem structures on a volume | Can destroy access to existing data; not a backup |
| Malware checker | Detects suspicious or known malicious content/behaviour | Updates and layered precautions remain necessary |
| Defragmenter | Rearranges fragmented file blocks to reduce HDD seeks | Routine HDD-style defragmentation is not a general SSD speed remedy |
| Disk analysis/repair | Reports space use or checks filesystem consistency | Repair cannot guarantee recovery of damaged hardware/data |
| Compression | Encodes files more compactly when possible | Adds processing and can expand some inputs |
| Backup | Makes recoverable copies, ideally with versioning and separate storage | A backup that has never been restored is untested |

## Reuse code deliberately
A program library contains reusable routines, classes or resources. Reusing a tested date parser can reduce development time and duplicated defects; the developer must still understand input requirements, outputs, errors, licensing and version compatibility. A dynamically linked library, such as a DLL, can be shared and loaded at run time, reducing repeated code storage and allowing separate updates. It also introduces a dependency: missing or incompatible versions can prevent an application from running. Static linking includes required object code in the executable, which can simplify distribution at the cost of larger binaries and needing a rebuild to adopt an update. Reuse is not proof that code is correct in every context.

## Worked example 1: choose a translator
An assembler translates mnemonic assembly into machine instructions, often with a close relationship between instruction and machine operation. A compiler translates a high-level source program into another representation such as object code or bytecode; an executable may require linking. An interpreter executes the program through a run-time system, commonly analysing statements or intermediate representations as needed. Interpreting does not mean executing the source characters directly in hardware.

A developer exploring a small script benefits from immediate feedback and an interactive environment. A distributed performance-sensitive application may benefit from ahead-of-time compilation and an executable that does not need the original source. Compilation can report many errors before execution, but cannot prove the algorithm meets its requirements. Interpreters can stop at a problem in a path reached during execution, while unexecuted paths may still hide errors. Avoid saying every interpreter is always slower: implementation, optimisation and workload matter. Java commonly compiles source to bytecode for a virtual machine, which may interpret or just-in-time compile it. “Compiled” and “interpreted” can describe stages of one system.
` + flow("A source program becomes runnable", [["Translate", "Compiler produces object/intermediate code"], ["Link", "Resolve required external definitions and libraries"], ["Load", "Place the runnable form into memory"], ["Run", "Execute and test against required outputs"]], "Assemblers and interpreters have different translation/execution roles.") + `
## Worked example 2: debug an off-by-one fault
A loop should process array indices 0 through 9 but uses a condition index<=10. An IDE's syntax checker may accept it because the grammar is legal. Set a breakpoint immediately before the array access, watch index and array bounds, and single-step near the final iteration. When index becomes 10 the access exceeds the upper bound. Correct the condition to index<10 or use the supplied array length. Re-run boundary cases after the fix. A report/output window shows messages; a watch window shows changing variables or expressions. Context-sensitive prompts suggest names or arguments; pretty-printing and collapsible blocks improve readability but do not fix faulty logic.

## Self-checks with answers
1. Why does a device driver matter?
Answer: It translates the OS/application's service requests into operations appropriate for that device.
2. Can a compiler accept a program that calculates the wrong average?
Answer: Yes. Syntactic and type correctness do not establish the intended formula.
3. Why test restoration?
Answer: A stored backup may be incomplete, unreadable or missing a required version/key; only a controlled restore exercises recovery.

## Common mistakes
Do not confuse a utility with every responsibility of the OS, library availability with permission to use it, or a successful build with correct behaviour. Justify translator choices using development feedback, execution requirements and deployment constraints.
`)], [['A program compiles but outputs total/count+1 rather than total/(count+1). Which IDE tools help?', 'A breakpoint before the expression, watches for total and count, and stepping allow comparison with a hand-calculated expected result. This is a logic error rather than necessarily a syntax error; fix the grouping and rerun boundary cases.'], ['Why can a shared DLL update both help and break applications?', 'It can distribute one corrected implementation to several applications, but an incompatible interface or behaviour can break dependants. Version compatibility and regression testing are required.'], ['Choose a recovery measure for accidental deletion and a different measure for unauthorised access.', 'Versioned tested backups allow recovery of deleted data. Access rights, authentication and appropriate encryption restrict unauthorised access. A backup alone does not prevent disclosure, and permissions alone cannot restore a deleted file.'], ['Explain why a bytecode language can involve both compilation and interpretation.', 'Source is compiled to an intermediate instruction form, then a virtual machine can interpret it or compile frequently used paths into native code. These are stages of one pipeline, not mutually exclusive properties.']], [['OS resource jobs?', 'Manage memory, processes, files, devices and security; supply interfaces and services.'], ['Assembler?', 'Translate assembly mnemonics and symbolic references to machine code.'], ['Breakpoint?', 'A chosen execution point where the debugger pauses so state can be inspected.'], ['DLL trade-off?', 'Shared run-time code and independent updates, balanced against availability/version dependencies.']]);

const security = unit(6, 'security-integrity', 'Security, privacy and data integrity', ['6.1Data security', '6.2Data integrity'], [lesson('threats-validation', 'Protect information and check its integrity', `
## Learning outcomes
Distinguish security, privacy and integrity; connect threats to controls; apply validation, verification, parity and checksums. A check can reject a class of errors without proving that a value is factually true.

## Protect different properties
Security protects systems and information against unauthorised access, damage and disruption. Privacy concerns appropriate collection, use and disclosure of information about people. Integrity concerns accuracy and consistency, including protection against unintended or unauthorised changes. A perfectly copied private medical record can still be disclosed improperly; a confidential record can still contain an incorrect date. State which property a measure addresses.

Accounts identify users; authentication supplies evidence that a claimant controls an identity. Strong passwords, an additional factor and suitable account recovery reduce some impersonation risks. Biometrics compare physical/behavioural measurements, with false acceptance/rejection and privacy implications; they are not secrets that can be replaced like a password. Permissions restrict what an authenticated identity can do. Firewalls filter traffic according to rules but do not establish that every allowed request is safe. Antivirus and antispyware tools look for harmful content/behaviour; update them, patch software and restrict privileges. Encryption protects readable content from parties lacking the required keys, but it does not prevent an authorised endpoint from mishandling plaintext.

A virus replicates by attaching to a host; spyware secretly collects information. A hostile intruder may exploit software flaws or stolen credentials. Phishing deceives someone into disclosing information or taking an action through a misleading message/site. Pharming redirects a user towards a fraudulent destination, for example through compromised name resolution. Training, independently verified destinations, updates, least privilege, secure DNS/connection checks and monitoring reduce risk. No single product guarantees protection. A digital signature can support message authenticity and integrity when its key and identity are trusted; later Chapter 17 explains that process.

## Validation is a rule check
| Check | Example rule | What it cannot establish |
| --- | --- | --- |
| Presence | A required username is not empty | That it belongs to the applicant |
| Length | A code contains exactly 6 characters | That the code was issued |
| Format | A date has the required pattern | That the event really occurred |
| Range | An exam mark is 0 through 80 | That the mark was entered correctly |
| Limit | A quantity is at most 500 | That a smaller quantity is true |
| Existence | A supplied courseID is in the allowed table | That the user is entitled to enrol |
| Check digit | A calculated extra digit matches a code | That every possible transcription error is detected |

Existence in a reference set is distinct from checking that a field is present. After basic format checks, semantic validation can check date plausibility, relationships and account permissions. Verification compares entry or transfer with the intended source. Double entry compares two independently entered versions; visual verification compares displayed data to the original. Two identical wrong entries still agree, so verification has limits.

## Worked example 1: construct a check digit
For this original exercise only, multiply the first three decimal digits by weights 3,1,3, sum them, and choose a final digit to make the total a multiple of 10. Code 482 gives 4×3+8×1+2×3=26; the check digit is 4, yielding 4824. On entry 4914, the total is 4×3+9×1+1×3+4=28, so it fails. The method is declared here; do not invent it when another scheme is supplied. A check digit is not encryption or an authentication token.
` + flow("Input quality checks", [["Format", "Check presence, type, length and permitted structure"], ["Meaning", "Check ranges, relationships and reference membership"], ["Verify", "Compare entry with the intended source"], ["Accept or reject", "Apply the declared policy and report failures"]], "Validation cannot prove a plausible value is the intended true value.") + `
## Worked example 2: parity and checksum
Data bits 1011001 contain four 1 bits. For even parity, append 0 so the total number of 1 bits stays even; for odd parity append 1. If one bit flips, an even-parity check detects an odd count. If two bits flip, the count can remain even and the error escapes. A two-dimensional parity block supplies parity across rows and columns; one flipped data bit can be located at the intersection of a failing row and column, but several coordinated changes can evade or confuse it.

For a declared eight-bit additive checksum, data bytes 20,30,250 sum to 300. Modulo 256 gives 44, which is the checksum value in this exercise. A receiver recomputes and compares. Swapping 20 and 30 leaves the sum unchanged, illustrating that this checksum does not detect every reordering. Some schemes instead transmit a complement so the final modular total equals a specified value; follow the supplied rule. Checksums detect certain transfer changes but are not cryptographic proof against a malicious party who can recompute them.

## Self-checks with answers
1. A wrong mark 48 passes a 0–80 range check. Why?
Answer: Plausibility is not agreement with the actual marked script; verification is needed.
2. Does encryption eliminate phishing?
Answer: No; a user can be deceived into sending plaintext to a malicious but encrypted endpoint.
3. Why use both backups and restricted access?
Answer: They address recovery and prevention; neither supplies the other's complete function.

## Common mistakes
Use precise threat–control reasoning. Do not claim parity repairs every error, a checksum protects a secret, or email-shaped input proves ownership of an email address. Security and privacy require appropriate collection and access as well as technical error checks.
`)], [['Find the even parity bit for 1100101, and explain a two-bit failure.', 'The data contain four 1 bits, so parity 0 keeps an even total. Changing two data bits can preserve evenness, so the receiver may accept corrupted data.'], ['Compute an eight-bit additive checksum of 100,180,90.', 'The sum is 370;370 modulo 256 is 114. The receiver must use the same declared rule. It is error detection, not proof of sender identity.'], ['A four-digit code may start with 0. Choose a representation and validation.', 'Use a string to preserve leading zeros, check presence, exact length 4 and digits-only format. Check existence in the issued-code set if applicable; this still does not alone authorise the requester.'], ['A validly signed attachment contains malware. Does signature verification prove it safe?', 'No. It can establish that the signed bytes match a trusted signing key under the signature scheme. The signer or its systems can be malicious/compromised; content safety and authorisation need separate checks.']], [['Validation versus verification?', 'Declared rule compliance versus agreement with an intended source/copy.'], ['Phishing?', 'Deception intended to induce disclosure or unsafe actions, often using impersonated communications.'], ['Even parity limitation?', 'Even numbers of changed bits can remain undetected.'], ['Privacy?', 'Appropriate collection, use and disclosure of personal information.']]);

const ethics = unit(7, 'ethics-ownership', 'Ethics and ownership', ['7.1 Ethics and ownership'], [lesson('professional-decisions', 'Make defensible professional and ownership decisions', `
## Learning outcomes
Analyse a computing decision from stakeholders and consequences, explain professional codes, choose software licences and evaluate AI's social, economic and environmental effects. Separate what is technically possible from what is permitted or responsible.

## A professional decision needs reasons
Computing professionals often control systems whose users cannot inspect the code or fully evaluate the risk. A developer who discovers a defect in exam results has obligations to report it, protect affected users' information and support correction, even when disclosing the defect is inconvenient. Ethical reasoning asks who is affected, what harms or benefits are plausible, who can consent, what evidence is missing and which action is proportionate. It is not satisfied by saying “the computer made the decision”.

Professional organisations such as BCS and IEEE publish codes and promote competence, responsibility, honesty, public interest and continuing development. Membership can provide guidance and accountability, but does not automatically establish that every member's work is safe. A code helps structure decisions when commercial pressure conflicts with user welfare. A professional should work within competence, disclose relevant conflicts, protect confidential information and avoid misleading claims. When analysing a scenario, connect these principles to specific actions and affected people.

## Worked example 1: student analytics
A school proposes publishing a public ranking predicted from attendance, family income and past results. Potential benefit: staff could identify students needing support. Potential harm: sensitive information may be exposed, historical disadvantage may be reinforced and an uncertain prediction may be mistaken for a fixed ability. A defensible alternative limits collection to necessary data, restricts access to authorised staff, explains uncertainty, checks bias and gives a route to challenge errors. Public disclosure is not justified merely because an algorithm can produce a sorted list. Even accurate data can be used unfairly.

| Stakeholder | Useful question | Practical response |
| --- | --- | --- |
| Student | Can an incorrect record or prediction be challenged? | Provide correction and human review |
| Teacher | Does the tool explain its limits? | Display evidence and uncertainty rather than unsupported certainty |
| Administrator | Who can see sensitive information? | Apply permissions, retention limits and an audit trail |
| Developer | Are claims supported by tests? | Report measured behaviour and known limitations honestly |

## Copyright and permission to reuse
Copyright gives creators legally recognised control over protected expression, subject to applicable exceptions and time limits. It encourages creation and gives a basis for licensing. Access to a file on the internet does not mean permission to copy, adapt or redistribute it. Educational purpose does not create a universal exception in every country. A licence states permissions and conditions; read the actual terms for copying, modification, distribution, attribution and source disclosure. This lesson teaches concepts, not jurisdiction-specific legal advice.

The Free Software Foundation emphasises freedoms to run, study, modify and redistribute software; “free” refers to freedoms rather than necessarily zero price. Open Source Initiative-approved licences meet criteria for source availability and redistribution/modification rights. Some licences impose conditions when redistributing derivatives; others are more permissive. Open-source software can be sold. Commercial software describes a business context and can be open-source or proprietary. Shareware commonly permits limited evaluation before payment; it is not automatically permission for unrestricted classroom redistribution.

## Worked example 2: select and record a licence
A team wants to modify and distribute a graphing library inside a learning app. First identify the exact library version and licence. Check whether modification and distribution are permitted, whether notices/attribution must remain and whether source-disclosure obligations apply to this distribution. Record the choice and keep the required notices in the product. If the intended use conflicts with the licence, obtain suitable permission or choose another library. Paying for software does not automatically transfer its copyright. Writing new explanations of a mathematical fact is different from copying a publisher's protected explanation or examination question.
` + flow("A professional software decision", [["Identify", "Find affected people, ownership and applicable licence"], ["Evaluate", "Compare benefits, harms and alternatives"], ["Decide", "Use evidence and record a defensible reason"], ["Review", "Check outcomes and correct unexpected harm"]], "A code of conduct guides professional judgement; legal permission alone does not settle every ethical issue.") + `
## Evaluate AI beyond its output
AI can support translation, diagnosis, accessibility and pattern detection, but unsuitable training data can reproduce bias and incorrect predictions. Automation can reduce repetitive work and create new roles while displacing some tasks and increasing retraining needs. Generated output can mislead users when uncertainty and provenance are hidden. Data collection can threaten privacy, and training/inference consume energy and hardware resources. Assess actual workload, benefits, costs and alternatives rather than asserting that all AI either saves or wastes resources. Human oversight must have the authority and information to change a decision, not merely approve it automatically.

## Self-checks with answers
1. Does free download imply permission to redistribute?
Answer: No; inspect the licence or obtain permission.
2. Is bias impossible when a model does not use ethnicity explicitly?
Answer: No; other variables and historic outcomes may act as proxies or encode inequality.
3. What makes an ethical recommendation useful?
Answer: Name affected people, evidence, trade-offs and an actionable safeguard, not only “be fair”.

## Common mistakes
Do not confuse price with freedom, professional membership with certification of every action, or legal permissibility with complete ethical justification. Acknowledge uncertainty and explain how a decision can be reviewed when evidence or circumstances change.
`)], [['A school wants to distribute an unmodified shareware app to every student indefinitely. What must it check?', 'The actual licence may limit evaluation time, user count and redistribution. Obtain permission or an appropriate licence; free initial access does not imply unlimited distribution rights.'], ['An AI tutoring system saves teacher time but sometimes invents facts. Give a balanced deployment recommendation.', 'Use it only where outputs can be checked, show uncertainty and provide a human correction route. Measure useful time saved and error rates; avoid using unreviewed output for high-stakes marking. Consider privacy and resource costs alongside access benefits.'], ['Why can open-source software be commercial?', 'Open-source concerns licence permissions and source availability, whereas commercial concerns business activity. A company can charge for distribution, hosting or support while meeting the applicable open-source licence conditions.'], ['A developer hides a known defect to meet a launch date. Name a professional duty and an action.', 'Honesty, competence and public interest require reporting the defect and its impact to responsible decision-makers, proposing a fix or restricting the affected function, and keeping users from relying on misleading results.']], [['Copyright versus licence?', 'Copyright establishes rights; a licence grants specified permissions under conditions.'], ['FSF “free” means?', 'Freedoms to run, inspect, modify and redistribute, not necessarily zero price.'], ['Professional code purpose?', 'Guide accountable, competent and responsible decisions affecting users and the public.'], ['AI environmental evaluation?', 'Compare measured resource use and benefits for the actual workload, including hardware and energy costs.']]);

const databases = unit(8, 'databases', 'Databases', ['8.1 Relational concepts and normalisation', '8.2DBMS', '8.3 DDL and DML'], [lesson('relational-design', 'Design a relational database through third normal form', `
## Learning outcomes
Model entities and relationships, select keys, normalise data and explain the DBMS services that keep a shared database usable. The objective is a reliable design that represents the stated rules, not simply producing more tables.

## Why a relational model helps
Separate files maintained by different departments can duplicate a student's address. An update to one file may leave another inconsistent; application programs may depend on particular file layouts and implement conflicting access rules. A DBMS centralises a defined schema, queries, constraints and controlled sharing. It does not eliminate duplication automatically: a poor relational design can retain the same anomalies.

An entity is a kind of object about which data are stored. A table represents records, also called rows or tuples; fields/columns represent attributes. A candidate key is a minimal set of attributes uniquely identifying a record. Choose one as the primary key; other candidate keys remain alternatives. A secondary key supports retrieval and need not be unique. A foreign key refers to a candidate/primary key in another or the same table. Referential integrity prevents a non-null reference to a missing target when the constraint is enforced. Indexing accelerates selected lookups by maintaining an additional structure, with storage and update cost; it does not change the logical relationships.

## Worked example 1: remove repeating and partial dependencies
A register initially stores StudentID, \`StudentName\` and a repeating list of CourseID, \`CourseTitle\` and Grade for each learner. First normal form requires one value per attribute in each row and no repeating groups under this model. A flattened enrolment table might use composite key(StudentID, CourseID). Assume a learner has one name, a course has one title, and one grade is recorded per learner/course pair. State these dependencies before normalising: StudentID determines \`StudentName\`; CourseID determines \`CourseTitle\`; the whole pair determines Grade.

Second normal form removes attributes depending on only part of a candidate composite key. Move \`StudentName\` into Student(StudentID,\`StudentName\`), \`CourseTitle\` into Course(CourseID,\`CourseTitle\`), and leave Enrolment(StudentID, CourseID, Grade). This avoids repeating the course title for every learner. It also permits a course to exist before any learner enrols, removing an insertion anomaly. Removing the last enrolment no longer deletes the only record of that course, avoiding a deletion anomaly.

| Relation | Primary key | Foreign key(s) |
| --- | --- | --- |
| Student | StudentID | None in this example |
| Course | CourseID | None in this example |
| Enrolment | StudentID, CourseID | StudentID→Student; CourseID→Course |

Student to Enrolment is one-to-many, as is Course to Enrolment. Student to Course is many-to-many and is resolved by the linking relation. A one-to-one relationship is appropriate when each record on either side has at most one matching partner under the rules. Draw an E-R diagram with labelled entities, keys and cardinalities; a line without cardinality does not fully document the design.
` + flow("Resolve a many-to-many relationship", [["Student", "StudentID identifies one learner"], ["Enrolment", "The StudentID/CourseID pair records one relationship"], ["Course", "CourseID identifies one course"]], "Student 1-to-many Enrolment and Course 1-to-many Enrolment resolve the many-to-many association.") + `
## Worked example 2: remove a transitive dependency
Now Course contains CourseID,\`CourseTitle\`,TutorID,\`TutorEmail\`. Assume TutorID determines \`TutorEmail\`. CourseID determines TutorID, which determines \`TutorEmail\`: a non-key attribute depends on another non-key attribute. Third normal form removes this transitive dependency by creating Tutor(TutorID,\`TutorEmail\`) and keeping TutorID as a foreign key in Course. Merely making every table's primary key a single synthetic number does not automatically remove underlying candidate-key dependencies. Explain the dependencies and assumptions, especially if an email can change or several tutors can teach one course.

## DBMS services turn a design into a managed system
The data dictionary records metadata such as field names, types, allowed sizes, constraints and relationships. The logical schema describes the database structure independently of how pages are physically stored. Modelling tools help developers create and inspect that structure. A developer interface allows definition and maintenance of tables, constraints and queries. A query processor analyses and executes requests, often choosing an execution plan using indexes and statistics.

Integrity constraints reject invalid references and key duplication. Security controls grant different users/groups appropriate rights. Transactions and concurrency controls support consistent shared updates; backup and recovery procedures restore data after failure. Test restoration and protect backup access as well as the live tables. A graphical DBMS tool is an interface to these operations, not a separate guarantee of data quality. Business rules such as “one active enrolment per student/course” need an appropriate key or constraint rather than a note in an instruction manual.

## Self-checks with answers
1. Can two foreign-key values be equal?
Answer: Yes; many child rows can refer to one parent. Uniqueness depends on additional constraints.
2. Why is a course title a poor primary key?
Answer: Titles may repeat or change; use an identifier consistent with the actual uniqueness rule.
3. Does an index make a table third normal form?
Answer: No; indexing concerns access performance, normalisation concerns dependencies and anomalies.

## Common mistakes
State functional dependencies rather than guessing from a few sample rows. Keep relationships and constraints consistent with the scenario. A foreign key does not mean a field must contain a unique value in its own table.
`), lesson('sql-workshop', 'Create, query and safely maintain two related tables', `
## Learning outcomes
Read and write the syllabus SQL subset: definition, constraints, selection, joining, ordering, grouping, aggregates and maintenance. Predict a query's result before executing it. Examples use conventional SQL; exact date, Boolean and alteration syntax can differ between database products.

## Define structure before adding data
DDL defines or changes the schema: CREATE DATABASE creates a database where supported, CREATE TABLE declares a relation and ALTER TABLE changes its definition. DML reads and changes stored rows. Choose data types for meaning: INTEGER for whole counts, REAL for approximate real quantities, CHARACTER for fixed-length character data, VARCHAR(n) for bounded varying text, BOOLEAN for truth values, DATE and TIME for temporal values. A telephone number or a code with leading zeros is normally text, not an integer to calculate with. Money may require a product-specific exact decimal type rather than floating approximation; do not silently assume REAL is exact currency.
` + code("sql", "CREATE DATABASE School;\nCREATE TABLE Student (\n StudentID INTEGER PRIMARY KEY,\n StudentName VARCHAR(60),\n Active BOOLEAN\n);\nCREATE TABLE Attempt (\n AttemptID INTEGER PRIMARY KEY,\n StudentID INTEGER,\n Mark INTEGER,\n FOREIGN KEY (StudentID) REFERENCES Student(StudentID)\n);\nALTER TABLE Student ADD Joined DATE;") + `
The foreign key relates each attempt to an existing student, unless null is allowed and used. The primary key identifies attempts independently; StudentID alone would forbid several attempts by the same learner. A table-definition tool ultimately sends equivalent definition commands to the DBMS. Altering a live structure requires checking existing data and dependants, not merely knowing the syntax.

## Worked example 1: follow the rows through a join
Assume Student rows(1, Amina, true),(2, Bek, true),(3, Chen, false) and Attempt rows(101,1,70),(102,1,80),(103,2,50). An INNER JOIN matches each attempt with its owning student's row. Amina appears twice because she has two attempts. Chen has no attempt and therefore no result in this inner join. A join does not automatically collapse duplicates or invent a zero mark for a missing row.
` + code("sql", "SELECT Student.StudentName, Attempt.Mark\nFROM Student INNER JOIN Attempt\nON Student.StudentID = Attempt.StudentID\nWHERE Attempt.Mark >= 60\nORDER BY Attempt.Mark DESC;") + `
The result is(Amina,80), then(Amina,70). WHERE filters individual joined rows before grouping. ORDER BY changes presentation order, not the stored physical order. Use ASC or DESC explicitly when clarity matters. An unqualified shared column name can be ambiguous, so use the table name or an alias.
` + flow("A joined query result", [["Join", "Match Student and Attempt using StudentID"], ["Filter", "Keep individual rows whose Mark is at least 60"], ["Order", "Sort surviving rows by descending Mark"], ["Project", "Return StudentName and Mark"]], "Amina has two qualifying attempts, so the result contains two Amina rows.") + `
## Worked example 2: aggregate without changing the meaning
` + code("sql", "SELECT StudentID, COUNT(*), SUM(Mark), AVG(Mark)\nFROM Attempt\nGROUP BY StudentID\nORDER BY StudentID;") + `
For StudentID 1 the count is 2, total 150 and mean 75. For StudentID 2 they are 1,50,50. A student with no Attempt rows is absent from this query, not represented with an average 0. COUNT(*) counts rows; COUNT(\`Mark\`) excludes null marks. SUM and AVG normally ignore nulls, so an unmarked attempt must not be silently treated as an earned zero unless the problem defines that rule. Selecting a non-aggregated \`StudentName\` while grouping only StudentID depends on DBMS functional-dependency handling; group selected non-aggregate fields explicitly when needed.

## Change data with a precise target
` + code("sql", "INSERT INTO Student (StudentID, StudentName, Active)\nVALUES (4, 'Dina', TRUE);\nUPDATE Attempt SET Mark = 55 WHERE AttemptID = 103;\nDELETE FROM Attempt WHERE AttemptID = 102;") + `
After these operations Student 4 exists without an attempt; attempt 103 has mark 55; attempt 102 is removed. UPDATE without WHERE changes every row; DELETE without WHERE removes every row from the table while leaving its definition. A safe workflow previews the intended row selection, uses a transaction where appropriate, applies the operation and checks affected rows. Application code should use parameterised values instead of concatenating untrusted text into SQL. A foreign key can prevent deletion of a parent still referenced by children unless a declared action changes that behaviour; do not assume automatic cascade.

## Self-checks with answers
1. Is ALTER TABLE DDL or DML?
Answer: DDL; it changes structure.
2. Why does Amina appear twice in the ungrouped join?
Answer: Two child records each match her student row.
3. What is AVG of marks 80, NULL,40 under ordinary aggregate semantics?
Answer:60, from the two non-null values; it is not 40.
4. Which clause limits UPDATE to one known attempt?
Answer: A WHERE predicate on its unique AttemptID, followed by an affected-row check.

## Common mistakes
Keep row filtering, grouping and sorting distinct. State which rows are absent from an inner join and which values are null. Do not call a query correct merely because it executes: compare its actual result with the intended question.
`)], [['Normalise Enrolment(StudentID, CourseID,\`StudentName\`,\`CourseTitle\`,Grade) under the stated dependencies.', 'Use Student(StudentID,\`StudentName\`), Course(CourseID,\`CourseTitle\`) and Enrolment(StudentID, CourseID, Grade). Names/titles depend on individual key parts; Grade depends on the whole pair. This removes partial dependencies without losing the many-to-many relationship.'], ['Student 1 has marks 40,70; Student 2 has 90. Predict groupedCOUNT, SUM, AVG.', 'Student 1:2,110,55. Student 2:1,90,90. Students without attempts do not appear when grouping the Attempt table alone.'], ['Write SQL selecting StudentID and \`Mark\` for marks at least 75, highest mark first.', 'SELECT StudentID, \`Mark\` FROM Attempt WHERE \`Mark\` >= 75 ORDER BY \`Mark\` DESC; This returns qualifying attempts, not necessarily one row per student.'], ['Why must a course tutor’s email usually move to a Tutor table when TutorID determines it?', 'Keeping the email on every Course repeats a non-key dependency and risks inconsistent updates. Course stores TutorID; Tutor stores its email. The design assumes one email per tutor in the model.'], ['Write an update setting attempt 101 to 72 without affecting other attempts.', 'UPDATE Attempt SET \`Mark\` = 72 WHERE AttemptID = 101; Preview the unique row and verify one affected record; without WHERE every attempt could be overwritten.']], [['Candidate key?', 'A minimal attribute set uniquely identifying a record.'], ['3NF?', 'After removing repeating/partial dependencies, remove relevant transitive non-key dependencies under the stated functional-dependency model.'], ['Referential integrity?', 'A non-null foreign-key reference must match an allowed referenced key.'], ['WHERE versus GROUP BY?', 'Filter individual rows versus form groups for aggregate calculations.']]);

const algorithms = unit(9, 'algorithm-design', 'Algorithm design and problem-solving', ['9.1 Computational thinking', '9.2 Algorithms'], [lesson('design-refinement', 'Turn a requirement into a precise algorithm', `
## Learning outcomes
Use abstraction, decomposition, identifier tables, stepwise refinement and logical conditions. Express the same algorithm in structured English, flowchart decisions and pseudocode, then dry-run it against a requirement.

## Decide which details matter
Abstraction represents the features relevant to a purpose while omitting irrelevant detail. A classroom-register model needs student identifiers and attendance statuses; it need not model the colour of the classroom walls. Omitting a required attendance date would be a faulty abstraction, because it prevents answering “who attended on Tuesday?”. The quality of the model depends on its intended questions. Decomposition breaks the problem into manageable subproblems such as read records, validate status, update totals and display a report. It supports separate reasoning and testing, but the interfaces must still agree.

An algorithm gives defined steps that transform permitted inputs into the required output. “Process the marks” is a task description, not an executable-level algorithm. State preconditions, such as the input being a finite list of marks 0–100, and outputs, such as the count meeting a threshold. Decide how invalid input and an empty list are handled rather than letting them emerge accidentally during coding.

## Worked example 1: refine a passing-count task
Requirement: accept five integer marks, each 0–100, and output the number at least 60. Structured English begins “initialise the pass count; repeat five times: obtain a valid mark, compare with 60 and increment if appropriate; output the count”. Refine “obtain a valid mark” into a loop that repeats until 0<=mark<=100 and the input is an integer in the chosen implementation. Validation failure does not consume one of the five accepted marks. This is a design choice made explicit in the requirement.

| Identifier | Type | Purpose |
| --- | --- | --- |
| \`PassCount\` | INTEGER | Number of accepted marks at least 60 |
| \`Accepted\` | INTEGER | Number of valid marks processed |
| \`Mark\` | INTEGER | Current supplied mark after type checking |
| \`PassLimit\` | INTEGER constant | Threshold 60 |

` + code("text", "PassCount ← 0\nAccepted ← 0\nWHILE Accepted < 5\n    INPUT Mark\n    IF Mark >= 0 AND Mark <= 100 THEN\n        Accepted ← Accepted + 1\n        IF Mark >= 60 THEN\n            PassCount ← PassCount + 1\n        ENDIF\n    ELSE\n        OUTPUT \"Enter a mark from 0 to 100\"\n    ENDIF\nENDWHILE\nOUTPUT PassCount") + `
This pseudocode assumes integer input is provided by INPUT; a real text-input implementation must additionally catch non-integer conversion errors. Naming that assumption prevents the algorithm from claiming to reject inputs it cannot parse. Sequence fixes the order of operations, selection chooses a branch and iteration repeats work. The nested IF is necessary because only valid marks should influence the pass count.
` + flow("Refinement of a mark counter", [["Initialise", "Set Accepted and PassCount to zero"], ["Validate", "Reject invalid input without consuming a valid-mark position"], ["Count", "Increment Accepted and conditionally PassCount"], ["Finish or repeat", "Stop after five valid marks; otherwise return to input"]], "A conventional flowchart uses decision diamonds and labelled branches; this figure summarises the same control logic.") + `
## Worked example 2: use a trace to expose a boundary
Try inputs 60,59,101,100,0,75. After 60:\`Accepted\` 1,\`PassCount\` 1. After 59:2,1. After invalid 101:still 2,1. After 100:3,2. After 0:4,2. After 75:5,3 and output 3. If the loop counted every attempted input, it would stop before 75 and output 2; the trace distinguishes the faulty algorithm from the requirement. A trace table should include tested conditions and outputs where relevant, not just final variables.

Convert the pseudocode into a full flowchart using a start terminator, process boxes for initialisation/updates, input/output parallelograms and decision diamonds for \`Accepted\` <5, validity and the threshold. The invalid branch returns to the loop without count changes. Conversely, read a supplied flowchart by following each labelled branch exactly; visual closeness of two boxes does not establish execution order.

Stepwise refinement can continue into modules. \`ReadValidMark\` returns a valid integer; IsPass accepts one mark and returns a Boolean; \`CountPasses\` controls repetition. This is useful when their behaviour and interfaces are stable, but trivial fragmentation can reduce clarity. Use an expression such as \`Mark\` >=0 AND \`Mark\` <=100 for an inclusive range; \`Mark\` <0 OR \`Mark\` >100 expresses invalidity. The negation of a conjunction requires changing both comparisons and AND to OR, not merely adding NOT to the first comparison.

## Self-checks with answers
1. Is “ignore every field except student name” always a good abstraction?
Answer: No; student identifiers or dates may be essential for the actual task.
2. A threshold is inclusive at 60. Does 59.999 pass?
Answer: No in a real-number model; in this task only integers are permitted.
3. What ends the validation loop?
Answer: An input satisfying the declared rule. If input ends first, a real application also needs a defined cancellation/end-of-input path.

## Common mistakes
Use assignment and comparison distinctly, initialise accumulators and counters, and test exact boundaries. Decomposition describes subproblem organisation; abstraction describes which details the model retains. Neither substitutes for checking the finished algorithm against expected outputs.
`)], [['Trace valid-input counting for −1,60,61,59,100,0 when five valid marks are required.', '−1 is rejected. \`Accepted\` marks 60,61,59,100,0 produce pass counts 1,2,2,3,3, so output 3. An algorithm that consumes the invalid attempt would stop early and fail the requirement.'], ['Negate \`Mark\` >=0 AND \`Mark\` <=100.', '\`Mark\` <0 OR \`Mark\` >100. A value is outside the inclusive interval when it lies below its lower bound or above its upper bound.'], ['Give an abstraction and a decomposition for a library loan system.', 'An abstraction retains memberID, itemID, loan date and due date while omitting irrelevant decorative details. A decomposition separates validate member, check availability, create loan and produce receipt, with explicit inputs and outputs between modules.'], ['Explain how to turn a trace table into a useful test.', 'Choose inputs with a reason, calculate expected changes and outputs independently, execute the algorithm step by step and compare each state. Include invalid and boundary values so incorrect branch or loop conditions are exposed.']], [['Sequence, selection, iteration?', 'Ordered statements, conditional alternatives, repeated statements.'], ['Stepwise refinement?', 'Expand a broad task into increasingly precise steps until each can be implemented.'], ['Identifier table?', 'Names, types and purposes of values used by the algorithm.'], ['Abstraction?', 'Retain details needed for the model’s purpose while omitting irrelevant ones.']]);

const dataTypes = unit(10, 'data-types-structures', 'Data types and structures', ['10.1Data types and records', '10.2 Arrays', '10.3 Files', '10.4 Introduction to ADTs'], [lesson('records-arrays-files', 'Store records, traverse arrays and keep text files', `
## Learning outcomes
Select suitable scalar and record types, declare and process 1D/2D arrays, implement linear search and bubble sort, and read/write text files. Keep index bounds and end-of-file behaviour explicit.

## A type defines valid values and operations
INTEGER represents whole numbers, REAL supports fractional quantities, CHAR one character, STRING a sequence of characters, BOOLEAN true/false and DATE a calendar date in the declared model. A FILE value/handle represents an opened external resource. A studentID such as 007 is normally a string because leading zeros matter and arithmetic is inappropriate. A record collects related fields of different types under one identifier; an array stores a sequence or grid of elements of the declared type. “Record” and “row” can be similar conceptual groupings, but do not assume an in-memory record automatically persists to a database.
` + code("text", "TYPE StudentRecord\n    DECLARE StudentID : STRING\n    DECLARE Name : STRING\n    DECLARE Mark : INTEGER\nENDTYPE\nDECLARE Learner : StudentRecord\nLearner.StudentID ← \"007\"\nLearner.Name ← \"Aya\"\nLearner.Mark ← 72") + `
This groups one learner's heterogeneous values. An array of \`StudentRecord\` can group many learners while preserving each field's meaning. A record declaration establishes structure; assignment changes a particular instance's field. Choosing a REAL for every value loses semantic constraints even if the language permits it.

## Worked example 1: bounded arrays and searching
Declare Scores:ARRAY[1:4]OF INTEGER with values[12,7,19,7]. Lower bound 1 and upper bound 4 mean four elements, not five. A linear search compares the target with each element until found or exhausted. To find the first 7, start index 1, compare 12, advance to 2, compare 7 and return 2. To find absent 9, examine all four and return a clearly documented sentinel such as−1. Do not access Scores[5] while discovering absence.
` + code("text", "FoundIndex ← -1\nIndex ← 1\nWHILE Index <= 4 AND FoundIndex = -1\n    IF Scores[Index] = Target THEN\n        FoundIndex ← Index\n    ENDIF\n    Index ← Index + 1\nENDWHILE\nOUTPUT FoundIndex") + `
A 2D array Marks[1:3,1:2] holds three learners and two tests, six cells. Nested loops traverse rows and columns. A row total must reset to 0 at the start of each new row, otherwise later totals include earlier learners. For rows[10,20],[15,25],[30,40], the totals are 30,40,70 and the whole-grid total 140. Declare what each dimension means and do not switch row and column bounds accidentally.

## Worked example 2: a bubble-sort pass
Ascending bubble sort compares adjacent items and swaps them when left>right. Starting[12,7,19,7], the first comparison yields[7,12,19,7], the second leaves it unchanged, the third yields[7,12,7,19]. The largest item is now at the final position. Next pass need only examine the unsorted prefix. Repeating until a pass makes no swaps or until all required passes complete produces[7,7,12,19]. Use a temporary variable to avoid overwriting a value before moving it. Equal values need not be swapped, preserving their relative order in this implementation.

| First pass comparison | Array afterwards |
| --- | --- |
| positions 1,2 |7,12,19,7 |
| positions 2,3 |7,12,19,7 |
| positions 3,4 |7,12,7,19 |

## Text files survive the process
A variable in working memory normally disappears when the process exits. A file stores data persistently and enables another run/program to read it. Open in READ mode to consume existing content, WRITE to create/replace content, or APPEND to add at the end without discarding prior lines. Check the product's precise behaviour for missing paths and permissions. Always close a handle or use a construct that closes it reliably.
` + flow("Text file processing", [["Open", "Choose READ, WRITE or APPEND deliberately"], ["Process", "Read or write each record under its declared format"], ["Finish", "Close the file and handle expected failures"]], "EOF is a file-state condition, not a synonym for an empty line.") + code('text', `OPENFILE "marks.txt" FOR READ
WHILE NOT EOF("marks.txt")
    READFILE "marks.txt", Line
    OUTPUT Line
ENDWHILE
CLOSEFILE "marks.txt"`) + `
In a program that expects marks, parse and validate each line before adding it. A malformed row should produce the defined error/reporting behaviour rather than silently becoming 0. File syntax is not a substitute for a data format: decide whether one record spans one line, what separates fields and how embedded separators are escaped. Later Chapter 20 develops file-processing exceptions and direct-access records.

## Self-checks with answers
1. How many cells in ARRAY[0:3,1:5]?
Answer:4×5=20.
2. Why reset a row total inside the outer loop?
Answer: Each learner starts a separate subtotal.
3. Does a blank line necessarily mean EOF?
Answer: No; test the file state using its defined mechanism.

## Common mistakes
Do not confuse the number of elements with the upper bound, replace a file when append is intended, or assume every line is valid numeric input. Trace arrays after each swap rather than only writing the sorted answer.
`), lesson('adt-models', 'Use stacks, queues and linked lists without mixing their rules', `
## Learning outcomes
Describe an ADT as data plus permitted operations, choose stack/queue/linked-list behaviour and trace additions, edits and removals using array-backed representations. Implementation details should preserve the abstract rules even when storage changes.

## The interface is the promise
An abstract data type specifies values and operations without requiring a particular storage layout. A stack offers last-in-first-out insertion/removal: push adds at the top and pop removes the most recently pushed remaining item. A queue offers first-in-first-out behaviour: enqueue adds at the rear and dequeue removes the oldest remaining item. A linked list represents a sequence through links between nodes; logical neighbours need not occupy adjacent memory positions. Choosing an ADT describes what operations mean; selecting an array is an implementation decision.

An undo history naturally uses a stack because the most recent action is undone first. A print-job queue normally serves the earliest waiting job before later ones. A linked list is useful when inserting/removing known positions without moving every later stored element, but following links to find a position can take time. Do not claim linked-list access by position is automatically constant time; locating that node still requires traversal unless another reference is available.

## Worked example 1: array-backed stack
For Stack[0:3], let Top=−1 mean empty. PushA first checks Top<3, increments Top to 0 and stores A. PushB makes Top 1 and stores B. Pop first checks Top>=0, returns B and decrements Top to 0. The old B may remain in the physical array, but it is outside the live stack. The abstract stack now contains only A. Popping again returns A and sets Top−1. Another pop must report underflow rather than reading Stack[−1]. A push into a full array must report overflow or follow a documented growth policy.

| Operation | Top | Live stack bottom→top | Returned |
| --- | --- | --- | --- |
| initial |−1| empty |—|
| push A |0| A |—|
| push B |1| A, B |—|
| pop |0| A |B|
| push C |1| A, C |—|

Editing the top A to Z after the first pop changes the current item but not the LIFO rule. Searching for an old value in unused cells would confuse stale storage with live data. Implementations should use the logical bounds, not scan every allocated cell and assume its contents belong to the ADT.

## Worked example 2: queue positions and wraparound
For an array capacity 4, let Front point to the next removal position, Rear point to the next insertion position and Count distinguish empty/full. Initially Front=Rear=Count=0. Enqueue A stores at 0, advances Rear to 1 and Count to 1. Enqueue B and C leave Front 0, Rear 3, Count 3. Dequeue returns A, advances Front 1 and Count 2. Enqueue D uses slot 3, then Rear wraps to 0; enqueue E uses freed slot 0, giving Count 4 and a full queue whose logical order is B, C, D, E. Front and Rear can be equal in both an empty and full state, so Count is essential for this particular convention.
` + flow("A circular queue", [["Enqueue", "Store at Rear after checking Count is below capacity"], ["Advance rear", "Wrap Rear modulo capacity and increment Count"], ["Dequeue", "Read Front after checking Count is positive"], ["Advance front", "Wrap Front modulo capacity and decrement Count"]], "Physical order can differ from FIFO order after wraparound.") + `
## Follow links instead of physical positions
An array-backed linked list can use parallel Data[] and Next[] arrays plus Head. Suppose Head=2, Data[2]=A, Next[2]=0, Data[0]=C, Next[0]=−1. Logical order is A, C even though position 0 comes before 2 physically. To insert B between them using free node 1, store Data[1]=B and Next[1]=0, then change Next[2]=1. To delete B, change Next[2]back to 0 and return node 1 to a free-list representation. Update the predecessor link; erasing Data[1]alone would leave a broken live chain. To edit C, follow the links until its node is found, then change that node's data without changing links unnecessarily.

AS work requires understanding and using these structures; full insertion/deletion pseudocode is developed in Chapter 19. A fixed array imposes a capacity, but the ADT itself does not require that particular limit. An implementation can use dynamically allocated nodes instead, with allocation overhead and memory-failure handling. These are trade-offs to explain when comparing representations.

## Self-checks with answers
1. PushA, push B, pop, push C, pop: what is returned?
Answer:BthenC;Aremains.
2. Enqueue A, enqueue B, dequeue, enqueue C, dequeue: what is returned?
Answer:AthenB;Cremains.
3. Does changing Head after deleting the first node lose the rest?
Answer: It does if set incorrectly; set Head to the deleted node's successor, preserving the chain.

## Common mistakes
State pointer conventions before tracing. Do not confuse physical array order with linked order, overflow with underflow, or deleting a value with unlinking its node. Every operation must preserve the representation's invariants.
`)], [['Find first occurrence of 7 in[12,7,19,7] using a 1-based linear search.', 'Compare index 1(12), then index 2(7), return 2 and stop. Finding all occurrences would require a different contract and return 2 and 4.'], ['Give the first ascending bubble-sort pass for[8,3,5,1].', '[3,8,5,1] then[3,5,8,1] then[3,5,1,8]. The largest item reaches the end; the list is not fully sorted after this pass.'], ['In a capacity 4 circular queue with Front 1, Rear 0, Count 3, enqueueX then dequeue. Which slots are used?', 'Enqueue writes slot 0, sets Rear 1 and Count 4. Dequeue reads slot 1, sets Front 2 and Count 3. Equal Front/Rear after enqueue indicates full under this Count convention.'], ['A linked list Head 3 has Next[3]=1 and Next[1]=−1. How do you remove its first node?', 'Save node 3, set Head=Next[3]=1, then return node 3 to the free pool. The remaining logical list begins at 1; clearing Data[3]alone does not update Head.']], [['Record?', 'Related named fields, potentially of different types, under one identifier.'], ['Stack rule?', 'Last in, first out.'], ['Queue rule?', 'First in, first out.'], ['Linked list traversal?', 'Start at Head and repeatedly follow each node’s next reference until the terminator.']]);

const programming = unit(11, 'programming', 'Programming', ['11.1 Programming basics', '11.2 Constructs', '11.3 Structured programming'], [lesson('structured-code', 'Write structured programs with clear interfaces', `
## Learning outcomes
Declare and initialise values, build arithmetic/logical expressions, choose selection/iteration constructs and write procedures/functions with value/reference parameters. Use the definitions supplied for string functions and library routines; names and index conventions differ between languages.

## Declare meaning before changing state
A constant has a fixed declared value, such as \`PassLimit\` =60. A variable holds a value that may change. Declaration establishes its identifier and type; initialisation supplies its starting value; assignment replaces its value with the evaluated right-hand expression. Total ← Total+\`Mark\` uses the old Total to compute the new one. It is not an equation asserting both values are simultaneously equal. Arithmetic precedence can change an expression's meaning: (A+B)/2 averages two values, whereas A+B/2 adds A to half B.

DIV and MOD usually mean integer quotient and remainder in the supplied pseudocode model. With non-negative integers 17 DIV 5=3 and 17 MOD 5=2. Real division 17/5=3.4. Check conventions for negative operands rather than extending an unstated rule. Boolean AND, OR, NOT combine conditions; use brackets to show intended grouping. INPUT obtains a value, OUTPUT displays it, and neither should hide a required validation step.

## Choose a construct for the known condition
IF/ELSE chooses between conditions; nested IF s express dependent decisions. CASE selects an alternative from a discrete value and should include an appropriate default branch. A count-controlled FOR loop suits a known number/range of iterations. A pre-condition WHILE may execute zero times; a post-condition REPEAT…UNTIL executes its body at least once. With UNTIL, repetition stops when the condition becomes true; with WHILE it continues while true. Confusing these semantics can create infinite loops or reject valid input.

## Worked example 1: a validation and summary program
The following routine accepts exactly three valid marks 0–100 and outputs their mean. The repeated input is appropriate because at least one input attempt is needed. A real text interface must also handle conversion errors; the pseudocode assumes an integer input.
` + code("text", "Total ← 0\nFOR Count ← 1 TO 3\n    REPEAT\n        INPUT Mark\n    UNTIL Mark >= 0 AND Mark <= 100\n    Total ← Total + Mark\nNEXT Count\nOUTPUT Total / 3") + `
Inputs 20,−1,40,60 yield accepted values 20,40,60 and total 120, mean 40. The invalid−1 does not add to Total and does not consume a loop position. A WHILE loop with its condition tested against an uninitialised \`Mark\` would be incorrect. For an input list whose length is unknown, use a pre-condition/end-of-input loop instead of assuming a fixed 3.
` + flow("Accept exactly three valid marks", [["Initialise", "Set Total to zero"], ["Repeat input", "Obtain a mark until the stated validity rule holds"], ["Accumulate", "Add one accepted mark to Total"], ["Report", "After three valid marks, output Total divided by three"]], "Invalid input does not consume one of the three accepted positions.") + `
## Procedures, functions and parameters
A procedure performs a task, for example \`DisplayReport\` (Name,\`Mark\`). A function returns a value usable in an expression, for example Mean(Total, Count). Its header specifies name, parameters and return type. A parameter is a local name in the definition; an argument is the actual value/reference supplied at a call. The interface describes the contract between caller and routine. Local variables limit accidental interference; an unexplained global variable makes the contract harder to understand.
` + code("text", "PROCEDURE AddBonus(BYREF Mark : INTEGER, BYVAL Bonus : INTEGER)\n    Mark ← Mark + Bonus\nENDPROCEDURE\nDECLARE Score : INTEGER\nScore ← 70\nCALL AddBonus(Score, 5)") + `
## Worked example 2: value versus reference
The call changes Score to 75 because \`Mark\` refers to the caller's variable. Bonus is passed by value; changing that local parameter would not replace the caller's integer argument. With both parameters passed by value, changing \`Mark\` would affect only the local copy, leaving Score 70. References can efficiently update large structures, but also create side effects and aliasing: two parameters may refer to the same object. State which outputs are returned and which arguments may be modified. A function with precondition Count>0 must either be called only under that condition or provide a documented zero-count response; dividing by zero is not an acceptable default.

For a supplied string routine LEFT(Text, N) returning the first N characters, LEFT("FOCUSED",5) returns"FOCUS". Do not assume a built-in routine with a similar name uses the same indexing or handles too-large N identically. Efficient pseudocode avoids repeating expensive work unnecessarily: calculate an invariant total once outside a loop and terminate a first-match search once found, while preserving required behaviour.

## Self-checks with answers
1. Which loop guarantees one attempt?
Answer: A post-condition loop, assuming its body is entered normally.
2. Does a function call belong in an expression?
Answer: Yes; its return value replaces the call under its contract.
3. Why is Totalinitialised outside the FOR loop?
Answer: Reinitialising inside would erase earlier marks.

## Common mistakes
Keep loop termination and validation conditions distinct. Use parameter types and side-effect contracts, not just routine names. Efficiency is useful only after the program implements the required behaviour correctly.
`)], [['Trace the mean routine for 0,100,50.', 'The total progresses 0,100,150 and real division gives 50. Zero is a valid mark and must not be confused with cancellation or end-of-input unless that convention was explicitly chosen.'], ['Select a loop for reading until EOF and another for asking at least once for a valid choice.', 'A pre-condition WHILE NOT EOF suits a file that may be empty. REPEAT…UNTIL suits an input prompt that must run at least once, with the condition true when the choice is valid.'], ['A BYVALparameterXis set to 99 inside a procedure called with Score=12. What is Scoreafterward?', 'For the scalar value-copy model it remains 12. The local copy changes. A BYREFparameter could modify the caller; compound mutable types may require language-specific reasoning.'], ['Explain a function’s parameter, argument and return value using Mean(150,2).', 'Total and Count are parameters in the function definition;150 and 2 are arguments in this call;75 is the returned real value that can replace the call in an expression.']], [['Pre-condition loop?', 'Test before the body; may execute zero times.'], ['Post-condition loop?', 'Test after the body; executes at least once.'], ['BYREF?', 'A parameter refers to caller-owned storage and can change its value.'], ['Function interface?', 'Name, parameter contracts and returned type/value behaviour.']]);

const development = unit(12, 'software-development', 'Software development', ['12.1Development life cycles', '12.2 Program design', '12.3 Testing and maintenance'], [lesson('develop-test-maintain', 'Develop, test and maintain a program from evidence', `
## Learning outcomes
Choose a lifecycle, use structure charts and state-transition diagrams, classify faults, select test methods/data and explain maintenance. A working demonstration with one input is evidence for one case, not proof that a system meets all requirements.

## Lifecycle choices express trade-offs
Analysis establishes the problem, users, constraints and testable requirements. Design chooses data structures, interfaces, algorithms and overall organisation. Coding implements the design. Testing compares observed behaviour with independent expected results. Maintenance corrects or adapts the delivered system and can add improvements. Documentation supports users and future developers throughout, rather than being postponed until the original author leaves.

Waterfall emphasises progressing through defined stages with reviewed outputs. It can suit stable, regulated requirements but makes late discoveries costly. Iterative development revisits the design through working increments, using feedback to refine requirements; it needs scope control and regression tests. Rapid application development emphasises rapid prototyping, user involvement and reusable tools/components, useful when interface requirements are uncertain but potentially risky if speed leads to weak architecture or incomplete documentation. None removes the need for careful testing. Choose based on requirement stability, user availability, risk and timescale rather than asserting one method is universally best.

## Worked example 1: express modules and state
For a quiz, a structure chart decomposes \`RunQuiz\` into \`LoadQuestions\`,\`AskQuestion\`,\`CalculateScore\` and DisplayReport. Arrows/annotations specify \`QuestionData\`,\`UserAnswer\` and Score parameters passed between modules; a repeated call to \`AskQuestion\` is marked as repetition in the chart's convention. A structure chart shows call organisation, not every chronological branch. Equivalent pseudocode calls \`LoadQuestions\`, loops through questions calling \`AskQuestion\`, then calls \`CalculateScore\` and DisplayReport with the declared outputs.

A state-transition diagram models permitted states and events. A quiz can be Ready,\`InProgress\`,Submitted. Start moves Ready→\`InProgress\`; Submit sends InProgress→Submitted; a second Submit in Submitted must not create another attempt. A transition can have a guard, such as “all required responses present”. Describe invalid events too: editing after submission may be rejected. Do not confuse an event with a state or a state diagram with a module hierarchy.
` + flow("Quiz state transitions", [["Ready", "Start begins a new attempt"], ["InProgress", "Responses may be edited; Submit requires all required responses"], ["Submitted", "The saved submission is final under this contract"]], "A second Submit in Submitted is rejected; this is a state model, not a module hierarchy.") + `
## Fault categories guide investigation
A syntax error violates language grammar, such as a missing required delimiter. A run-time error occurs during execution, such as opening a missing file without handling it or dividing by zero. A logic error executes but produces behaviour that fails the requirement, such as excluding a mark exactly 60 from an inclusive threshold. A language may catch some issues before run time that another catches later; classify the concrete behaviour rather than memorising an example without context.

| Method | Evidence it seeks |
| --- | --- |
| Dry run | Manually trace state and output for chosen inputs |
| Walkthrough | Review logic/design with others using scenarios |
| White-box | Exercise internal branches/paths and boundary logic |
| Black-box | Compare external behaviour with specified requirements |
| Integration | Check real module interfaces together |
| Stub testing | Replace an unfinished dependency with a controlled stand-in |
| Alpha | Controlled in-house testing before wider release |
| Beta | Feedback from selected external users in realistic conditions |
| Acceptance | Confirm agreed user/business acceptance criteria |

## Worked example 2: a useful test table
A ticket routine permits integer ages 12 through 18 inclusive. Normal data 15 should be accepted. Boundary data 12 and 18 should be accepted; just-outside 11 and 19 should be rejected. Erroneous data"twelve"must produce a controlled validation response rather than a crash. An empty input is a separate presence case. Record expected output before execution, actual output after it, and pass/fail with evidence. “It worked” without expected behaviour is not a reproducible test.

If a condition uses Age>12 instead of>=12, the 12 case exposes it. Correcting that condition requires rerunning relevant cases and regression checks for other rules. A stub that always returns “payment successful” can test an interface path but cannot establish that real payments work. Similarly, a mocked file service cannot verify actual file permissions. Distinguish isolated and integrated evidence when reporting readiness.

Corrective maintenance fixes defects. Adaptive maintenance responds to an external change, such as a new operating-system API. Perfective maintenance improves performance or usability; preventive maintenance restructures code or dependencies to reduce future failure risk. A change can have more than one motivation, but explain the primary reason in the scenario. Preserve compatible interfaces or plan migrations so improvements do not silently lose users' records.

## Self-checks with answers
1. Is a screenshot of a successful form sufficient acceptance evidence?
Answer: Only for the visible case; requirements may also cover persistence, permissions and failure handling.
2. Which test catches two modules disagreeing about units?
Answer: An integration test exercising the actual interface, supported by unit contracts.
3. A new tax rule changes calculations. What maintenance?
Answer: Adaptive to changed external requirements, with new expected results and regression tests.

## Common mistakes
Keep independently calculated expected results, test both sides of boundaries and verify saved state when persistence is required. A lifecycle is a way to organise learning and delivery, not permission to postpone security or usability until the end.
`)], [['An age check accepts 12 through 18. Propose normal, boundary and erroneous data with expected outcomes.', '15 accept;12 and 18 accept;11 and 19 reject;non-integer text and blank reject with a clear controlled response. Each expected result is decided before execution.'], ['A program reads two modules’ “duration” values, one seconds and one milliseconds. Which checks matter?', 'A clear unit contract and integration test using real exchanged values expose the mismatch. Isolated tests can both pass while each module assumes its own units.'], ['Choose a lifecycle when users cannot yet describe a suitable study interface.', 'An iterative/prototyping approach can gather feedback from working increments. Keep scope, architecture and regression checks controlled; speed alone is not evidence of a sound design.'], ['Distinguish an updated-device-driver fix from correcting a wrong total formula.', 'Adapting to a changed device/OS interface is adaptive maintenance. Correcting an existing formula defect is corrective maintenance; both need relevant verification.']], [['Structure chart?', 'Hierarchy of modules/calls and the data/control passed through their interfaces.'], ['State-transition diagram?', 'States and permitted event/guard-driven transitions.'], ['Regression test?', 'Check that a change has not broken previously required behaviour.'], ['Logic error?', 'Execution is possible but the behaviour does not meet the intended rule.']]);

const furtherRepresentation = unit(13, 'further-data-representation', 'Further data representation', ['13.1 User-defined types', '13.2 File organisation and access', '13.3 Floating-point representation'], [lesson('types-file-organisation', 'Design types and choose file organisation', `
## Learning outcomes
Define enumerated, pointer, set, record and class/object types; select serial, sequential and random file organisation; apply hashing with a declared collision policy. Connect the representation to the operations required by the application.

## A user-defined type captures a domain
Built-in types are sometimes too general. A status stored as an arbitrary string can accidentally become "complete", "Completed" or a spelling error. An enumerated type names a finite set of permitted values such as Pending, Approved, Rejected. It improves clarity and lets the language check membership where supported. A pointer value refers to a location/object, with a null/NIL value representing no referent. Dereferencing follows the reference to access the stored data; it must not be attempted for NIL or a discarded referent.

A set contains distinct members with operations such as membership, union, intersection and difference; it does not inherently preserve insertion order or duplicates. A record groups named fields of potentially different types. A class defines state and behaviour; an object is an instance with its own state. Sets, records and classes are composite structures, whereas enumerations and pointers are non-composite user-defined types in this syllabus classification. The choice should prevent invalid states and make required operations clear.
` + code("text", "TYPE ReviewStatus = (Pending, Approved, Rejected)\nTYPE ApplicationRecord\n    DECLARE CandidateID : STRING\n    DECLARE Status : ReviewStatus\nENDTYPE\nTYPE ApplicationPointer = ^ApplicationRecord\nDECLARE Current : ApplicationPointer\nCurrent ← NIL") + `
The exact notation for pointer allocation and sets is language-dependent; describe it before tracing code. A pointer's numeric representation is not the data it references. Two pointers can reference the same object, so editing through one can change what the other observes. Copying a record and copying a pointer can therefore have different consequences.

## Worked example 1: choose a representation
A student can choose several distinct interests from a fixed catalogue. A set of subject identifiers naturally avoids duplicates and supports matching intersections. Their application contains \`CandidateID\`,Date, Status and Essay, so use a record or an object with appropriate fields. \`ReviewStatus\` should be an enumeration because the permitted workflow statuses are known. A linked chain of applications needs pointer/reference fields; an ordinary integer count cannot safely replace a node reference without an explicitly defined index-based representation. State who owns allocated nodes and how invalid references are avoided.

## Organisation is different from access
A serial file stores records in arrival order without sorting by a key. Appending is simple, but finding an arbitrary record may require scanning. A sequentially organised file stores records ordered by a key, useful for ordered reporting and merge-style processing; inserting in order may require rewriting or managing overflow regions. A random/direct file uses a key to determine a storage location, often through hashing, which can make individual lookups efficient. File organisation describes arrangement; access describes how records are reached. Serial and sequential files can be read sequentially, and suitable indexed/direct mechanisms can provide direct access to ordered records.

| Workload | Appropriate starting choice | Cost to acknowledge |
| --- | --- | --- |
| Append-only event log read chronologically | Serial | Arbitrary identifier search may scan many records |
| Monthly report sorted by account number | Sequential by account key | Maintaining order during updates |
| Frequent lookup of one fixed-length account record | Random/direct with hashing or index | Collisions, capacity and record-layout management |

## Worked example 2: hash and resolve collisions
Declare a table of 11 slots, hash h(key)=key MOD 11, and linear probing by increasing slot with wraparound. Insert 22 at 0. Insert 35 at 2. Insert 46 also hashes to 2, which is occupied, so it probes 3 and uses it. To search 46, start at 2, compare 35, then examine 3 and find 46. To search 57, start at 2 and continue until a never-used empty slot or a complete cycle proves absence. Do not stop merely because the first occupant has the wrong key.
` + flow("A direct-file lookup", [["Hash", "Compute the initial location from the record key"], ["Inspect", "Compare the key stored at that location"], ["Resolve", "Follow the declared collision policy"], ["Return or stop", "Return a matching record or a justified not-found result"]], "Insertion and lookup must follow the same collision sequence.") + `
Deletion in an open-addressed hash structure needs a tombstone or a suitable reorganisation. If 35 is simply turned into a never-used empty slot, a search for 46 may stop early and miss the live record at 3. A tombstone marks that probing must continue while allowing later reuse. Different hash functions, such as folding digit groups or mid-square extraction, are valid when their rules are declared; evaluate distribution rather than assuming any arithmetic formula avoids collisions. For fixed-length direct records, a byte offset may be recordIndex×recordLength plus a header offset. Variable-length encodings require an index/layout strategy; multiplying a record number by an unstated character count is not enough.

## Self-checks with answers
1. Why use a set for selected tags?
Answer: Membership and uniqueness match the requirement; order is not promised.
2. With h(k)=k MOD 7, where do 10 and 17 start?
Answer: Both at 3; a collision policy is required.
3. Can an arrival-ordered serial file be assumed suitable for binary search?
Answer: No; binary search requires ordering by the searched key and suitable access.

## Common mistakes
Distinguish keys from addresses, null references from zero-valued data, and organisation from access. Hashing is not encryption. A supposedly direct lookup still needs key comparison and explicit collision handling.
`), lesson('floating-point', 'Represent, normalise and calculate with binary floating point', `
## Learning outcomes
Decode and encode signed binary mantissas and exponents, normalise values and explain precision, range, rounding, overflow and underflow. This lesson declares an educational format, not IEEE 754: an eight-bit two's-complement fractional mantissa with the binary point immediately after its sign bit, and a four-bit two's-complement integer exponent. Value = mantissa×2^exponent.

## Fix the format before interpreting bits
Mantissa bits have weights−1,1/2,1/4,1/8,1/16,1/32,1/64,1/128. Exponent bits have weights−8,4,2,1. An all-positive mantissa 01010000 is 0.5+0.125=0.625. Exponent 0011 is 3, so the complete value is 0.625×8=5. For a negative mantissa, use its negative sign weight rather than reading the rest as a sign-and-magnitude number. Mantissa 10110000 means−1+0.25+0.125=−0.625; with exponent 3 it represents−5.
` + bits("Signed floating-point fields", [["Mantissa for +0.625", "01010000"], ["Exponent for +3", "0011"], ["Mantissa for -0.625", "10110000"]], "The mantissa binary point follows its sign bit; the exponent is a signed integer.") + `
More mantissa bits generally improve precision by making representable significands closer together. More exponent bits extend the scale/range but leave fewer precision bits if total word length is fixed. A large range is not the same as accurate representation of every value. The gap between adjacent representable values increases with exponent in this format.

## Worked example 1: encode and normalise
To encode 6.5, write binary 110.1, then move the point to obtain 0.1101×2^3. The mantissa is 01101000 and exponent 0011. Check 0.5+0.25+0.0625=0.8125;0.8125×8=6.5. Negative 6.5 uses the two's-complement negation of 01101000:10011000. Decode it as−1+0.125+0.0625=−0.8125; multiplying by 8 gives−6.5.

For nonzero normalised values in this signed format, the first two mantissa bits differ:01 for positive,10 for negative. Leading redundant sign bits waste available precision. For example 00110000 with exponent 0010 represents 0.375×4=1.5 but is not normalised. Shift the mantissa left once to 01100000 and reduce the exponent to 0001, preserving 0.75×2=1.5. Moving the mantissa left without compensating the exponent doubles the value and is not normalisation. Zero needs a convention; it cannot have differing first two bits while remaining zero.

## Worked example 2: align exponents before addition
Represent 5 as 0.625×2^3 and 1.5 as 0.75×2^1. To add, rewrite 1.5 with exponent 3:0.1875×2^3. Add mantissas 0.625+0.1875=0.8125, yielding 0.8125×2^3=6.5. The resulting mantissa 01101000 is already normalised. Binary shifting used to align a smaller operand can discard low-order bits when the field is finite. Preserve guard information if the exercise specifies rounding; do not pretend finite storage keeps every exact intermediate digit.

For multiplication, multiply mantissas and add exponents, then normalise and round under the declared rules. This is a method explanation; exact bit-level implementation depends on the format. For example 0.5×2^2 times 0.75×2^1 is 0.375×2^3=3. Normalising gives 0.75×2^2. Every transformation must retain the same numerical value until a deliberate rounding step.

## Approximation is a property of the representation
Decimal 0.1 has a repeating binary fraction 0.000110011…because its reduced denominator contains a factor other than 2. Any finite binary mantissa must approximate it. Repeated arithmetic can accumulate or expose rounding error; comparing calculated real values for exact equality may therefore be unsuitable. An appropriate tolerance must reflect the task, not an arbitrary constant applied everywhere. Truncation discards bits; rounding chooses a neighbouring representable value under a stated rule. They are not always equivalent.

With a four-bit signed exponent, representable exponent values are−8 through 7. A required normalised exponent greater than 7 overflows this format; a sufficiently tiny nonzero result needing an exponent below−8 underflows when no subnormal convention is provided. Overflow concerns magnitude beyond the large end, underflow the small nonzero end; negative numbers can overflow too. Do not call a value underflow merely because it is less than zero. A different floating-point format may reserve encodings or support subnormals, infinities and special values; none should be assumed for this declared format.

## Self-checks with answers
1. Decode 01000000,0010.
Answer:0.5×4=2.
2. Decode 11000000,0001.
Answer:(−1+0.5)×2=−1; the mantissa is not normalised because it begins 11.
3. Normalise 00100000 with exponent 0011.
Answer:01000000 with 0010; both represent 2.
4. Why can adding a tiny value to a large one leave the stored result unchanged?
Answer: Exponent alignment can move the smaller contribution below retained mantissa precision.

## Common mistakes
Declare field widths and point position, decode each field separately, and verify by denary calculation. Never use an integer mantissa weight table for a fractional mantissa or change the exponent sign convention mid-example.
`)], [['Encode 3.25 in the declared eight-bit fractional mantissa/four-bit signed exponent format.', '3.25=0.8125×2^2, so mantissa 01101000 and exponent 0010. Decode 0.5+0.25+0.0625=0.8125, then multiply by 4 to check 3.25.'], ['Normalise mantissa 00110000 with exponent 0010 and explain why the value is unchanged.', 'Shift to 01100000 and reduce exponent to 0001. The original 0.375×4 and new 0.75×2 both equal 1.5.'], ['Hash 22,35,46 into 11 slots using MOD 11 and linear probing.', '22 uses 0;35 uses 2;46 collides at 2 and uses 3. Searching 46 must continue from 2 to 3 rather than stopping at 35.'], ['Explain why directly deleting a probed hash record can break later searches.', 'A later collided key may be stored beyond that slot. Turning it into a never-used empty slot can terminate search prematurely; use a tombstone or correctly reorganise the cluster.']], [['Normalised signed mantissa?', 'For nonzero values in the declared two’s-complement fractional format, the first two bits differ.'], ['Mantissa versus exponent bits?', 'Mantissa mainly determines precision; exponent mainly determines scale/range.'], ['Serial versus sequential file?', 'Arrival order versus order by a specified key.'], ['Pointer?', 'A reference to a location/object, distinct from the data stored there.']]);

const protocols = unit(14, 'communication-technologies', 'Communication and internet technologies', ['14.1 Protocols and TCP/IP layers', '14.2 Circuit and packet switching'], [lesson('protocols-switching', 'Follow layered communication and compare switching', `
## Learning outcomes
Explain why protocols are needed, describe the four TCP/IP layers, choose application protocols and compare circuit and packet switching. Track how encapsulation separates responsibilities without claiming a packet always takes a fixed route.

## Agree more than the connector
A protocol defines rules such as message structure, addressing, timing, ordering and error handling. Two devices sharing a cable cannot communicate usefully if they interpret the same bit sequence differently. Layering gives each part a defined service and interface. An application can request reliable delivery without implementing every physical signalling detail. Implementations can replace a lower-layer technology while preserving compatible higher-layer services, although overhead, performance and cross-layer dependencies remain.

| TCP/IP layer | Principal responsibility | Example |
| --- | --- | --- |
| Application | Define the meaning and exchange of application messages | HTTP page request or SMTP mail transfer |
| Transport | End-to-end process communication, ports and delivery behaviour | TCP reliable ordered byte stream; UDP datagrams |
| Internet | Address and forward packets between networks | IP source/destination addresses and routing |
| Link | Transfer frames over a particular local link | Ethernet or Wi-Fi framing and access |

TCP establishes state, sequences data and acknowledges/retransmits when appropriate, presenting an ordered byte stream to the application. IP provides packet addressing and routing but does not by itself guarantee delivery or order. A link can detect a frame error without guaranteeing that an entire remote file arrives correctly. A port helps identify the receiving application/service at a host; it is not the same as a physical Ethernet socket. Avoid attributing every function to “the internet”.

## Worked example 1: a message crosses layers
A browser creates an HTTP request. Transport processing associates it with a connection and ports and divides the stream as necessary. The internet layer supplies addressing in packets. The local link encapsulates the packet in a frame for the next hop. A router removes/replaces link framing for the next network while forwarding according to IP information. At the destination the layers interpret/remove their corresponding headers and deliver the request to the application. Encryption can wrap application traffic using TLS; the simple diagram describes responsibilities, not a mandatory literal one-message/one-packet mapping.
` + flow("TCP/IP encapsulation", [["Application", "HTTP supplies request/response semantics"], ["Transport", "TCP supplies ports and an ordered reliable byte stream"], ["Internet", "IP supplies packet addresses and routing"], ["Link", "A frame carries the packet over the current link"]], "Routers replace link framing for the next link; layer responsibilities are distinct.") + `
HTTP transfers web resources through requests/responses; HTTPS protects HTTP with TLS. FTP transfers files and has separate control/data concepts; unprotected FTP is not a secure default. SMTP transfers outgoing mail between clients/servers or mail servers. POP3 commonly downloads mail for local handling; IMAP supports server-stored mailbox state and synchronisation across devices. Actual clients can offer options that blur simple “download versus leave” slogans, so explain the protocol's intended role. BitTorrent coordinates peer-to-peer distribution of pieces from multiple peers; its technology is not inherently illegal, but permission to distribute the content is a separate question.

## Worked example 2: switching trade-offs
Circuit switching reserves a communication path/resources for a session. Setup occurs before use; a reserved channel can provide predictable capacity but is inefficient during silence and can block a new session when resources are occupied. Packet switching divides messages into packets that share links with other traffic. Each packet carries control/address information; packets can be delayed, lost or arrive out of order and may travel different routes. End systems or higher protocols handle sequencing/recovery as required. Shared capacity suits bursty data but creates variable delay and overhead.

A remote classroom usually sends bursts of page requests and files while also carrying live speech. Shared packet networks efficiently multiplex many users; live media needs attention to latency, jitter, congestion and acceptable loss, not only total file-transfer bandwidth. A dedicated circuit might provide predictable service but can cost more and waste reserved capacity between bursts. A low-latency application may prefer dropping a late media unit over waiting indefinitely for retransmission, while a file download requires complete correct data. Protocol and buffering choices follow those different priorities.

For a 1000-byte payload with 60 bytes of protocol headers under a simplified model, the transmitted size is 1060 bytes and payload efficiency is 1000/1060≈94.34%. Five smaller 200-byte packets with 60 bytes each transmit 1300 bytes and yield 76.92%payload efficiency. Smaller packets can have other advantages, such as shorter individual transmission delays or finer retransmission units; efficiency alone does not determine a universal best size. State whether link headers, acknowledgements and encryption overhead are included.

## Self-checks with answers
1. Which layer routes between IP networks?
Answer: Internet layer; a transport connection does not choose each physical route.
2. Which mail protocol maintains server mailbox organisation across devices?
Answer: IMAP is designed for that role.
3. Does packet switching require every packet to follow a different route?
Answer: No; different routes are possible, not compulsory.

## Common mistakes
Distinguish a protocol from a service, a packet from an entire message and reserved capacity from guaranteed application quality. Explain the layer that supplies a mechanism and the limitations that remain.
`)], [['Name the fourTCP/IPlayers in sending order and one role each.', 'Application defines messages; transport handles process-to-process delivery/ports; internet addresses/routes packets; link transfers frames on the local network. Receiving reverses the corresponding processing.'], ['Choose SMTP, IMAPorHTTPfor sending mail, synchronising mailboxes and requesting a web page.', 'SMTPfor mail transfer, IMAPfor server mailbox access/synchronisation, HTTPfor web resource requests. These application protocols can require additional transport/encryption protection.'], ['Compare sending 1000 payloadbytes as one or fivepackets with 60 headerbytes each.', 'One packet 1060 totalbytes,94.34%payload efficiency. Five 200-byte payloads total 1300 bytes,76.92%efficiency. This ignores all other traffic and does not alone establish the best packet size.'], ['Why can packet switching serve bursty users efficiently but introduce jitter?', 'Links are shared rather than reserved while idle; competing packets create varying queueing delays. Buffering can smooth variation at the cost of latency and cannot solve permanent overload.']], [['Protocol?', 'Agreed rules for communication, including format and behaviour.'], ['TCP versus IP?', 'Transport-level reliable ordered stream versus internet-layer packet addressing/forwarding.'], ['Circuit switching cost?', 'Reserved resources can be idle and setup/capacity limits can block sessions.'], ['BitTorrent?', 'Peer-to-peer distribution of file pieces; content permission is a separate issue.']]);

const furtherHardware = unit(15, 'further-hardware', 'Further hardware', ['15.1 Architectures and virtual machines', '15.2 Boolean algebra and logic circuits'], [lesson('architectures-parallelism', 'Compare instruction sets, parallel architectures and virtual machines', `
## Learning outcomes
Compare RISC/CISC, explain register use and pipelining, distinguish four instruction/data stream classes and evaluate virtual machines. Use a declared workload and hardware assumptions when estimating speed.

## Instruction-set trade-offs
RISC designs typically use a relatively small, regular set of simple instructions, many registers and a load/store approach where arithmetic operates on registers. Fixed or regular formats can simplify decoding and pipelining. CISC designs offer richer instruction operations and addressing modes, potentially expressing work with fewer instructions but requiring more complex decoding or micro-operations. These are useful design tendencies rather than absolute rules about every modern processor. Many implementations combine ideas internally. One CISC instruction is not necessarily faster than one RISC instruction, and instruction count alone does not establish elapsed time.

Registers reduce repeated main-memory traffic for active operands. A compiler can keep a frequently used counter in a register instead of loading/storing it on every loop iteration, but register pressure can force some values to spill into memory. Cache and memory bandwidth still matter. Interrupt handling must preserve the visible architectural state required to resume a program; it is not absent on RISC processors. A simpler instruction sequence and disciplined state can help predictable handling, but the exact interrupt entry, saved registers and pipeline flush depend on the processor.

## Worked example 1: pipelining is overlap
Use a simplified three-stage pipeline: fetch, decode, execute; each stage takes one cycle with no stalls. Instruction 1 occupies fetch in cycle 1, decode in 2, execute in 3. Instruction 2 starts fetch in 2 and completes in 4. Five instructions finish after 3+5−1=7 cycles, compared with 15 cycles if each completes all three stages before the next begins. The latency of one instruction remains three cycles, while throughput approaches one completed instruction per cycle after filling. Do not claim pipelining reduces every individual instruction to one cycle.

| Cycle | Fetch | Decode | Execute |
| --- | --- | --- | --- |
|1|I 1|—|—|
|2|I 2|I 1|—|
|3|I 3|I 2|I 1|
|4|I 4|I 3|I 2|
|5|I 5|I 4|I 3|
|6|—|I 5|I 4|
|7|—|—|I 5|

A data dependency, branch or shared-resource conflict can stall/flush the pipeline. If I 2 requires I 1's result before it is available, the implementation must delay, forward the value or otherwise preserve correct results. A branch can make already-fetched instructions belong to the wrong path. The ideal seven-cycle example is a best-case teaching model, not a prediction of all real programs.
` + flow("Ideal instruction pipeline", [["Fetch", "Bring the next instruction into the pipeline"], ["Decode", "Determine the required operation and operands"], ["Execute", "Perform the operation and record its result"]], "Different instructions can occupy different stages concurrently; hazards may require stalls or flushes.") + `
## Classify parallel work precisely
SISD means one instruction stream operating on one data stream, the basic sequential model. SIMD applies the same instruction to several data items, useful for pixels, vectors or matrix operations. MISD has multiple instruction streams acting on one data stream; it is uncommon and may describe specialised redundant/fault-tolerant processing. MIMD uses multiple instruction streams on multiple data streams, such as independent processor cores running different tasks. Classification concerns streams, not simply the number of chips in a box.

Massively parallel systems coordinate many processors, often dividing a large problem across distributed memory or interconnected nodes. They can handle large simulations or data workloads, but communication, synchronisation, load balancing and nonparallel portions limit gains. A task requiring each step's preceding result may gain little. Decomposing work into independent blocks must preserve dependencies and combine results correctly. More processors can increase energy/cost even when a small workload finishes no sooner.

## Worked example 2: virtual machines
A system virtual machine presents virtual hardware on which a guest OS runs, managed by a hypervisor. It allows separate environments on shared physical resources, supporting isolation, testing, snapshots and legacy applications. A process virtual machine, such as a language runtime, provides a consistent execution environment for a program rather than a full guest computer. A virtual machine is not automatically an emulator of a different instruction set; hardware-assisted virtualisation can run compatible guest instructions efficiently.

A school can test a new OS in a VM without replacing every workstation installation. Allocate enough memory and storage, preserve backups and test device/network access. Several guests share finite CPU, memory and I/O; over-allocation can cause contention. Isolation reduces some risks but is not an invulnerability guarantee: hypervisor defects and shared-host compromise remain possible. Snapshots provide convenient state rollback but are not a substitute for independent durable backups.

## Self-checks with answers
1. Which stream class suits applying the same brightness adjustment to many pixels?
Answer: SIMD under a vectorised implementation.
2. How many ideal cycles for ten instructions in a four-stage one-cycle pipeline?
Answer:4+10−1=13, assuming no stalls.
3. Does a guest VM have unlimited resources?
Answer: No; it receives a share of physical resources and can contend with other guests.

## Common mistakes
Distinguish latency from throughput, ideal overlap from dependency-free execution and a VM snapshot from tested backup recovery. Performance conclusions need a workload, assumptions and evidence.
`), lesson('boolean-adders-memory', 'Simplify logic, add bits and store state', `
## Learning outcomes
Use Boolean identities and De Morgan's laws, simplify with Karnaugh maps, derive half/full adders and explain SR/JK flip-flop state. Define input polarities and clock behaviour before constructing a sequential-logic table.

## Algebra must preserve every input row
Write AND as multiplication or an explicit AND, OR as + or OR, and NOT with a clear scope. Identities include A OR 0=A, A AND 1=A, A OR 1=1, A AND 0=0, A OR A=A, A AND A=A, A OR NOT A=1 and A AND NOT A=0. Absorption gives A OR(A AND B)=A. Distribution gives A AND(B OR C)=(A AND B)OR(A AND C). De Morgan's laws state NOT(A AND B)=(NOT A)OR(NOT B), and NOT(A OR B)=(NOT A)AND(NOT B). Negation changes the operation as well as the inputs.

## Worked example 1: simplify and independently check
F=(A AND B)OR(A AND NOT B) factors to A AND(B OR NOT B)=A AND 1=A. A four-row truth table for A, B confirms the output is 0 for both rows with A 0 and 1 for both with A 1. The simplified circuit is a direct connection from A, saving gates without changing the Boolean function. Gate-count savings do not automatically establish real propagation timing without a technology/delay model.

A Karnaugh map arranges combinations in Gray-code order so neighbouring cells differ in one variable. For variables A, B, C use columns BC=00,01,11,10 and rows A=0,1. Group 1 cells in rectangular powers of two; groups may wrap around edges and overlap, but may not include a 0 unless it is a permitted don't-care. Keep only variables constant throughout each group. Cover all required 1 bits with suitable groups; larger groups eliminate more variables.

| A\\BC |00|01|11|10|
| --- | --- | --- | --- | --- |
|0|0|0|1|1|
|1|0|1|1|1|

The four cells in columns 11 and 10 have B=1 and yield B. The two cells in row A=1, columns 01 and 11 have C=1 and yield A AND C. Thus F=B OR(A AND C). It outputs 1 for minterms 2,3,5,6,7 when ABC is read as an unsigned binary index. Diagonal cells are not adjacent. Natural binary column order 00,01,10,11 would break the intended adjacency.

## Worked example 2: construct adders
A half adder accepts bits A, B. Sum=A XOR B and Carry=A AND B. With both inputs 1, the numeric sum is binary 10, so Sum 0, Carry 1. A full adder also accepts incoming carry Cin. Sum=A XOR B XOR Cin and Cout=(A AND B)OR(Cin AND(A XOR B)). Equivalently Cout is 1 when at least two inputs are 1.

| A | B | Cin | Sum | Cout |
| --- | --- | --- | --- | --- |
|0|0|0|0|0|
|0|0|1|1|0|
|0|1|0|1|0|
|0|1|1|0|1|
|1|0|0|1|0|
|1|0|1|0|1|
|1|1|0|0|1|
|1|1|1|1|1|

One circuit construction uses two half adders: first add A and B, then add its sum to Cin; OR the two carry outputs. Chaining full adders passes carry to the next bit position. The output count alone is not an extra input. Check numerically that A+B+Cin=Sum+2×Cout for every row.
` + flow("Full adder built from half adders", [["First half adder", "A and B produce S1 = A XOR B and C1 = A AND B"], ["Second half adder", "S1 and Cin produce Sum and C2 = S1 AND Cin"], ["Carry combine", "Cout = C1 OR C2"]], "Signal dependencies describe wiring. Check A+B+Cin = Sum+2×Cout for every input row.") + `
## Feedback makes memory
For an active-high cross-coupled NOR SR latch, S=0, R=0 holds the previous state; S=1, R=0 sets Q 1; S=0, R=1 resets Q 0; S=1, R=1 is forbidden/invalid in the normal complementary-output model. Draw two NOR gates whose outputs feed one input of the opposite gate. The result depends on previous state, unlike combinational gates. A NAND-based active-low latch has different input meanings, so never reuse the NOR table without changing conventions.

A clocked JK flip-flop updates at the declared active clock event. J=0, K=0 holds;0,1 resets;1,0 sets;1,1 toggles Q. It avoids the SR forbidden combination by using feedback and controlled timing. A storage element retains one bit while powered; several can form registers. Timing/setup/hold constraints and real propagation effects exist beyond the ideal truth table. Write both Qbefore and Qafter for a sequence; a toggle does not always mean output 1.

## Self-checks with answers
1. Negate A OR B.
Answer:(NOT A)AND(NOT B).
2. For J=K=1 and old Q 1, what is new Q?
Answer:0 at the active clock event.
3. Can a K-map group contain three cells?
Answer: Not as one valid rectangular power-of-two group; use appropriate groups.

## Common mistakes
Specify the sequential element and input polarity, preserve inversion scope, and verify a simplification against all rows. State transitions depend on previous state; an ordinary combinational truth table does not capture that history alone.
`)], [['Simplify A AND(B OR NOT B) and justify.', 'B OR NOT B=1, so the expression is A AND 1=A. All four A, B input rows agree; no condition on B remains.'], ['Find full-adder Sum, Cout for A 1, B 1, Cin 1.', 'The numeric total is 3=11 binary, so Sum 1, Cout 1. XOR of three 1 bits is 1 and at least two 1 inputs produce carry.'], ['An ideal three-stage pipeline handles eight instructions. Find cycles with and without overlap.', 'With no stalls,3+8−1=10 cycles. Without overlap,8×3=24 cycles. This compares the declared equal-duration-stage model, not arbitrary real processors.'], ['Trace JK with initial Q 0 and inputs(1,0),(1,1),(0,0),(0,1)at successive active clock events.', 'Q becomes 1(set),0(toggle),0(hold),0(reset). A toggle depends on the prior state rather than always setting 1.']], [['De Morgan for AND?', 'NOT(A AND B)=(NOT A)OR(NOT B).'], ['K-map adjacency?', 'Cells differing in exactly one variable in Gray-code order, including appropriate edge wraparound.'], ['SIMD?', 'One instruction stream operating on multiple data items.'], ['JK 11?', 'Toggle at the specified active clock event.']]);

const furtherSoftware = unit(16, 'further-system-software', 'Further system software', ['16.1 Scheduling and memory', '16.2 Translation, grammar and RPN'], [lesson('scheduling-memory', 'Schedule processes and manage virtual memory', `
## Learning outcomes
Trace running, ready and blocked processes; compare four schedulers; explain kernel interrupt handling, paging, segmentation and thrashing. Keep CPU burst assumptions and arrival times explicit when calculating a schedule.

## Processes share resources
A process is a program in execution with state such as registers, memory and open resources. Running means currently using a CPU. Ready means able to run but waiting for allocation. Blocked means waiting for an event such as I/O completion, so simply choosing it would not make progress. The kernel coordinates low-level services and handles interrupts; a timer interrupt can trigger scheduling, and an I/O interrupt can make a blocked process ready. Saving/restoring context permits multitasking on a single core, which gives interleaving rather than literal simultaneous execution on that core.
` + flow("Typical process transitions", [["Ready", "Able to run but waiting for dispatch"], ["Running", "Use the CPU until completion, preemption or I/O wait"], ["Blocked", "Wait for an event; cannot usefully run"], ["Ready again", "The awaited event occurs and the process awaits dispatch"]], "Preemption can send Running directly to Ready; completion removes the process from this cycle.") + `
First come first served(FCFS) runs jobs in arrival order, usually non-preemptively. A long first job can delay many short ones. Shortest job first(SJF) selects the shortest estimated next burst among available jobs, improving mean waiting time for the simplified known-burst model but risking starvation of long jobs and requiring estimates. Shortest remaining time(SRT) is the preemptive version: a newly arrived shorter remaining job can interrupt the current one. Round robin(RR) gives each ready process a time quantum, improving responsiveness; a tiny quantum increases context-switch overhead, while a very large one approaches FCFS.

## Worked example 1: compare schedules
Jobs A, B, C arrive at time 0 with CPU bursts 6,2,4 units. Ignore switch overhead and I/O. FCFS in A, B, C order gives A 0–6, B 6–8, C 8–12. Waiting times are 0,6,8; mean 14/3≈4.67. SJF gives B 0–2, C 2–6, A 6–12, waits 0,2,6 for B, C, A and mean 8/3≈2.67. Both complete 12 units of work; a lower average wait does not mean fewer required CPU units.

RR with quantum 2 and initial order A, B, C gives A 0–2, B 2–4, C 4–6, A 6–8, C 8–10, A 10–12. Completion times A 12, B 4, C 10; waiting=completion−arrival−burst yields 6,2,6, mean 14/3≈4.67. B responds sooner than under FCFS although its wait is not zero. For SRT, if A arrives 0 with burst 6 and B arrives 1 with burst 2, A runs to 1, B runs 1–3, and A resumes 3–8. State tie-breaking rules when several candidates are equal; different valid ties can change individual waiting times.

| Metric | Calculation/meaning |
| --- | --- |
| Turnaround | Completion time minus arrival time |
| Waiting | Turnaround minus execution time under this CPU-only model |
| Response | First execution time minus arrival time |
| Throughput | Completed jobs per time interval |

An interactive system may prefer response fairness over minimum average waiting time. A batch system may prefer throughput. A scheduler cannot eliminate all trade-offs, and a workload with I/O needs more detailed state events than this CPU-only example.

## Paging, segmentation and virtual memory
Paging divides a process's virtual address space into fixed-size pages and physical memory into equal-size frames. A page table maps virtual pages to frames; the process need not occupy contiguous physical memory. Segmentation divides memory into logical variable-size regions such as code, stack and data, each with a base/limit or equivalent protection. Paging can waste space inside the last page(internal fragmentation); variable-size segmentation can leave gaps between allocated regions(external fragmentation). Systems can combine the ideas.

Virtual memory lets a process use a managed address space while some contents reside on backing storage. Referencing a nonresident valid page causes a page fault; the OS locates it, selects/replaces a frame if needed, writes a dirty victim when necessary, loads the required page, updates mappings and resumes. A replacement policy such as FIFO or least recently used makes different predictions about future access; neither is universally optimal. A page fault is not automatically a programming error, but an invalid address/access can be one.

## Worked example 2: address translation and thrashing
With 1024-byte pages, virtual byte address 2500 has page number 2 and offset 452 because 2500=2×1024+452. If virtual page 2 maps to physical frame 7, the physical byte address is 7×1024+452=7620. If it is not resident, the program must wait for page-in before access. When active working sets exceed available frames, repeated replacements can cause thrashing: the system spends much of its time moving pages rather than doing useful computation. Increasing multiprogramming may worsen it. Reducing active workloads or adding memory can help; virtual memory does not make storage as fast as RAM.

## Self-checks with answers
1. Is a blocked process ready to consume its time quantum?
Answer: No; it needs its awaited event first.
2. What is RR's main quantum trade-off?
Answer: Responsiveness versus switch overhead and effective throughput.
3. Why preserve an offset in paging?
Answer: Mapping changes the page/frame number, not the position inside the equal-sized page.

## Common mistakes
Do not subtract response time where waiting time is requested. Distinguish nonresident valid pages from invalid references and logical segments from fixed-size pages. Show a complete timeline before calculating scheduling metrics.
`), lesson('compiler-grammar-rpn', 'Translate a program and evaluate postfix expressions', `
## Learning outcomes
Explain lexical/syntax analysis, code generation and optimisation; read/write a small grammar using BNF or syntax-diagram rules; convert and evaluate Reverse Polish Notation. Keep syntax validity separate from semantic correctness.

## A compiler transforms representations
Lexical analysis scans source characters into tokens such as identifiers, keywords, operators and literals, omitting irrelevant whitespace/comments under the language rules. A symbol table records information about names, such as declaration, type and scope. Syntax analysis checks token sequences against grammar and builds a parse structure. Semantic checks can then verify declarations/types and other language constraints. Code generation produces target or intermediate instructions; optimisation transforms code while preserving required observable behaviour. Some systems reorder or combine stages; the responsibilities remain conceptually distinct.

An interpreter can parse and execute source or an intermediate form through its runtime without producing a separately distributed native executable. It still performs work to understand constructs and maintain program state. A modern runtime may cache parsed structures or compile hot paths. Avoid defining an interpreter as “never translates anything”; its defining use is executing through an interpreter/runtime rather than requiring a complete ahead-of-time native executable for every program.
` + flow("Compiler responsibilities", [["Lexical", "Turn characters into tokens and record name information"], ["Syntax and semantics", "Check grammar and applicable language constraints"], ["Generate", "Produce intermediate or target instructions"], ["Optimise", "Improve resource use while preserving required behaviour"]], "Implementations may combine or reorder stages; the responsibilities remain distinct.") + `
## Worked example 1: tokens and a small grammar
For Total ← Price + 2, tokens include identifier(Total),assignment, identifier(Price),plus and integerLiteral(2). The name Price is one identifier token, not five letter tokens at syntax-analysis level. A lexical rule for identifiers might permit a leading letter followed by zero or more letters/digits. Syntax determines whether those tokens form an assignment. A syntactically valid assignment to an undeclared name may still fail a semantic check.

BNF uses nonterminals, terminals and production alternatives. Declare the following deliberately small grammar; quoted characters are terminals and angle-bracketed names are nonterminals.
` + code("text", "<digit> ::= \"0\" | \"1\" | \"2\"\n<number> ::= <digit> | <digit><number>\n<operator> ::= \"+\" | \"*\"\n<expression> ::= <number> | \"(\" <expression> <operator> <expression> \")\"") + `
The string(12+2) is generated because 12 and 2 are valid numbers. The string(3+1) is not generated because 3 is not a permitted digit in this deliberately restricted grammar. The string 12+2 without parentheses is also not generated as an expression. A derivation replaces one nonterminal using a production until only terminals remain. To draw a syntax diagram for number, use a path through digit followed by an optional loop back through digit; it accepts one or more digits, not an empty string. Alternatives use branch paths and repetition uses a return path. Describe entry/exit direction so the diagram's accepted sequences are unambiguous.

## RPN places operators after operands
In postfix/Reverse Polish Notation, A B +means add A and B. Parentheses are unnecessary when operator arities and token boundaries are known. A stack evaluator pushes operands; on a binary operator it pops the right operand first, then the left, computes left operator right and pushes the result. Reversing that order changes subtraction and division. End with exactly one value; extra values or too few operands indicate a malformed expression.

## Worked example 2: evaluate and convert
The infix expression(8−2)×(3+1) becomes 8 2 − 3 1 + ×. Push 8 then 2; subtract to get 6; push 3 then 1; add to get 4; multiply 6 by 4 to get 24. The stack states after each operator are[6],[6,4],[24]. For 8 2 3 × −, multiplication happens first and the result is 2, matching 8−(2×3). RPN records operation dependency directly rather than relying on ordinary infix precedence.

| Token | Stack bottom→top |
| --- | --- |
|8|8|
|2|8,2|
|−|6|
|3|6,3|
|1|6,3,1|
|+|6,4|
|×|24|

An optimiser may fold a constant expression 3+1 into 4 or remove unreachable code if observable behaviour is preserved. It must not remove a required output or reorder stateful calls arbitrarily. Reassociation of floating arithmetic can change rounding results, so the permitted semantics matter. “Faster” is not permission to return a different answer. Syntax, semantic analysis, optimisation and testing answer different questions about a program.

## Self-checks with answers
1. Evaluate 9 4 −.
Answer:5, not−5; the first popped operand is the right one.
2. Does the grammar accept an empty number?
Answer: No; at least one digit is required.
3. What final stack indicates a valid binary-expression evaluation?
Answer: Exactly one result, with no underflow during processing.

## Common mistakes
Do not confuse tokens with characters, grammar with every semantic rule or optimisation with arbitrary code deletion. Show stack order and operator arity in an RPN trace, and use a grammar's actual declared terminals rather than assumptions from a familiar language.
`)], [['Calculate average waiting for FCFS jobs A 6, B 2, C 4 all arriving 0 in that order.', 'Timeline A 0–6, B 6–8, C 8–12. Waiting times 0,6,8 give mean 14/3≈4.67. Arrival order/ties and absence of overhead are stated assumptions.'], ['Translate virtual address 2500 with 1024-byte pages and page 2 in frame 7.', 'Page 2, offset 452; physical address 7×1024+452=7620. The mapping changes the page number into a frame number while preserving the offset.'], ['Evaluate 12 3 − 2 /using a stack.', 'Push 12,3; subtraction produces 9. Push 2; real division produces 4.5. If integer division were specified instead, the operation/answer would need that explicit convention.'], ['Is token sequence “X ← + 2”valid under an assignment requiring a left operand for binary+?', 'No; syntax analysis rejects the missing operand under that grammar. Lexical analysis may still successfully identify all individual tokens.']], [['Ready versus blocked?', 'Ready can run when scheduled; blocked must wait for an event.'], ['Paging versus segmentation?', 'Fixed-size pages/frames versus logical variable-size regions.'], ['Lexical analysis?', 'Convert source characters into tokens and associated lexical information.'], ['RPN binary operator order?', 'Pop right, then left; compute left operator right.']]);

const advancedSecurity = unit(17, 'advanced-security', 'Security', ['17.1 Encryption, protocols and digital certificates'], [lesson('encryption-certificates', 'Protect a conversation and verify its sender', `
## Learning outcomes
Distinguish symmetric and asymmetric cryptography, explain confidentiality and signatures, trace a certificate-based TLS conversation and evaluate quantum key distribution. Identify the protected property before choosing a mechanism. A private message, an authentic sender and an unchanged message are related requirements, but one does not automatically establish the others.

## Keys determine who can do what
Encryption transforms readable plaintext into ciphertext using an algorithm and key. Decryption recovers plaintext using the appropriate key. The algorithm can be public; security should depend on protecting secret keys and using an appropriate, correctly implemented scheme. Encoding text into hexadecimal is reversible representation, not cryptographic secrecy. Hashing produces a digest rather than an encrypted message designed for later decryption.

Symmetric cryptography uses a shared secret key for encryption and decryption. It is efficient for large data streams, but both parties must obtain the secret securely. Giving the secret to an impostor defeats confidentiality. A large network also needs key management: separate conversations should not all depend on one permanently shared secret. Lost keys can make data unrecoverable, while stolen keys may expose data. Access controls, revocation and key rotation therefore matter alongside the mathematics.

Asymmetric cryptography uses related public and private keys. The public key may be distributed; the owner protects the private key. To send a confidential message to Noor, use a suitable encryption scheme with Noor's authentic public key; Noor decrypts with her private key. Encrypting for the sender's own public key would protect the message for the wrong recipient. Public-key operations are generally more expensive than symmetric operations, which is why practical protocols combine their strengths.

## Worked example 1: confidentiality and authenticity
A school receives an application from an external candidate. Encrypting the application for the school's public key can keep it confidential to the holder of the school's private key. This alone does not prove who wrote it: anyone can obtain that public key and encrypt a message. To authenticate the candidate, verify a signature using the candidate's authentic public key, then check the candidate's identity against the application's requirements.

A digital signature scheme signs a message or its digest with the signer's private key and verifies with the corresponding public key. Verification detects alteration and links the signature to possession of that private key under the scheme's assumptions. A signature does not itself hide the message. The phrase “encrypt with a private key” is an oversimplification: signature schemes have specific operations and encodings, and not every asymmetric scheme permits arbitrary reversal of its encryption operation. Confidentiality and a signature may be combined when both are required.
` + flow('Verify a signed message', [['Receive', 'Obtain the message, signature and claimed identity'], ['Establish trust', 'Validate a certificate or another trusted association for the public key'], ['Verify', 'Use that public key and the signature scheme to check the message'], ['Decide', 'Reject a failed check; consider identity, expiry and authorisation before acting']], 'A mathematically valid signature from an unknown key is not sufficient evidence of the claimed person’s identity.') + `
## Certificates connect a key to an identity
A digital certificate contains identity information, a public key, validity information and an issuer's signature. A certificate authority checks the applicant according to its issuance policy, then signs the certificate. A website normally generates/protects its private key and submits a certificate request containing its public key. The private key is not something to send to every visitor. A client checks the issuer chain against trusted roots, the requested hostname, validity dates and applicable revocation/status information. A self-asserted name in an untrusted certificate does not become trustworthy merely because it is written in a certificate format.

The issuer signs the certificate; the certificate holder can use its corresponding private key to create signatures in a protocol. Keeping these roles separate explains how a certificate helps authenticate a key without being a magic signature-producing file. Renewal or replacement is needed when validity ends or a key is compromised.

## Worked example 2: follow a TLS connection
Before sending a password to a school's web server, a browser negotiates TLS parameters, checks the server's certificate and authenticates the server's key possession through the handshake. Modern handshakes can establish shared secrets using ephemeral key agreement. Derived symmetric keys then protect application records with confidentiality and integrity. Exact messages depend on the TLS version; do not assume every version sends a permanent symmetric key encrypted directly with the certificate key.

HTTPS uses HTTP over TLS. TLS is also appropriate for other client–server applications carrying private information. Historical SSL is the predecessor named in the syllabus; use current TLS in real systems because obsolete SSL versions are not a deployment recommendation. TLS protects the connection to the authenticated endpoint. It does not prove the page's claims are honest or prevent a compromised endpoint from reading data after decryption.

Quantum key distribution uses quantum states to help establish key material and detect certain eavesdropping through disturbance/statistical tests. It still needs an authenticated classical channel and appropriate equipment. It distributes keys rather than replacing every encryption algorithm or proving the endpoint is safe. Specialised links, distance/loss constraints, cost and implementation attacks limit deployment. An agreed symmetric cipher can then protect the data using the established secret.

## Self-checks with answers
1. Which key protects a private message sent to Noor?
Answer: Noor's authentic public key is used by a suitable asymmetric encryption scheme; her private key decrypts.
2. Does a verified signature hide the signed text?
Answer: No. It establishes signature validity for the message and key; encryption is separately needed for confidentiality.
3. Why verify a certificate hostname?
Answer: A certificate valid for another site does not authenticate the server name the client intended to contact.
4. Does quantum key distribution remove the need to authenticate endpoints?
Answer: No. Its classical communication needs authentication, and endpoint/key management remains necessary.

## Common mistakes
Name the owner and role of each key. Distinguish a digest, signature, certificate and encrypted message, and explain which trust check prevents a substituted public key. Avoid claiming that a padlock guarantees a trustworthy business or that quantum techniques make every part of a system secure.
`)], [
['Choose keys for a private message to an admissions office and a signed public announcement from that office.', 'Encrypt the private message using the office’s authentic public encryption key; the office decrypts with its private key. The office signs its announcement using its private signing key, and readers verify using the authentic public verification key. Signing alone does not hide the announcement.'],
['A certificate is correctly signed but names another hostname. Should a client accept it for the requested school site?', 'No. Trust in the issuer does not remove the identity check. The certificate must be appropriate for the hostname the client requested, as well as satisfying chain, validity and other applicable checks.'],
['Why use symmetric protection after a public-key handshake?', 'The handshake can authenticate peers and establish shared key material without a preinstalled shared secret. Efficient symmetric authenticated encryption then protects the much larger application-data stream.'],
['Give one benefit and two limitations of quantum key distribution.', 'Disturbance can reveal certain eavesdropping during key establishment. It needs specialised equipment/links and an authenticated classical channel; distance, loss, cost and implementation weaknesses remain practical limitations.']
], [['Symmetric encryption?', 'Encryption and decryption use a shared secret key; secure distribution and protection are essential.'], ['Signature verification key?', 'The signer’s authentic public key; the private key must remain with the signer.'], ['Certificate authority?', 'An issuer that checks an applicant under its policy and signs a certificate associating identity information with a public key.'], ['TLS protects what?', 'A connection’s confidentiality/integrity and authenticated endpoint identity under the negotiated protocol, not every action or claim of that endpoint.']]);

const artificialIntelligence = unit(18, 'artificial-intelligence', 'Artificial intelligence', ['18.1 Graph search, neural networks and machine learning'], [lesson('graph-search-learning', 'Trace intelligent search and explain how a model learns', `
## Learning outcomes
Trace Dijkstra and A* graph searches, explain neural-network training and distinguish supervised, unsupervised and reinforcement learning. Use a small numerical example to justify a search decision. Separate an algorithm's guarantee under stated assumptions from the behaviour of an imperfectly trained model.

## A graph represents relationships
A graph has vertices/nodes and edges connecting them. Edges may be directed or undirected and can carry weights such as journey times. A road planner can use junctions as vertices and roads as weighted edges. An adjacency list records each vertex's neighbours and weights; an adjacency matrix records connections in a table. The representation should preserve the relationships relevant to the task, rather than every physical detail of a road. A tree is a restricted graph structure; an arbitrary graph can contain cycles and multiple routes.

Dijkstra's algorithm finds least-cost paths from a start when edge costs are non-negative. Give the start tentative cost zero and other nodes infinity. Repeatedly select an unvisited node with the least tentative cost, settle it, and relax each outgoing edge: replace a neighbour's cost and predecessor when the route through this node is cheaper. With the usual non-negative-cost assumptions, the settled cost is final. Stop when the target is settled, not merely when it is first discovered. Negative edges break this simple guarantee.

## Worked example 1: search the same graph two ways
Use undirected edges S–A cost 2, S–B cost 5, A–B cost 1, A–G cost 7 and B–G cost 3. Dijkstra settles S at 0 and sets A to 2 and B to 5. Settling A changes B to 3 through A and G to 9. Settling B changes G to 6. Settling G finishes the path S, A, B, G of cost 6. Reconstruct the route by following predecessor links backwards, then reverse it. The first discovered route to G cost 9, so stopping at discovery would have been wrong.

| Settled node | Best A cost | Best B cost | Best G cost |
| --- | --- | --- | --- |
| S | 2 | 5 | infinity |
| A | 2 | 3 | 9 |
| B | 2 | 3 | 6 |
| G | 2 | 3 | 6 |

A* chooses the candidate with least f = g + h, where g is the known cost from the start and h estimates remaining cost to the goal. For the same graph use h(S)=5, h(A)=4, h(B)=3, h(G)=0. These do not overestimate the actual remaining costs and are consistent across the edges. After S, A has f=6 and B has f=8. Expand A: B improves to g=3, f=6 and G becomes g=9, f=9. Expand B: G improves to g=6, f=6. The resulting path again costs 6. A useful heuristic can focus search; a zero heuristic reduces A* to Dijkstra's selection rule. An overestimating heuristic can lose optimality. For graph search, duplicate handling, reopening and consistency assumptions also matter; do not claim every arbitrary estimate guarantees a shortest route.
` + flow('A* candidate selection', [['Known cost', 'Track g from the start and a predecessor for each candidate'], ['Estimate', 'Add h to obtain f = g + h'], ['Expand', 'Choose a lowest-f candidate and consider outgoing edges'], ['Improve', 'Update cheaper routes and continue under the declared duplicate/goal rules']], 'The heuristic must satisfy the assumptions of the chosen A* variant for an optimality guarantee.') + `
## Learning from examples and feedback
Supervised learning uses labelled examples such as properties with known sale prices. A classification model predicts a category; regression predicts a numerical value. Unsupervised learning seeks structure in unlabelled data, for example grouping similar journeys into clusters. Reinforcement learning trains an agent that chooses actions, receives rewards and learns a policy for future behaviour. Rewards can be delayed, and balancing exploration against exploitation matters. A reward is not the same as a correct label supplied for every action.

A neural network combines numerical inputs through weighted connections and biases, applies activation functions and passes results through layers. Hidden layers can learn intermediate representations. Deep learning uses multiple layers to learn such representations; simply having a large data file does not make a method deep. Training adjusts weights according to an objective. Evaluation on data not used for fitting helps estimate generalisation. Overfitting means learning training-specific patterns that do not transfer well; leakage from test data makes reported performance misleading.

## Worked example 2: prediction and error
A simple regression model predicts travel time as 4 + 2 × distance in kilometres. At distance 3 it predicts 10 minutes; an observed journey of 13 gives a prediction error of −3 if defined as prediction minus target. Squared error is 9. A collection of such labelled examples can be used to adjust coefficients to reduce average loss. State the sign convention before interpreting an error. A trend fitted to familiar distances can be unreliable when extrapolated to a very different range.

For a neural network, backpropagation uses the chain rule to calculate how loss changes with each parameter from output layers backwards. An optimiser then updates parameters, for example subtracting a learning rate times a gradient. Backpropagation calculates gradients; it is not a claim that the network copies a human brain or simply runs the inputs backwards. An excessively large learning rate can overshoot useful parameters, while a very small one can make training slow. Poor labels, unrepresentative data and a poorly chosen objective can all produce unsuitable predictions even when training loss falls.

## Self-checks with answers
1. When may Dijkstra safely finish for a target under its usual assumptions?
Answer: When the target is selected and settled with the lowest tentative cost, not when first reached.
2. What do g and h mean in A*?
Answer: Known start-to-node cost and estimated remaining goal cost; their sum ranks candidates.
3. Is clustering unlabelled examples supervised learning?
Answer: No. It is an unsupervised task because target labels are not supplied for fitting.
4. Does backpropagation itself choose every new weight?
Answer: It calculates loss gradients; an optimisation rule uses them to update the weights.

## Common mistakes
Track predecessor updates as well as costs, declare edge/heuristic assumptions and distinguish discovering from settling a node. A training score alone does not establish real-world accuracy. Explain the kind of feedback a learning method receives before naming it.
`)], [['Trace Dijkstra from S to G on edges SA=2, SB=5, AB=1, AG=7, BG=3.', 'Settle S, A, B, G with costs 0,2,3,6. A improves B from5 to3; B improves G from9 to6. Predecessors reconstruct S–A–B–G, so its cost is6. All edges are non-negative.'], ['Explain the effect of setting every A* heuristic to zero.', 'Then f=g, so candidates are selected by known distance as in Dijkstra. The heuristic supplies no extra goal-direction information; non-negative costs and the algorithm’s normal duplicate/termination rules still matter.'], ['Select learning categories for labelled spam, grouping unlabelled shoppers and a game-playing reward agent.', 'Spam classification is supervised; grouping without supplied target labels is unsupervised; the action/reward game agent is reinforcement learning. These describe the source of learning feedback rather than a specific network size.'], ['A model predicts12 for a target15. Find prediction-minus-target error and squared error.', 'Error is12−15=−3; squared error is9. Squaring removes the sign and penalises larger errors more strongly. A different signed-error convention must be stated explicitly.']], [['Dijkstra assumption?', 'Non-negative edge costs for the usual settled-node shortest-path guarantee.'], ['A* ranking?', 'f(n)=g(n)+h(n): known path cost plus estimated remaining cost.'], ['Backpropagation?', 'Use the chain rule backwards through a network to compute parameter gradients of a loss.'], ['Regression versus classification?', 'Predict numerical values versus categories.']]);

const advancedAlgorithms = unit(19, 'advanced-algorithms', 'Computational thinking and problem-solving', ['19.1 Searching, sorting, ADTs and complexity', '19.2 Recursion'], [lesson('search-sort-complexity', 'Implement searches and sorts and compare their cost', `
## Learning outcomes
Implement linear/binary searching and bubble/insertion sorting, trace their invariants and compare time and auxiliary space. Use zero-based arrays in the Python examples. State what the input permits before selecting an algorithm; a short routine with an unmet precondition is still incorrect.

## Search depends on organisation
A linear search checks items in sequence until it finds a match or reaches the end. It works on unsorted input and on a linked traversal. A successful search may stop after the first comparison, but its worst case checks every item. Binary search repeatedly halves an ordered search interval and needs values ordered under the same comparison rule used by the search. An array also provides efficient access to its midpoint. Sorting a file solely for a single tiny search can cost more than scanning it once.

## Worked example 1: a bounded binary search
The following function returns an index of a match or −1 when absent. If duplicates exist, it returns a match, with no promise to return the first occurrence. The active interval includes both low and high. Every unsuccessful comparison excludes the midpoint as well as one side, ensuring progress.
` + code('python', `def binary_search(values, target):
    low, high = 0, len(values) - 1
    while low <= high:
        mid = (low + high) // 2
        if values[mid] == target:
            return mid
        if values[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1

def linear_search(values, target):
    for index, value in enumerate(values):
        if value == target:
            return index
    return -1`) + `
Search [3,7,12,18,24,31,42] for 24. First low=0, high=6 gives mid=3 and value18. Set low=4. Next mid=5 gives31, so high=4. Next mid=4 gives24 and returns4. For target25, the last comparison moves low to5 while high remains4; the loop ends and returns −1. An empty array begins with high=−1, so no invalid midpoint is accessed. Test the first and last values, an absent value between entries and an empty input as distinct cases.

## Sorting maintains a useful invariant
Bubble sort compares adjacent entries and swaps those in the wrong order. After one full left-to-right pass, a largest remaining item is in its final rightmost position. Reduce the next pass's upper bound. A swap flag allows an already ordered array to stop after a single pass. Insertion sort builds a sorted prefix: take the next key, move larger prefix values right and insert the key into the vacated position. Save the key before shifting so it is not overwritten.
` + code('python', `def bubble_sort(values):
    for end in range(len(values) - 1, 0, -1):
        swapped = False
        for index in range(end):
            if values[index] > values[index + 1]:
                values[index], values[index + 1] = values[index + 1], values[index]
                swapped = True
        if not swapped:
            break

def insertion_sort(values):
    for index in range(1, len(values)):
        key = values[index]
        position = index - 1
        while position >= 0 and values[position] > key:
            values[position + 1] = values[position]
            position -= 1
        values[position + 1] = key`) + `
## Worked example 2: trace insertion and compare work
For [8,3,5,3], insert the second value3 before8 to get [3,8,5,3]. Insert5 into the sorted prefix to get [3,5,8,3]. For the final3, move8 then5 right and insert after the existing3, obtaining [3,3,5,8]. Using strictly greater rather than greater-or-equal in the shift condition preserves the relative order of equal keys in this version. Stability matters when records have equal sort keys but meaningful earlier order.

Big O describes an upper-bound growth class as input size increases under a declared model. It is not an exact number of seconds. Linear search has worst-case O(n) comparisons; binary search has O(log n) midpoint comparisons with random access. The iterative versions above use O(1) auxiliary space. An array of stored input still consumes O(n) total space; distinguish total storage from extra working memory. Doubling a large sorted input adds roughly one binary-search comparison, rather than doubling its maximum comparisons.

Both shown sorts have O(n squared) worst-case comparisons/moves and O(1) auxiliary space. On already sorted input, insertion sort and the flag-optimised bubble sort run in O(n) time. Reverse order causes many moves/swaps. Actual timings also depend on language, comparison costs and machine; compare equivalent inputs and exclude unrelated loading time if measuring algorithmic work. A linked list can support sequential searching but cannot provide an O(1) array-style midpoint lookup simply because binary search halves an index range.
` + flow('Select a search strategy', [['Check the data', 'Identify ordering, duplicates and available access operations'], ['Choose', 'Scan unsorted data; consider binary search on ordered random-access data'], ['State the contract', 'Define match index, duplicates and not-found behaviour'], ['Verify boundaries', 'Test empty, first, last, present and absent targets']], 'Correctness and preconditions come before comparing asymptotic costs.') + `
## Self-checks with answers
1. Why use mid+1 after a too-small midpoint?
Answer: The midpoint cannot contain the target; excluding it ensures the interval shrinks.
2. Does binary search require every key to be unique?
Answer: No, but the function must state which match it returns if duplicates occur.
3. What prefix invariant does insertion sort maintain?
Answer: Before the next insertion, the processed prefix is sorted and contains the same processed values.
4. What is the auxiliary space of these iterative searches?
Answer: O(1), excluding the already stored input array.

## Common mistakes
Avoid applying binary search to unsorted data, using a non-shrinking interval or overwriting an insertion key. Count comparisons and moves under the same input assumptions. A faster result on one small timing run is not proof of a better asymptotic class.
`), lesson('adt-implementations', 'Build stacks, queues, linked lists, dictionaries and trees', `
## Learning outcomes
Implement and trace operations on several ADTs, preserve pointer/index invariants and explain how one ADT can be built from another. The examples use Python references with None for no node. Fixed-capacity implementations need explicit full checks; dynamic allocation instead has memory/allocation limits.

## An interface hides a representation
A stack exposes last-in-first-out push and pop; a queue exposes first-in-first-out enqueue and dequeue. A dictionary maps unique keys to values. A linked list orders nodes through references rather than physical adjacency. A binary tree connects each node to at most two children; a binary search tree additionally imposes an ordering rule. A graph can model an unrestricted network of relationships, including cycles and multiple neighbours. Choose an ADT by the needed operations, then select a representation that meets capacity and cost constraints.

## Worked example 1: a circular queue
Use a fixed array, a front index and a count. The next insertion index is (front + count) modulo capacity. An explicit count distinguishes empty from full when the physical indices coincide. The following complete interface raises an exception rather than returning an ambiguous valid data value.
` + code('python', `class CircularQueue:
    def __init__(self, capacity):
        if capacity <= 0:
            raise ValueError("capacity must be positive")
        self.data = [None] * capacity
        self.front = 0
        self.count = 0

    def enqueue(self, value):
        if self.count == len(self.data):
            raise OverflowError("queue full")
        rear = (self.front + self.count) % len(self.data)
        self.data[rear] = value
        self.count += 1

    def dequeue(self):
        if self.count == 0:
            raise IndexError("queue empty")
        value = self.data[self.front]
        self.data[self.front] = None
        self.front = (self.front + 1) % len(self.data)
        self.count -= 1
        return value`) + `
With capacity3, enqueue A,B,C, dequeue A, then enqueue D. The physical array is [D,B,C], front=1 and count=3; logical removal order is B,C,D. Reading the physical array left-to-right would be wrong. Enqueue and dequeue each take O(1) time. A fixed-array stack can similarly keep a count: push stores at count then increments; pop first checks count>0, decrements and returns that position. Removing from the start of an ordinary contiguous array can require shifting; circular indexing avoids it.

## Follow and update links safely
A singly linked node stores data and a next reference. Search follows next until a match or None. To insert at the head, set the new node's next to the old head, then change head. Reversing those assignments can lose the chain. To delete a matched node, reconnect its predecessor to its successor; deleting the head changes head itself. The following functions delete only the first matching key and return the new head, including when the list becomes empty.
` + code('python', `class Node:
    def __init__(self, key, next_node=None):
        self.key = key
        self.next = next_node

def find_node(head, key):
    current = head
    while current is not None and current.key != key:
        current = current.next
    return current

def insert_head(head, key):
    return Node(key, head)

def delete_first(head, key):
    previous, current = None, head
    while current is not None and current.key != key:
        previous, current = current, current.next
    if current is None:
        return head
    if previous is None:
        return current.next
    previous.next = current.next
    return head`) + `
An array-based linked list stores data and next-index arrays, with a sentinel such as −1 and a free-list head. Allocation removes a free index and deletion returns it to the free list. Nodes need not be stored at consecutive indices in logical order. Test a full free list, head deletion, absent key and a one-node list. Searching an unsorted singly linked list is O(n); inserting at its known head is O(1).

## Worked example 2: binary search tree insertion
Insert keys 8,3,11,6. Make8 the root,3 its left child,11 its right child and6 the right child of3. Searching6 compares8, then3, then6. To insert5, follow the same comparisons until reaching the empty left child of6, then attach the new node there. Keep a declared duplicate policy, such as rejecting equal keys. The following iterative code assumes TreeNode stores key, left and right, initially None for both children.
` + code('python', `class TreeNode:
    def __init__(self, key):
        self.key = key
        self.left = self.right = None

def tree_find(root, key):
    while root is not None and root.key != key:
        root = root.left if key < root.key else root.right
    return root

def tree_insert(root, key):
    if root is None:
        return TreeNode(key)
    current = root
    while True:
        if key == current.key:
            return root
        branch = "left" if key < current.key else "right"
        child = getattr(current, branch)
        if child is None:
            setattr(current, branch, TreeNode(key))
            return root
        current = child`) + `
A balanced tree has logarithmic height, but ordered insertion into an unbalanced tree can create a chain and O(n) worst-case search. A dictionary can be implemented by a hash table or by a search tree. The former requires hashing and collision rules; the latter requires key comparison and suitable balancing if logarithmic worst-case cost is wanted. A stack can be implemented by head insertion/deletion on a linked list; a queue can use head and tail references. The ADT is the behaviour promised to clients, rather than one particular built-in type.
` + flow('Delete one linked node', [['Search', 'Keep references to the current node and its predecessor'], ['Handle absence', 'Return the original head if no match exists'], ['Reconnect', 'Replace head or make predecessor.next skip the matched node'], ['Preserve ownership', 'Release/recycle the detached node according to the representation']], 'Never discard the only link to the remainder before saving or reconnecting it.') + `
## Self-checks with answers
1. What logical order follows the queue trace above?
Answer: B,C,D, starting at front and wrapping around the array.
2. Why does delete_first return head?
Answer: Deleting the first or only node changes the caller's starting reference.
3. Is every binary tree a binary search tree?
Answer: No. The additional left/right key-order rule is required.
4. Can a dictionary be implemented by another ADT?
Answer: Yes, for example a search tree whose nodes hold key–value records.

## Common mistakes
Distinguish physical from logical order, check empty/full before mutation and preserve reachability through every link update. Do not promise logarithmic performance for an arbitrary unbalanced tree or treat duplicate-key policy as an implementation afterthought.
`), lesson('recursion-stacks', 'Trace recursive calls and account for their stack space', `
## Learning outcomes
Write recursive routines with base cases and measurable progress, trace return values during unwinding and compare recursive and iterative solutions. Explain what the runtime must preserve for each active call. A recursive definition is useful only when it terminates for the permitted inputs and produces the required result.

## Each call owns its working state
A recursive routine calls itself directly or through a cycle of calls. A base case solves a small instance without another recursive call. A recursive case reduces the problem towards a base case and combines the smaller result. “The parameter changes” is not enough: it must progress under a measure that cannot decrease forever within the permitted domain. For a non-negative integer n, n−1 approaches zero. For an arbitrary negative n, the same update moves away from zero.

The compiler/runtime implements the calling convention, creating an activation record or equivalent preserved state for each active call. This typically includes parameters, local values, return location and saved execution information. Frames form a last-in-first-out call stack. When the deepest call returns, suspended callers resume in reverse order. Some implementations optimise selected calls, but do not assume tail-call optimisation in Python. Available stack space is finite, so deep recursion can raise an error even for a mathematically terminating algorithm.

## Worked example 1: factorial and unwinding
For non-negative integers, factorial(0)=1 and factorial(n)=n×factorial(n−1). Restrict inputs before recursing. This Python version rejects invalid integer values; the Boolean check matters because Python treats bool as a subclass of int. A short teaching function should still state its permitted domain.
` + code('python', `def factorial(n):
    if isinstance(n, bool) or not isinstance(n, int) or n < 0:
        raise ValueError("a non-negative integer is required")
    if n == 0:
        return 1
    return n * factorial(n - 1)`) + `
For factorial(3), the active calls descend through n=3,2,1,0. The n=0 call returns1. The n=1 caller computes1×1 and returns1; n=2 returns2×1=2; n=3 returns3×2=6. The suspended multiplications do not all use the most recently assigned n: each call preserves its own parameter. Four frames are active at maximum depth under this direct implementation. Record both call entry and return when making a trace table.

| Call parameter | Work waiting for the smaller call | Returned result |
| --- | --- | --- |
| 3 | 3 × factorial(2) | 6 |
| 2 | 2 × factorial(1) | 2 |
| 1 | 1 × factorial(0) | 1 |
| 0 | Base case | 1 |

Ignoring growing integer multiplication cost, this routine makes O(n) calls and uses O(n) stack frames. An iterative product can use O(1) auxiliary variables. Actual storage for arbitrarily large integer results also grows; the simplified model describes control/working-state cost rather than pretending a huge factorial occupies one physical machine word.
` + flow('Recursive execution', [['Enter', 'Create a call frame with this invocation’s parameters and locals'], ['Reduce', 'If not a base case, call a strictly smaller permitted problem'], ['Base', 'Return a direct result without another recursive call'], ['Unwind', 'Resume suspended callers and combine results in reverse call order']], 'Each active invocation has separate state; the stack is not one shared copy of its local variables.') + `
## Worked example 2: a recursive tree traversal
A binary tree's recursive structure naturally suggests in-order traversal: traverse its left subtree, visit its root, then traverse its right subtree. An empty subtree is the base case. With root8, left child3 whose right child is6, and right child11, the output is3,6,8,11. For a binary search tree under its ordering rule, this gives sorted order. The same traversal of an arbitrary binary tree does not guarantee sorted values.
` + code('python', `def inorder(root):
    if root is None:
        return
    inorder(root.left)
    print(root.key)
    inorder(root.right)

def gcd(a, b):
    if a < 0 or b < 0:
        raise ValueError("use non-negative inputs")
    if b == 0:
        return a
    return gcd(b, a % b)`) + `
The greatest-common-divisor routine reduces (48,18) to (18,12), then (12,6), then (6,0), returning6 through each caller. The second argument strictly decreases after each positive remainder step. The pair (0,0) returns0 under this program's declared convention; an application needing a different mathematical convention should reject that input explicitly. The implementation should not leave domain decisions implicit.

Recursion can express trees, nested structures and divide-and-conquer cleanly. It may add call overhead and stack space compared with an explicit loop. Recomputing overlapping subproblems, as in naive recursive Fibonacci, can cause far more calls than input size suggests. Memoisation stores earlier results at a space cost; it is a deliberate algorithmic change, not an automatic property of recursion. An explicit stack can replace recursion when depth must be controlled. Choose based on clarity, correctness and resource limits together.

## Self-checks with answers
1. What happens if factorial has no base case?
Answer: Calls continue until a runtime/resource failure rather than returning the required result.
2. Why is n−1 unsafe for unrestricted negative factorial input?
Answer: It moves away from zero, so it does not approach the stated base case.
3. Does in-order traversal always sort a binary tree?
Answer: Only when the tree satisfies an appropriate binary-search ordering invariant.
4. What information is preserved during a call?
Answer: The caller’s required execution state, including return position, parameters and locals under the calling convention.

## Common mistakes
Trace returns as carefully as calls, keep separate local state and prove progress for the complete permitted input domain. Do not infer time complexity from code length or confuse a base case with an arbitrary emergency recursion-depth limit.
`)], [['Trace binary search for24 in [3,7,12,18,24,31,42].', 'Midpoint indices3,5,4 contain18,31,24. The interval changes to4..6, then4..4, and index4 is returned. The input is sorted and bounds are inclusive.'], ['Trace insertion sort on [8,3,5,3] after each insertion.', '[3,8,5,3], then[3,5,8,3], then[3,3,5,8]. Shifting only strictly greater keys preserves the order of equal keys in this version.'], ['A capacity3 circular queue enqueues A,B,C, dequeues A and enqueues D. Give front/count and removal order.', 'Starting front0/count0, the final front is1 and count3. Physical storage is[D,B,C], while logical removal order is B,C,D. Full and empty must be distinguished explicitly.'], ['Delete the head of a linked list and describe the special case.', 'Return or assign the old head’s next reference as the new head. For a single-node list this becomes None/NIL. Reconnecting only a predecessor cannot work because the head has no predecessor.'], ['Trace factorial(3), state the base case and auxiliary stack growth.', 'Calls3→2→1→0; return values1→1→2→6. Base case n=0 returns1. There are n+1 active frames at maximum depth, giving O(n) auxiliary stack space under this implementation.'], ['Compare searching a balanced and a degenerate binary search tree.', 'A balanced tree has O(log n) height and search; a chain-like tree has O(n) height and worst-case search. Being a binary search tree alone does not promise balance.']], [['Binary-search precondition?', 'Input ordered under the search comparison and suitable access to midpoint values.'], ['Insertion-sort invariant?', 'The processed prefix is sorted and contains the same processed values.'], ['Queue removal rule?', 'FIFO: remove the earliest item still present.'], ['Recursive essentials?', 'A correct base case and a recursive reduction that reaches it for every permitted input.'], ['Big O describes?', 'Growth bounds under a stated cost model, not an exact time or one measured run.']]);

const furtherProgramming = unit(20, 'further-programming', 'Further programming', ['20.1 Low-level, imperative, object-oriented and declarative paradigms', '20.2 File processing and exception handling', 'Paper 4: console implementation and testing'], [lesson('programming-paradigms', 'Express one problem using several programming paradigms', `
## Learning outcomes
Compare imperative, low-level, object-oriented and declarative approaches; design and implement classes; use inheritance, containment and polymorphism. Relate addressing modes to an explicitly declared machine model. The paradigm changes how a solution is expressed, not whether correctness and testing are needed.

## Imperative code describes state changes
An imperative program gives ordered commands that update state using variables, selection, loops and subroutines. A procedural design groups those commands into procedures/functions with defined interfaces. Parameters carry required data; return values communicate results. Local variables reduce accidental coupling. A function that silently changes unrelated global values is harder to reason about because its true interface extends beyond the stated arguments.

Low-level programming exposes machine instructions, registers and memory addresses. Revisit the Chapter4 assembly model before tracing a new instruction set. Immediate addressing supplies an operand value in the instruction. Direct addressing supplies the location containing the operand. Indirect addressing follows an address stored in another location. Indexed addressing adds an index-register displacement to a base address. Relative addressing adds a signed displacement to a defined program-counter position, commonly for branch destinations. The exact reference point and instruction notation must be stated by the problem.

## Worked example 1: addressing modes
Assume memory[20]=70, memory[70]=9, index register=3 and memory[23]=14. In this declared model, load-immediate20 gives20; load-direct20 gives70; load-indirect20 follows70 and gives9; load-indexed20 reads memory[20+3] and gives14. A relative branch with displacement−4 from a specified next-instruction PC of100 targets96. Do not read every numeric operand as an address or assume an indirect load stops after the first memory access.

## Objects combine state and behaviour
A class defines attributes and methods; an object is an instance with its own state. A constructor establishes the initial state. Encapsulation keeps representation behind a controlled interface so invalid changes can be rejected. Getters expose needed values; setters can validate updates. In Python, underscore/private-name conventions differ from languages with enforced private fields, so an example must describe what protection it actually provides.
` + code('python', `class Resource:
    def __init__(self, title):
        self.set_title(title)

    def get_title(self):
        return self._title

    def set_title(self, title):
        if not isinstance(title, str) or not title.strip():
            raise ValueError("title is required")
        self._title = title.strip()

    def describe(self):
        return self._title

class Book(Resource):
    def __init__(self, title, pages):
        super().__init__(title)
        if pages <= 0:
            raise ValueError("pages must be positive")
        self.pages = pages

    def describe(self):
        return f"{self.get_title()} ({self.pages} pages)"

class Shelf:
    def __init__(self):
        self.resources = []

    def add(self, resource):
        self.resources.append(resource)

    def descriptions(self):
        return [item.describe() for item in self.resources]`) + `
## Worked example 2: inheritance and containment
Create a Resource called Map and a Book called Networks with120 pages, add both to one Shelf and call descriptions. The result is ["Map", "Networks (120 pages)"]. Book inherits from Resource because a book is a specialised resource. Shelf contains resources because a shelf has resources; making Shelf inherit Book would express the wrong relationship. This aggregation permits the same resource to exist independently and be referenced elsewhere. Stronger ownership/lifetime rules describe composition in some design vocabularies; declare the intended relationship.

The descriptions loop calls the same method name on different object types, and each object's implementation supplies its behaviour. This is polymorphism through an overriding method. Inheritance can reuse an interface/implementation, but a hierarchy should still allow a subtype to meet the base type's promised contract. Do not create inheritance solely to save two lines when the conceptual relationship is false. The Resource constructor validates the initial title using the same setter as later updates, so the object begins in a valid state. The underscore attribute is a Python convention rather than an enforced private access modifier.

## Declarative rules state relationships
A declarative logic program can express facts and rules, then ask whether a goal follows. In the following small Prolog-style example, lowercase names are atoms, uppercase names are variables and the rule means that an eligible member is one who is enrolled and has completed induction. Both conditions must succeed for the same value of X.
` + code('text', `enrolled(aya).
enrolled(ben).
inducted(aya).
eligible(X) :- enrolled(X), inducted(X).

?- eligible(aya).
?- eligible(ben).`) + `
The first goal succeeds; the second fails with the supplied facts because inducted(ben) cannot be established. Failure is relative to this knowledge base, not proof of every real-world fact about Ben. A variable query eligible(X) can seek bindings, here X=aya. Unification matches terms and bindings; backtracking tries alternative facts/rules when a route fails or further answers are requested. Rule order and recursion can affect operational behaviour even though rules express relationships.

Low-level and declarative programming are assessed in the theory scope but excluded from Paper4 practical assessment in this syllabus. Practical work still requires executable procedural/OOP solutions and the relevant algorithms, files and testing. Do not substitute a pseudocode-only answer for a runnable console program in a practical task.

## Self-checks with answers
1. Which relationship fits a Book and a Resource?
Answer: Inheritance, when a Book satisfies the Resource interface and represents a specialised resource.
2. Which relationship fits a Shelf and its resources?
Answer: Containment/aggregation, because the shelf has references to resources.
3. What does indirect20 load in the declared memory example?
Answer: memory[memory[20]]=memory[70]=9.
4. Why does eligible(ben) fail with the supplied rules?
Answer: No inducted(ben) fact or rule can establish the second required condition.

## Common mistakes
Distinguish a class from an instance, overriding from merely repeating a method name and “is a” from “has a”. Label the machine model for addressing exercises and separate a failed logical goal from an unsupported claim about the world.
`), lesson('files-exceptions', 'Process organised files and recover from expected failures', `
## Learning outcomes
Write file-processing code for serial, sequential and random organisation, distinguish read/write/append modes and handle expected exceptions without concealing defects. Use explicit encodings and fixed-record layouts where direct byte access is required. A file that opens successfully can still contain invalid data.

## Choose mode and layout deliberately
Read mode opens existing content for reading. Write mode creates/truncates a file, so it can destroy existing content before a later processing error occurs. Append mode writes at the end without replacing earlier records. Close files to release resources and flush buffered output. Python's with statement manages closing even when an exception leaves the block. Text encodings map characters to bytes; a fixed number of characters does not guarantee a fixed number of bytes in UTF-8.

A serial file stores arrival order and suits an event log. A sequentially organised file stores records ordered by a declared key; ordered reports and merge updates exploit that order. Random organisation maps a key to a record location, often with hashing and explicit collision rules. Organisation and access are distinct: reading an ordered file one line at a time is sequential access, while a suitable fixed-record/index structure can provide direct access. The format must say how record boundaries and deleted/empty slots are represented.

## Worked example 1: read and validate a serial text file
Declare each line as code,comma,integer score, with nonempty unique codes and scores0–100. This deliberately simple format prohibits commas in a code. A production CSV format may need a proper CSV parser for quoting. Blank or malformed lines are rejected with a line number, and duplicate identifiers are rejected rather than silently overwriting an earlier record.
` + code('python', `def read_scores(path):
    scores = {}
    with open(path, "r", encoding="utf-8") as source:
        for number, line in enumerate(source, start=1):
            fields = line.rstrip("\\n").split(",")
            if len(fields) != 2 or not fields[0].strip():
                raise ValueError(f"invalid record on line {number}")
            code = fields[0].strip()
            try:
                score = int(fields[1])
            except ValueError as error:
                raise ValueError(f"invalid score on line {number}") from error
            if code in scores or not 0 <= score <= 100:
                raise ValueError(f"duplicate code or invalid score on line {number}")
            scores[code] = score
    return scores

def append_score(path, code, score):
    if not isinstance(code, str) or not code.strip() or "," in code or "\\n" in code or "\\r" in code:
        raise ValueError("invalid code")
    code = code.strip()
    if not isinstance(score, int) or isinstance(score, bool) or not 0 <= score <= 100:
        raise ValueError("invalid score")
    with open(path, "a", encoding="utf-8", newline="\\n") as output:
        output.write(f"{code},{score}\\n")`) + `
Appending does not by itself check uniqueness against the existing file; the caller must read/check that requirement before accepting an append. Stating that contract avoids pretending local field validation enforces a whole-file property. For sequential output, iterate through sorted(scores) and write codes in that key order to a separate output file. Updating an ordered text file typically requires rewriting or merging, because inserting bytes into its middle can move later data. Writing a temporary replacement before an atomic replace reduces the risk of losing the original on a failed write.

## Worked example 2: direct fixed-length records
Declare a binary table of eleven slots. Each record contains a four-byte signed little-endian key and a four-byte signed score. Empty slots use key−1. The next example writes into an already initialised table; a separate creation step must fill all eleven slots with the empty marker. Keys must be non-negative and scores0–100. A key hashes to key modulo11; linear probing with wraparound resolves collisions. The read operation follows exactly the same sequence and checks the stored key.
` + code('python', `import struct
RECORD = struct.Struct("<ii")
SLOTS = 11

def put_record(path, key, score):
    if isinstance(key, bool) or not isinstance(key, int) or not 0 <= key <= 2147483647:
        raise ValueError("key must fit a non-negative signed four-byte integer")
    if isinstance(score, bool) or not isinstance(score, int) or not 0 <= score <= 100:
        raise ValueError("invalid key or score")
    with open(path, "r+b") as store:
        for step in range(SLOTS):
            slot = (key % SLOTS + step) % SLOTS
            store.seek(slot * RECORD.size)
            payload = store.read(RECORD.size)
            if len(payload) != RECORD.size:
                raise ValueError("invalid store size")
            old_key, old_score = RECORD.unpack(payload)
            if old_key in (-1, key):
                store.seek(slot * RECORD.size)
                store.write(RECORD.pack(key, score))
                return slot
        raise OverflowError("store full")

def get_record(path, key):
    if isinstance(key, bool) or not isinstance(key, int) or not 0 <= key <= 2147483647:
        raise ValueError("key must fit a non-negative signed four-byte integer")
    with open(path, "rb") as store:
        for step in range(SLOTS):
            slot = (key % SLOTS + step) % SLOTS
            store.seek(slot * RECORD.size)
            payload = store.read(RECORD.size)
            if len(payload) != RECORD.size:
                raise ValueError("invalid store size")
            old_key, score = RECORD.unpack(payload)
            if old_key == key:
                return score
            if old_key == -1:
                return None
    return None`) + `
Keys22 and33 both initially select slot0; the second occupies slot1. Its byte offset is1×8=8. Looking up33 checks slot0's key before proceeding to slot1. Clearing slot0 to an ordinary empty marker would break this search, so deletion would need a tombstone/reorganisation policy. This example supports insertion/update/lookup and deliberately does not promise deletion. A sequential fixed-record file can instead use a separate index or a direct ordinal to access a known record; physical arrangement must still match that access calculation.

An exception signals an exceptional condition, such as missing input, failed numeric conversion, malformed record or permission error. Catch specific exceptions where the program can explain/recover, such as FileNotFoundError to request another filename and ValueError to report invalid data. A broad catch that silently continues can conceal a programming defect and report a false success. Use finally or context managers for cleanup; report success only after required writes complete. Preserve the original file if validation fails before an intended replacement.
` + flow('A recoverable file operation', [['Open', 'Choose the mode and verify the expected layout'], ['Validate', 'Check records, bounds and duplicate policy'], ['Process', 'Apply the declared ordering/access and update rules'], ['Finish or report', 'Close resources and report success or a specific failure']], 'Expected failures need a visible, testable result; do not hide them behind an empty catch block.') + `
## Self-checks with answers
1. Which mode risks truncating an existing file?
Answer: Write mode; validate and plan replacement before using it on valuable existing content.
2. Why is recordIndex×characterCount unsafe for UTF-8 text?
Answer: Characters can occupy different byte counts, while seek offsets describe bytes in the binary layout.
3. Where does key33 go after key22 in the declared direct table?
Answer: Slot1 after collision at0, giving byte offset8 with eight-byte records.
4. Should an invalid numeric field be ignored automatically?
Answer: No. Apply the declared rejection/retry policy and report the failure; silently skipping it changes the data contract.

## Common mistakes
Do not confuse append with ordered insertion, assume a fixed text-character count is a fixed byte size or catch every exception as though it were invalid user input. Keep creation, lookup, update and deletion contracts explicit.
`), lesson('paper-four-practical', 'Complete and test a console programming project', `
## Learning outcomes
Turn a specification into complete runnable code, use a permitted console language and produce meaningful test evidence. Integrate arrays/ADTs, searching, sorting, classes, files and error handling from earlier lessons. This original workshop is a preparation project with a worked solution, not an official examination paper or official marking scheme.

## Understand the practical task
For the 2027–2029 syllabus, Paper4 is a two-hour-thirty-minute,75-mark computer practical assessing sections19–20 except low-level and declarative programming. Candidates use Python, Java console or Visual Basic .NET console and submit complete program code with evidence of testing. Internet and email are unavailable in the examination. Follow the current centre/paper instructions for saving and submitting files; do not assume a web app, notebook, screenshot alone or pseudocode replaces the requested program. Practise in the same kind of offline console environment you intend to use.

Read a task for inputs, processing, outputs and constraints. Identify data types and structures before coding. Break the solution into testable units with explicit interfaces. Save working versions as you progress so a late change does not remove the last usable solution. Compile/run early to expose syntax and environment problems, then test each requirement using independently predicted outputs. A program that prints a plausible result once has not established that its boundary handling works.

## Worked example 1: define a complete specification
Build a console results reporter. Read a text file whose lines contain a nonempty candidate code,comma,integer score0–100. Codes are unique and cannot contain commas. Ignore no records: a malformed line or duplicate must produce a visible error. After reading, sort records by descending score and ascending code for ties, print every result and the mean to two decimal places, then let the user search for one exact code. An empty file must print “No results” and end without division. The implementation uses insertion sort so the algorithm remains visible.
` + code('python', `class Result:
    def __init__(self, code, score):
        self.code = code
        self.score = score

def load_results(filename):
    records = []
    seen = set()
    with open(filename, "r", encoding="utf-8") as source:
        for number, line in enumerate(source, 1):
            parts = line.rstrip("\\n").split(",")
            if len(parts) != 2 or not parts[0].strip():
                raise ValueError(f"invalid record on line {number}")
            code = parts[0].strip()
            score = int(parts[1])
            if code in seen or not 0 <= score <= 100:
                raise ValueError(f"duplicate code or invalid score on line {number}")
            seen.add(code)
            records.append(Result(code, score))
    return records

def comes_before(left, right):
    return (-left.score, left.code) < (-right.score, right.code)

def sort_results(records):
    for index in range(1, len(records)):
        key = records[index]
        position = index - 1
        while position >= 0 and comes_before(key, records[position]):
            records[position + 1] = records[position]
            position -= 1
        records[position + 1] = key

def find_result(records, code):
    for record in records:
        if record.code == code:
            return record
    return None

def main():
    filename = input("Results filename: ").strip()
    try:
        records = load_results(filename)
    except (OSError, ValueError) as error:
        print(f"Cannot load results: {error}")
        return
    if not records:
        print("No results")
        return
    sort_results(records)
    for record in records:
        print(f"{record.code}: {record.score}")
    mean = sum(record.score for record in records) / len(records)
    print(f"Mean: {mean:.2f}")
    target = input("Exact candidate code: ").strip()
    found = find_result(records, target)
    print("Not found" if found is None else f"Found {found.code}: {found.score}")

if __name__ == "__main__":
    main()`) + `
Every function is defined and the entry point calls main, so saving this block as reporter.py creates an executable console program. It uses no network packages. The sorting comparison has two keys; reversing only the score leaves code order ascending. Search remains linear because the reporting order is by score, not by candidate code. Applying binary search directly to this reporting array using code comparisons would violate its precondition. A second index ordered by code could support binary search if repeated lookups justified it.
` + flow('Practical work cycle', [['Specify', 'Record contracts, structures and independently expected outputs'], ['Implement', 'Build and run one complete path, then add requirements'], ['Test', 'Exercise normal, boundary, invalid and integration cases'], ['Submit', 'Save complete source and clear evidence under the current instructions']], 'Testing documents observed behaviour; it does not replace missing source code or unimplemented requirements.') + `
## Worked example 2: predict and record evidence
For B02,60; A01,90; C03,90 on separate lines, expect A01:90, C03:90, B02:60 and Mean:80.00. Searching C03 returns90. This checks the secondary tie rule as well as descending score. A boundary file containing Z00,0 and Z99,100 must report Z99 first and Mean:50.00. An empty file produces no mean and no search prompt. A code search for an absent value produces “Not found”, rather than an exception or an earlier result.

| Test purpose | Input | Expected behaviour |
| --- | --- | --- |
| Normal and tie order | B02,60 / A01,90 / C03,90 | A01,C03,B02; mean80.00 |
| Lower/upper boundaries | Z00,0 / Z99,100 | Z99,Z00; mean50.00 |
| Invalid range | A01,101 | Visible load error; no partial report |
| Invalid numeric format | A01,hello | Visible load error |
| Duplicate identity | A01,20 / A01,30 | Visible duplicate error |
| Missing/empty file | Missing path / zero lines | Error / No results respectively |

Record actual outputs beside predictions and identify the version tested. A screenshot should show enough input/context and output to establish what ran. Save text evidence where the centre instructions request it. If the observed result differs, diagnose and rerun the relevant case after the fix. Do not alter expected answers to match a faulty program. Add a regression for a discovered boundary error so it remains checked as other features change.

Independently extend the reporter to save its ordered report to a separate output file, and to re-prompt after an invalid search command. Preserve the input file and avoid reporting a successful export before the write finishes. Then implement the circular queue and recursive/tree exercises from Chapter19 in your chosen language. A complete preparation plan combines such practical construction with timed official material through the external source link; finishing the reading sequence alone does not certify examination readiness.

## Self-checks with answers
1. Why is linear search used after score sorting?
Answer: The array is not ordered by candidate code, so a code-based binary search would not meet its precondition.
2. What should an empty file produce?
Answer: No results, without dividing by zero or prompting for a record that cannot exist.
3. What does the normal fixture's mean equal?
Answer: (60+90+90)/3=80.00, with A01 before C03 under the tie rule.
4. Does one screenshot replace the practical source submission?
Answer: No. Complete program code and the required testing evidence are distinct deliverables under the current instructions.

## Common mistakes
Submit runnable complete code, test the integration of modules and retain clear actual/expected evidence. Use the permitted language and offline environment, respect file instructions and avoid assuming that lesson completion guarantees timed practical fluency.
`)], [['Compare immediate, direct, indirect and indexed loads for operand20 with memory20=70, memory70=9, IX=3 and memory23=14.', 'Immediate gives20, direct gives70, indirect gives9 and indexed gives14 under the declared model. Relative addressing additionally requires a stated PC reference and displacement convention.'], ['Explain inheritance, aggregation and polymorphism using Resource, Book and Shelf.', 'Book is a specialised Resource; Shelf has resources by containment/aggregation. Calling describe through a resource reference uses the object’s appropriate method implementation, illustrating polymorphism.'], ['In the eleven-slot eight-byte record file, insert keys22 then33. Where is33 and why must lookup compare keys?', 'Both hash to0, so linear probing puts33 at slot1, byte offset8. A hash is not unique: compare the stored key and follow the same collision path used by insertion.'], ['Give the expected output order and mean for B02,60; A01,90; C03,90.', 'A01:90, C03:90, B02:60; mean80.00. The ascending code tie-break matters because A01 and C03 have equal scores. Searching by code after this score sort needs linear search or a separate code-ordered index.'], ['Explain two practical tests that expose defects a normal valid file may miss.', 'An empty file exposes division-by-zero or unnecessary search prompts; a duplicate code exposes accidental overwriting. Out-of-range and nonnumeric scores test validation, while a missing filename tests I/O error reporting.'], ['What must a Paper4 preparation submission demonstrate?', 'Complete runnable console code in a permitted language, clear input/output behaviour and evidence from meaningful tests. Use current paper/centre instructions for file naming and submission; pseudocode or screenshots alone do not replace code.']], [['Programming paradigm?', 'A way of expressing and organising computation, such as imperative, object-oriented or declarative.'], ['Encapsulation?', 'Control access to representation through a defined interface that preserves valid state.'], ['Write versus append mode?', 'Write creates/truncates; append adds at the end. Neither alone maintains sorted record organisation.'], ['Exception handling?', 'Catch and handle specific failures where a defined recovery/reporting policy exists, while preserving cleanup.'], ['Paper4 languages?', 'Python, Java console or Visual Basic .NET console for this syllabus; consult current official and centre instructions.']]);

export const CAMBRIDGE_COMPUTER_SCIENCE_LATER_UNITS = [communication, hardware, processor, systemSoftware, security, ethics, databases, algorithms, dataTypes, programming, development, furtherRepresentation, protocols, furtherHardware, furtherSoftware, advancedSecurity, artificialIntelligence, advancedAlgorithms, furtherProgramming];
